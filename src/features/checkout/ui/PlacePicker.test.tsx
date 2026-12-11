// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PlacePicker } from './PlacePicker';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('debounces search, cancels the old request and ignores a late stale result', async () => {
  const requests: { query: string; signal: AbortSignal; resolve: (value: Response) => void }[] = [];
  vi.stubGlobal(
    'fetch',
    (url: string, options: RequestInit) =>
      new Promise<Response>((resolve) => {
        requests.push({
          query: new URL(url, 'http://store.test').searchParams.get('q')!,
          signal: options.signal as AbortSignal,
          resolve,
        });
      }),
  );
  render(
    <PlacePicker
      kind="cities"
      carrier="nova_poshta"
      selected={null}
      disabled={false}
      onChange={() => {}}
    />,
  );
  const search = screen.getByRole('searchbox', { name: 'Місто' });
  fireEvent.change(search, { target: { value: 'Ки' } });
  fireEvent.change(search, { target: { value: 'Київ' } });
  await waitFor(() => expect(requests).toHaveLength(1));
  expect(requests[0]!.query).toBe('Київ');
  fireEvent.change(search, { target: { value: 'Львів' } });
  expect(requests[0]!.signal.aborted).toBe(true);
  await waitFor(() => expect(requests).toHaveLength(2));
  requests[1]!.resolve(
    Response.json({ items: [{ id: 'new', name: 'Львів', region: 'Львівська' }], hasMore: false }),
  );
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: /Виберіть зі списку Місто/ }).hasAttribute('disabled'),
    ).toBe(false),
  );
  fireEvent.click(screen.getByRole('button', { name: /Виберіть зі списку Місто/ }));
  await screen.findByRole('menuitemradio', { name: 'Львів · Львівська' });
  requests[0]!.resolve(
    Response.json({ items: [{ id: 'stale', name: 'Київ', region: 'Київська' }], hasMore: false }),
  );
  await waitFor(() =>
    expect(screen.queryByRole('menuitemradio', { name: 'Київ · Київська' })).toBeNull(),
  );
  expect(screen.getByRole('menuitemradio', { name: 'Львів · Львівська' })).toBeTruthy();
});
it('shows localized failure and retries without inserting sample branches', async () => {
  let calls = 0;
  vi.stubGlobal('fetch', async () => {
    calls += 1;
    if (calls === 1) throw new Error('Carrier offline');
    return Response.json({ items: [], hasMore: false });
  });
  render(
    <PlacePicker
      kind="branches"
      carrier="ukrposhta"
      cityId="kyiv"
      selected={null}
      disabled={false}
      onChange={() => {}}
    />,
  );
  await screen.findByText(
    'Довідник перевізника недоступний. Повторіть пошук або спробуйте пізніше.',
  );
  expect(screen.queryByRole('menuitemradio')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
  await screen.findByText('Нічого не знайдено. Уточніть пошук.');
  expect(calls).toBe(2);
});

it('interpolates numeric pagination in the visible directory controls', async () => {
  vi.stubGlobal('fetch', async (url: string) => {
    const page = new URL(url, 'http://store.test').searchParams.get('page');
    return Response.json({
      items: [{ id: page, name: 'Місто', region: 'Область' }],
      hasMore: page === '1',
    });
  });
  render(
    <PlacePicker
      kind="cities"
      carrier="nova_poshta"
      selected={null}
      disabled={false}
      onChange={() => {}}
    />,
  );
  await screen.findByText('Сторінка 1');
  fireEvent.click(screen.getByRole('button', { name: 'Далі' }));
  await screen.findByText('Сторінка 2');
  expect(screen.queryByText(/\{page\}|\{0\}/)).toBeNull();
});
