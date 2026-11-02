// @vitest-environment jsdom
import { useState } from 'react';
import { randomUUID } from 'node:crypto';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { OrderReceipt, Product } from '../../shared/api/types';
import { Cart } from './Cart';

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
  vi.unstubAllGlobals();
});

it('keeps the submitted cart locked until the saved receipt arrives', async () => {
  let finish!: (response: Response) => void;
  vi.stubGlobal('crypto', { randomUUID });
  vi.stubGlobal(
    'fetch',
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      }),
  );
  const product: Product = {
    id: 'vf-tee-01',
    slug: 'le-fou-tee',
    name: 'Le Fou Tee',
    category: 'tees',
    price: 1800,
    color: 'Чорний',
    colorHex: '#222',
    image: '/images/tee.png',
    sizes: ['M'],
    description: '',
    composition: '',
    fit: '',
  };
  function Harness() {
    const [closed, setClosed] = useState(false);
    const [saved, setSaved] = useState(false);
    return (
      <>
        <span>{saved ? 'Cart cleared after save' : 'Cart preserved'}</span>
        {closed ? (
          <p>Cart dismissed</p>
        ) : (
          <Cart
            items={[{ productId: product.id, size: 'M', quantity: 1 }]}
            products={[product]}
            config={{ currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 }}
            onClose={() => setClosed(true)}
            onComplete={() => setSaved(true)}
            onQuantity={() => {}}
          />
        )}
      </>
    );
  }
  render(<Harness />);
  fireEvent.click(screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }));
  for (const [label, value] of [
    ['Ім’я та прізвище', 'Test Customer'],
    ['Email', 'test@example.com'],
    ['Телефон', '+380991234567'],
    ['Місто', 'Київ'],
    ['Вулиця, будинок, квартира', 'Тестовая, 10'],
  ]) {
    fireEvent.change(screen.getByLabelText(label!), { target: { value } });
  }
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByRole('button', { name: 'ЗБЕРІГАЄМО…' });
  expect(
    (screen.getByRole('button', { name: 'Закрити вікно' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(
    (screen.getByRole('button', { name: 'Повернутися до кошика' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  fireEvent(
    screen.getByRole('dialog', { name: 'Оформлення замовлення' }),
    new Event('cancel', { cancelable: true }),
  );
  expect(screen.queryByText('Cart dismissed')).toBeNull();
  expect(screen.getByText('Cart preserved')).toBeTruthy();
  const receipt: OrderReceipt = {
    id: 'id',
    number: 'VF-TEST',
    subtotal: 1800,
    shipping: 150,
    total: 1950,
    currency: 'UAH',
    status: 'demo',
    items: [{ productId: product.id, name: product.name, size: 'M', quantity: 1, unitPrice: 1800 }],
    createdAt: '2026-10-31T00:00:00.000Z',
  };
  finish(
    new Response(JSON.stringify(receipt), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  await waitFor(() => expect(screen.getByText('Cart cleared after save')).toBeTruthy());
  expect(screen.getByRole('heading', { name: 'Тестове замовлення збережено' })).toBeTruthy();
});

it('uses the server shipping policy and blocks checkout while it is unavailable', () => {
  const product: Product = {
    id: 'p',
    slug: 'p',
    name: 'Policy product',
    category: 'tees',
    price: 2000,
    color: 'Black',
    colorHex: '#222',
    image: '/p.webp',
    sizes: ['M'],
    description: '',
    composition: '',
    fit: '',
  };
  const props = {
    items: [{ productId: 'p', size: 'M' as const, quantity: 1 }],
    products: [product],
    onClose: () => {},
    onComplete: () => {},
    onQuantity: () => {},
  };
  const { rerender } = render(<Cart {...props} config={null} />);
  expect(
    (screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  rerender(
    <Cart {...props} config={{ currency: 'UAH', shippingPrice: 700, freeShippingFrom: 10000 }} />,
  );
  expect(screen.getByText('700 ₴')).toBeTruthy();
  expect(screen.getByText('2 700 ₴')).toBeTruthy();
  expect(
    (screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }) as HTMLButtonElement).disabled,
  ).toBe(false);
});

const retryProduct: Product = {
  id: 'retry',
  slug: 'retry',
  name: 'Retry product',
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
function renderCheckout(onComplete = () => {}) {
  render(
    <Cart
      items={[{ productId: retryProduct.id, size: 'M', quantity: 1 }]}
      products={[retryProduct]}
      config={{ currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 }}
      onClose={() => {}}
      onComplete={onComplete}
      onQuantity={() => {}}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }));
  for (const [label, value] of [
    ['Ім’я та прізвище', 'Test Customer'],
    ['Email', 'test@example.com'],
    ['Телефон', '+380991234567'],
    ['Місто', 'Київ'],
    ['Вулиця, будинок, квартира', 'Тестовая, 10'],
  ])
    fireEvent.change(screen.getByLabelText(label!), { target: { value } });
}

it('preserves the cart and request key across an ambiguous network failure', async () => {
  vi.stubGlobal('crypto', { randomUUID });
  const attempts: { requestId: string }[] = [];
  let completed = 0;
  vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
    attempts.push(JSON.parse(String(options.body)));
    if (attempts.length === 1) throw new Error('Connection interrupted after save');
    return Response.json({
      id: 'saved',
      number: 'VF-RETRY',
      subtotal: 1800,
      shipping: 150,
      total: 1950,
      currency: 'UAH',
      status: 'demo',
      items: [
        {
          productId: retryProduct.id,
          name: retryProduct.name,
          size: 'M',
          quantity: 1,
          unitPrice: 1800,
        },
      ],
      createdAt: '2026-10-31T00:00:00.000Z',
    });
  });
  renderCheckout(() => {
    completed += 1;
  });
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByRole('alert');
  expect(completed).toBe(0);
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByText('VF-RETRY');
  expect(completed).toBe(1);
  expect(attempts[0]!.requestId).toMatch(/^[0-9a-f-]{36}$/);
  expect(attempts[1]!.requestId).toBe(attempts[0]!.requestId);
});

it('does not clear the cart when an HTTP success has no saved receipt', async () => {
  vi.stubGlobal('crypto', { randomUUID });
  vi.stubGlobal('fetch', async () => Response.json({}));
  let completed = false;
  renderCheckout(() => {
    completed = true;
  });
  fireEvent.submit(document.getElementById('checkout-form')!);
  await screen.findByRole('alert');
  expect(completed).toBe(false);
  expect(screen.getByRole('button', { name: 'СТВОРИТИ ТЕСТОВЕ ЗАМОВЛЕННЯ' })).toBeTruthy();
});
