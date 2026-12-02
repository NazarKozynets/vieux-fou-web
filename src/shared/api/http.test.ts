import { afterEach, expect, it, vi } from 'vitest';
import { api, staticBinaryAsset } from './http';
import { requestActivity } from './request-activity';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('retains the request timeout when a caller also supplies cancellation', async () => {
  const timeout = new AbortController();
  const caller = new AbortController();
  let suppliedSignal: AbortSignal | undefined;
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(timeout.signal);
  vi.stubGlobal('fetch', async (_path: string, options: RequestInit) => {
    suppliedSignal = options.signal as AbortSignal;
    return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
  });
  const request = api('/products', { signal: caller.signal });
  timeout.abort();
  expect(suppliedSignal?.aborted).toBe(true);
  expect(caller.signal.aborted).toBe(false);
  await request;
});

it('uses the configured base URL for HTTP requests', async () => {
  vi.stubEnv('VITE_API_BASE_URL', 'https://shop.example.test/shop-api/');
  vi.resetModules();
  const { api: configuredApi } = await import('./http');
  let requested = '';
  vi.stubGlobal('fetch', async (url: string) => {
    requested = url;
    return Response.json([]);
  });
  await configuredApi('/products');
  expect(requested).toBe('https://shop.example.test/shop-api/products');
  vi.unstubAllEnvs();
});

it('keeps activity until all parallel requests and their response bodies finish', async () => {
  let finishFirst!: (response: Response) => void;
  let finishBody!: (body: unknown) => void;
  const body = new Promise((resolve) => {
    finishBody = resolve;
  });
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            finishFirst = resolve;
          }),
      )
      .mockResolvedValueOnce({ ok: true, json: () => body }),
  );
  const first = api('/products');
  const second = api('/config');
  expect(requestActivity.getSnapshot()).toBe(2);
  finishFirst(Response.json([]));
  await first;
  expect(requestActivity.getSnapshot()).toBe(1);
  finishBody({});
  await second;
  expect(requestActivity.getSnapshot()).toBe(0);
});

it('keeps binary downloads cancellable and active through body decoding', async () => {
  let finishBody!: (body: ArrayBuffer) => void;
  let signal: AbortSignal | undefined;
  const timeout = vi.spyOn(AbortSignal, 'timeout');
  vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
    signal = options.signal as AbortSignal;
    return {
      ok: true,
      arrayBuffer: () =>
        new Promise<ArrayBuffer>((resolve) => {
          finishBody = resolve;
        }),
    };
  });
  const caller = new AbortController();
  const request = staticBinaryAsset('/model.glb', { signal: caller.signal });
  await vi.waitFor(() => expect(finishBody).toBeTypeOf('function'));
  expect(requestActivity.getSnapshot()).toBe(1);
  expect(timeout).toHaveBeenCalledWith(120000);
  caller.abort();
  expect(signal?.aborted).toBe(true);
  finishBody(new ArrayBuffer(4));
  expect((await request).byteLength).toBe(4);
  expect(requestActivity.getSnapshot()).toBe(0);
});

it.each(['network', 'http', 'body', 'abort'])(
  'clears activity after a %s failure',
  async (failure) => {
    vi.stubGlobal('fetch', async () => {
      if (failure === 'network') throw new TypeError('offline');
      if (failure === 'abort') throw new DOMException('Aborted', 'AbortError');
      return failure === 'http'
        ? Response.json({ message: 'Invalid' }, { status: 400 })
        : new Response('invalid json');
    });
    await expect(api('/products')).rejects.toThrow();
    expect(requestActivity.getSnapshot()).toBe(0);
  },
);
