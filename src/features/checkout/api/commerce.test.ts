import { afterEach, expect, it, vi } from 'vitest';
import { loadOptions, loadPlaces, paymentRequest, validatePayment } from './commerce';

afterEach(() => vi.unstubAllGlobals());
it.each([
  'http://pay.mbnk.biz/invoice',
  'https://pay.mbnk.biz.evil.example/invoice',
  'https://pay.mbnk.biz@evil.example/',
  'https://evil.example/',
  'javascript:alert(1)',
  'https://pay.mbnk.biz:444/invoice',
])('rejects an unsafe bank handoff: %s', (url) => {
  expect(
    validatePayment({
      provider: 'monobank',
      status: 'pending',
      checkout: { kind: 'redirect', url },
    }),
  ).toBe(false);
});
it('validates bank form shape, exact bank hosts and COD due semantics', () => {
  expect(
    validatePayment({
      provider: 'monobank',
      status: 'pending',
      checkout: { kind: 'redirect', url: 'https://pay.mbnk.biz/invoice' },
    }),
  ).toBe(true);
  expect(
    validatePayment({
      provider: 'liqpay',
      status: 'pending',
      checkout: {
        kind: 'form',
        url: 'https://www.liqpay.ua/api/3/checkout',
        fields: { data: 'signed-data', signature: 'signature' },
      },
    }),
  ).toBe(true);
  expect(
    validatePayment({
      provider: 'liqpay',
      status: 'pending',
      checkout: { kind: 'form', url: 'https://www.liqpay.ua/api/3/checkout' },
    }),
  ).toBe(false);
  expect(validatePayment({ provider: 'cod', status: 'paid' })).toBe(false);
  expect(validatePayment({ provider: 'cod', status: 'cod_due' })).toBe(true);
  expect(validatePayment({ provider: 'monobank', status: 'unknown' })).toBe(false);
  expect(validatePayment({ provider: 'monobank', status: ['pending'] })).toBe(false);
});
it('keeps the bank status and only accepts a timestamp with a time zone as the deadline', async () => {
  const deadline = '2026-01-16T12:00:00.000Z';
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ provider: 'monobank', status: 'pending', expiresAt: deadline }),
    )
    .mockResolvedValueOnce(
      Response.json({ provider: 'monobank', status: 'paid', expiresAt: '2026-01-16T12:00:00' }),
    );
  vi.stubGlobal('fetch', fetchMock);
  expect(await paymentRequest('status', 'test', 'monobank')).toMatchObject({
    status: 'pending',
    expiresAt: deadline,
  });
  expect(await paymentRequest('status', 'test', 'monobank')).toMatchObject({
    status: 'paid',
    expiresAt: undefined,
  });
});
it('rejects malformed directories rather than inventing places', async () => {
  vi.stubGlobal('fetch', async () =>
    Response.json({
      items: [{ id: '1', name: 'Branch', address: 'Address', kind: 'fake' }],
      hasMore: false,
    }),
  );
  await expect(
    loadPlaces('branches', 'nova_poshta', 'city', '', 1, new AbortController().signal),
  ).rejects.toThrow('checkout.unavailable');
});
it('treats omitted option entries as unavailable and rejects malformed availability', async () => {
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(
      url.endsWith('/delivery/options')
        ? { country: 'UA', carriers: [] }
        : { methods: [{ id: 'cod', available: true }] },
    ),
  );
  expect(await loadOptions(new AbortController().signal)).toEqual({
    carriers: {},
    methods: { cod: true },
  });
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(
      url.endsWith('/delivery/options')
        ? { country: 'UA', carriers: [{ id: 'nova_poshta', available: 'true' }] }
        : { methods: [] },
    ),
  );
  await expect(loadOptions(new AbortController().signal)).rejects.toThrow('checkout.unavailable');
});
