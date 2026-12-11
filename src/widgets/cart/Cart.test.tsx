// @vitest-environment jsdom
import { useState } from 'react';
import { randomUUID } from 'node:crypto';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { CartItem, Product } from '../../shared/api/types';
import { setQuantity } from '../../features/cart/model/cart';
import { Cart } from './Cart';

const product: Product = {
  id: 'tee',
  slug: 'tee',
  name: 'Tee',
  category: 'tees',
  price: 1800,
  color: 'Black',
  colorHex: '#222',
  image: '/p.webp',
  sizes: ['M'],
  description: '',
  composition: '',
  fit: '',
};
const delivery = {
  country: 'UA',
  carrier: 'nova_poshta',
  cityId: 'kyiv',
  branchId: 'branch-1',
  cityName: 'Київ',
  branchName: 'Відділення 1',
  address: 'Вулиця 10',
};
const receipt = {
  id: 'saved',
  number: 'VF-TEST',
  subtotal: 1800,
  shipping: 150,
  total: 1950,
  currency: 'UAH',
  status: 'placed',
  paymentMethod: 'cod',
  delivery,
  items: [{ productId: 'tee', name: 'Tee', size: 'M', quantity: 1, unitPrice: 1800 }],
  createdAt: '2026-11-02T00:00:00.000Z',
};
const props = {
  items: [{ productId: product.id, size: 'M' as const, quantity: 1 }],
  products: [product],
  config: { currency: 'UAH' as const, shippingPrice: 150, freeShippingFrom: 5000 },
  onQuantity: () => {},
  onClose: () => {},
  onComplete: () => {},
};
function fixtures(url: string): Response | undefined {
  if (url.includes('/delivery/options'))
    return Response.json({
      country: 'UA',
      carriers: [
        { id: 'nova_poshta', available: true },
        { id: 'ukrposhta', available: true },
      ],
    });
  if (url.includes('/payments/options'))
    return Response.json({
      methods: [
        { id: 'monobank', available: true },
        { id: 'cod', available: true },
      ],
    });
  if (url.includes('/delivery/cities'))
    return Response.json({
      items: [
        { id: 'kyiv', name: 'Київ', region: 'Київська' },
        { id: 'lviv', name: 'Львів', region: 'Львівська' },
      ],
      hasMore: false,
    });
  if (url.includes('/delivery/branches'))
    return Response.json({
      items: [{ id: 'branch-1', name: 'Відділення 1', address: 'Вулиця 10', kind: 'branch' }],
      hasMore: false,
    });
  if (url.includes('/payments/')) return Response.json({ provider: 'cod', status: 'cod_due' });
}
function stubRequests(order: (options: RequestInit) => Promise<Response> | Response) {
  vi.stubGlobal('crypto', { randomUUID });
  vi.stubGlobal(
    'fetch',
    async (url: string, options: RequestInit) => fixtures(url) ?? order(options),
  );
}
async function fillCheckout(method = 'Оплата при отриманні') {
  fireEvent.click(screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }));
  fireEvent.change(screen.getByLabelText('Ім’я та прізвище'), {
    target: { value: 'Test Customer' },
  });
  fireEvent.change(screen.getByLabelText('Електронна пошта'), {
    target: { value: 'test@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Телефон'), { target: { value: '+380991234567' } });
  await waitFor(() =>
    expect((screen.getByRole('radio', { name: 'Нова пошта' }) as HTMLInputElement).disabled).toBe(
      false,
    ),
  );
  fireEvent.click(screen.getByRole('radio', { name: 'Нова пошта' }));
  await waitFor(() =>
    expect(
      screen
        .getByRole('button', { name: /^Виберіть зі списку Місто(?: |$)/ })
        .hasAttribute('disabled'),
    ).toBe(false),
  );
  fireEvent.click(screen.getByRole('button', { name: /^Виберіть зі списку Місто(?: |$)/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Київ · Київська' }));
  await waitFor(() =>
    expect(
      screen
        .getByRole('button', { name: /^Виберіть зі списку Відділення або поштомат(?: |$)/ })
        .hasAttribute('disabled'),
    ).toBe(false),
  );
  fireEvent.click(
    screen.getByRole('button', { name: /^Виберіть зі списку Відділення або поштомат(?: |$)/ }),
  );
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Відділення 1 · Вулиця 10' }));
  fireEvent.click(screen.getByRole('radio', { name: method }));
  await waitFor(() =>
    expect(
      (screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }) as HTMLButtonElement).disabled,
    ).toBe(false),
  );
}
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

it('locks submitted customer and dismissal until the matching placed receipt arrives', async () => {
  let finish!: (response: Response) => void;
  stubRequests(
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      }),
  );
  function Harness() {
    const [closed, setClosed] = useState(false);
    const [saved, setSaved] = useState(false);
    return (
      <>
        <span>{saved ? 'Cart cleared after save' : 'Cart preserved'}</span>
        {closed ? (
          <p>Cart dismissed</p>
        ) : (
          <Cart {...props} onClose={() => setClosed(true)} onComplete={() => setSaved(true)} />
        )}
      </>
    );
  }
  render(<Harness />);
  await fillCheckout();
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByRole('button', { name: 'ЗБЕРІГАЄМО…' });
  expect(
    (screen.getByRole('button', { name: 'Закрити вікно' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(
    (screen.getByRole('button', { name: 'Повернутися до кошика' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  fireEvent.submit(document.getElementById('checkout-form')!);
  expect(screen.getByText('Cart preserved')).toBeTruthy();
  expect(screen.queryByText('Cart dismissed')).toBeNull();
  finish(Response.json(receipt));
  await screen.findByText('Cart cleared after save');
  expect(screen.getByRole('heading', { name: 'Замовлення збережено', level: 3 })).toBeTruthy();
  await screen.findByText('До сплати при отриманні');
  expect(screen.queryByText('Оплату підтверджено банком')).toBeNull();
});
it('uses server shipping policy and blocks checkout without configuration', () => {
  const { rerender } = render(<Cart {...props} config={null} />);
  expect(
    (screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  rerender(
    <Cart {...props} config={{ currency: 'UAH', shippingPrice: 700, freeShippingFrom: 10000 }} />,
  );
  expect(screen.getByText('700 ₴')).toBeTruthy();
  expect(screen.getByText('2 500 ₴')).toBeTruthy();
});
it('recovers a saved order after the response is lost and remounts without another order POST', async () => {
  const completed = vi.fn();
  let posts = 0;
  let lookups = 0;
  let pendingId = '';
  vi.stubGlobal('crypto', { randomUUID });
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    if (url.endsWith('/orders')) {
      posts += 1;
      pendingId = JSON.parse(String(options.body)).requestId;
      expect(sessionStorage.getItem('vf-checkout-pending-v1')).toBe(pendingId);
      expect(sessionStorage.getItem('vf-checkout-session-v1')).toBeNull();
      throw new Error('Saved server-side, response lost');
    }
    if (url.endsWith('/orders/receipt')) {
      lookups += 1;
      expect(JSON.parse(String(options.body))).toEqual({ requestId: pendingId });
      if (lookups === 1) throw new Error('Still offline');
      return Response.json(receipt);
    }
    return fixtures(url)!;
  });
  const view = render(<Cart {...props} onComplete={completed} />);
  await fillCheckout();
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByRole('alert');
  expect(completed).not.toHaveBeenCalled();
  expect(sessionStorage.getItem('vf-checkout-pending-v1')).toBe(pendingId);
  expect(
    [...Array(sessionStorage.length)]
      .map((_, i) => sessionStorage.getItem(sessionStorage.key(i)!))
      .join(''),
  ).not.toContain('test@example.com');
  view.unmount();
  render(<Cart {...props} onComplete={completed} />);
  await screen.findByText('VF-TEST');
  expect(posts).toBe(1);
  expect(lookups).toBe(2);
  expect(completed).toHaveBeenCalledTimes(1);
  expect(sessionStorage.getItem('vf-checkout-pending-v1')).toBeNull();
  expect(JSON.parse(sessionStorage.getItem('vf-checkout-session-v1')!).requestId).toBe(pendingId);
});
it('keeps an unknown UUID blocked until retry lookup or explicit abandon, never automatically posts an order', async () => {
  const pendingId = 'bd21ce65-519f-40a9-b377-af7cd43f03e8';
  sessionStorage.setItem('vf-checkout-pending-v1', pendingId);
  const requests: string[] = [];
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    requests.push(url);
    expect(JSON.parse(String(options.body))).toEqual({ requestId: pendingId });
    return Response.json({ message: 'Unknown order' }, { status: 404 });
  });
  const completed = vi.fn();
  render(<Cart {...props} onComplete={completed} />);
  await screen.findByRole('alert');
  expect(screen.queryByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' })).toBeNull();
  expect(sessionStorage.getItem('vf-checkout-pending-v1')).toBe(pendingId);
  fireEvent.click(screen.getByRole('button', { name: 'ПЕРЕВІРИТИ ЗАМОВЛЕННЯ' }));
  await waitFor(() => expect(requests).toHaveLength(2));
  await screen.findByRole('alert');
  fireEvent.click(
    screen.getByRole('button', { name: 'Залишити перевірку та почати нове оформлення' }),
  );
  expect(sessionStorage.getItem('vf-checkout-pending-v1')).toBeNull();
  expect(screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' })).toBeTruthy();
  expect(requests.every((url) => url.endsWith('/orders/receipt'))).toBe(true);
  expect(completed).not.toHaveBeenCalled();
});
it('restores the receipt while preserving an unrelated current bag', async () => {
  sessionStorage.setItem('vf-checkout-pending-v1', 'bd21ce65-519f-40a9-b377-af7cd43f03e8');
  vi.stubGlobal('fetch', async (url: string) =>
    url.endsWith('/orders/receipt') ? Response.json(receipt) : fixtures(url)!,
  );
  const completed = vi.fn();
  render(
    <Cart
      {...props}
      items={[{ productId: 'tee', size: 'M', quantity: 2 }]}
      onComplete={completed}
    />,
  );
  await screen.findByText('VF-TEST');
  expect(completed).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Почати нове замовлення' })).toBeTruthy();
});
it('does not clear the bag on malformed or mismatched saved receipts', async () => {
  const completed = vi.fn();
  stubRequests(() => Response.json({ ...receipt, delivery: { ...delivery, branchId: 'other' } }));
  render(<Cart {...props} onComplete={completed} />);
  await fillCheckout();
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByRole('alert');
  expect(completed).not.toHaveBeenCalled();
  expect(sessionStorage.getItem('vf-checkout-session-v1')).toBeNull();
});
it('resets branch on city or carrier change and blocks unresolved directory choices', async () => {
  stubRequests(() => Response.json(receipt));
  render(<Cart {...props} />);
  await fillCheckout();
  fireEvent.click(screen.getByRole('button', { name: /^Виберіть зі списку Місто(?: |$)/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Львів · Львівська' }));
  expect(
    (screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  await waitFor(() =>
    expect(
      screen
        .getByRole('button', { name: /^Виберіть зі списку Відділення або поштомат(?: |$)/ })
        .hasAttribute('disabled'),
    ).toBe(false),
  );
  expect(
    screen.getByRole('button', { name: /^Виберіть зі списку Відділення або поштомат(?: |$)/ })
      .textContent,
  ).toContain('Виберіть зі списку');
  fireEvent.click(screen.getByRole('radio', { name: 'Укрпошта' }));
  expect(
    screen.getByRole('button', { name: /^Виберіть зі списку Місто(?: |$)/ }).textContent,
  ).toContain('Виберіть зі списку');
  expect(
    (screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }) as HTMLButtonElement).disabled,
  ).toBe(true);
});
it('keeps saved order on payment creation failure, retries only payment and restores after reload', async () => {
  let orders = 0;
  let sessions = 0;
  let finishRetry!: (result: Response) => void;
  const requests: string[] = [];
  const monoReceipt = { ...receipt, paymentMethod: 'monobank' };
  vi.stubGlobal('crypto', { randomUUID });
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    if (url.endsWith('/orders')) {
      orders += 1;
      requests.push(JSON.parse(String(options.body)).requestId);
      return Response.json(monoReceipt);
    }
    if (url.endsWith('/payments/session')) {
      sessions += 1;
      requests.push(JSON.parse(String(options.body)).requestId);
      if (sessions === 1) throw new Error('Bank unavailable');
      return new Promise<Response>((resolve) => {
        finishRetry = resolve;
      });
    }
    if (url.endsWith('/payments/status'))
      return sessions === 1
        ? Response.json({ message: 'Payment session has not been created' }, { status: 404 })
        : Response.json({
            provider: 'monobank',
            status: 'pending',
            checkout: { kind: 'redirect', url: 'https://pay.mbnk.biz/invoice' },
          });
    return fixtures(url)!;
  });
  const completed = vi.fn();
  const view = render(<Cart {...props} onComplete={completed} />);
  await fillCheckout('monobank');
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByRole('alert');
  expect(completed).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: 'Почати нове замовлення' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'ПОВТОРИТИ ОПЛАТУ' }));
  expect(screen.getByRole('button', { name: 'Закрити вікно' }).hasAttribute('disabled')).toBe(true);
  expect(
    screen.getByRole('button', { name: 'Повернутися до товарів' }).hasAttribute('disabled'),
  ).toBe(true);
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  expect(screen.getByText('VF-TEST')).toBeTruthy();
  finishRetry(
    Response.json({
      provider: 'monobank',
      status: 'pending',
      checkout: { kind: 'redirect', url: 'https://pay.mbnk.biz/invoice' },
    }),
  );
  const bank = await screen.findByRole('link', { name: 'ПЕРЕЙТИ ДО БАНКУ' });
  expect(completed).toHaveBeenCalledTimes(1);
  expect(bank.getAttribute('href')).toBe('https://pay.mbnk.biz/invoice');
  expect(orders).toBe(1);
  expect(sessions).toBe(2);
  expect(new Set(requests).size).toBe(1);
  const stored = sessionStorage.getItem('vf-checkout-session-v1')!;
  expect(stored).not.toContain('test@example.com');
  expect(stored).not.toContain('Test Customer');
  expect(stored).not.toContain('+380991234567');
  view.unmount();
  render(<Cart {...props} items={[]} />);
  await screen.findByText('VF-TEST');
  await screen.findByText('Очікуємо оплату');
  expect(screen.queryByText('Оплату підтверджено банком')).toBeNull();
  expect(orders).toBe(1);
});
it.each(['cod', 'monobank'] as const)(
  'preserves the checkout and lets the buyer reduce quantity after a %s stock conflict',
  async (method) => {
    const attempts: { requestId: string; items: CartItem[]; paymentMethod: string }[] = [];
    const sessions: string[] = [];
    const onStockConflict = vi.fn();
    const unavailable = () =>
      Response.json({ message: 'Недостатньо товару: tee, M', error: 'conflict' }, { status: 409 });
    vi.stubGlobal('crypto', { randomUUID });
    vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
      if (url.endsWith('/orders')) {
        const body = JSON.parse(String(options.body));
        attempts.push(body);
        if (method === 'cod' && attempts.length === 1) return unavailable();
        const quantity = body.items[0].quantity;
        return Response.json({
          ...receipt,
          id: body.requestId,
          paymentMethod: method,
          subtotal: 1800 * quantity,
          total: 1800 * quantity + 150,
          items: [{ ...receipt.items[0], quantity }],
        });
      }
      if (url.endsWith('/payments/session') && method === 'monobank') {
        sessions.push(JSON.parse(String(options.body)).requestId);
        if (sessions.length === 1) return unavailable();
        return Response.json({
          provider: method,
          status: 'pending',
          checkout: { kind: 'redirect', url: 'https://pay.mbnk.biz/invoice' },
        });
      }
      if (url.endsWith('/payments/status') && method === 'monobank')
        return Response.json({ provider: method, status: 'pending' });
      return fixtures(url)!;
    });
    const completed = vi.fn();
    function Harness() {
      const [items, setItems] = useState<CartItem[]>([
        { productId: product.id, size: 'M', quantity: 2 },
      ]);
      return (
        <Cart
          {...props}
          items={items}
          onComplete={completed}
          onStockConflict={onStockConflict}
          onQuantity={(id, size, quantity) =>
            setItems((items) => setQuantity(items, id, size, quantity))
          }
        />
      );
    }
    render(<Harness />);
    const paymentLabel = method === 'cod' ? 'Оплата при отриманні' : 'monobank';
    await fillCheckout(paymentLabel);
    fireEvent.submit(document.getElementById('checkout-form')!);
    await screen.findByText('Такої кількості вже немає. Зменште кількість або видаліть позицію.');
    expect(onStockConflict).toHaveBeenCalledOnce();
    expect(completed).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('vf-checkout-pending-v1')).toBeNull();
    expect(sessionStorage.getItem('vf-checkout-session-v1')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }).hasAttribute('disabled'),
    ).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Зменшити кількість: Tee, Black / M' }));
    fireEvent.click(screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }));
    expect((screen.getByLabelText('Ім’я та прізвище') as HTMLInputElement).value).toBe(
      'Test Customer',
    );
    expect((screen.getByLabelText('Електронна пошта') as HTMLInputElement).value).toBe(
      'test@example.com',
    );
    expect((screen.getByRole('radio', { name: paymentLabel }) as HTMLInputElement).checked).toBe(
      true,
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }).hasAttribute('disabled'),
      ).toBe(false),
    );
    fireEvent.submit(document.getElementById('checkout-form')!);
    await screen.findByText('VF-TEST');
    expect(completed).toHaveBeenCalledOnce();
    expect(attempts.map(({ items }) => items[0].quantity)).toEqual([2, 1]);
    expect(attempts.map(({ paymentMethod }) => paymentMethod)).toEqual([method, method]);
    expect(new Set(attempts.map(({ requestId }) => requestId)).size).toBe(2);
    if (method === 'monobank') expect(sessions).toEqual(attempts.map(({ requestId }) => requestId));
  },
);
it('shows unavailable carriers and banks honestly when configuration keys are absent', async () => {
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(
      url.includes('/delivery/')
        ? { country: 'UA', carriers: [] }
        : { methods: [{ id: 'cod', available: true }] },
    ),
  );
  render(<Cart {...props} />);
  fireEvent.click(screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }));
  await waitFor(() =>
    expect(screen.queryByText('Завантажуємо способи доставки та оплати…')).toBeNull(),
  );
  expect(
    (screen.getByRole('radio', { name: 'Нова пошта · недоступно' }) as HTMLInputElement).disabled,
  ).toBe(true);
  expect(
    (screen.getByRole('radio', { name: 'monobank · недоступно' }) as HTMLInputElement).disabled,
  ).toBe(true);
  expect(
    (screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(screen.queryByRole('option', { name: /Відділення 1/ })).toBeNull();
});
