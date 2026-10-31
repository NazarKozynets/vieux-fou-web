import { afterEach, expect, it, vi } from 'vitest';
import { api } from './http';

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
