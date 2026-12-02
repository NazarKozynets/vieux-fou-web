// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { staticAsset } from '../../shared/api/http';
import { FittingPreviewPage } from './FittingPreviewPage';
import { getLocale, setLocale } from '../../shared/i18n/locale';

vi.mock('../../shared/api/http', () => ({ staticAsset: vi.fn() }));
vi.mock('../../features/fitting-preview/ui/FittingViewer', () => ({
  FittingViewer: ({ modelUrl }: { modelUrl: string }) => (
    <div data-testid="viewer" data-model={modelUrl} />
  ),
}));
const model = (revision: string) => `/try-on/new-thing/${revision}/0-base-0123456789abcdef.glb`;
const fixture = () => ({
  schemaVersion: 1,
  product: { id: 'new-thing', name: { uk: 'Нова річ', en: 'New garment' } },
  revision: '0123456789abcdef',
  variants: ['m', 'l'].map((size, index) => ({
    size,
    color: 'cream',
    colorName: { uk: 'Кремовий', en: 'Cream' },
    profiles: [
      {
        id: 'base',
        stature: 178,
        height: 178.02,
        chest: 100 + index,
        waist: 85,
        modelUrl: model('0123456789abcdef'),
      },
    ],
  })),
});

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
  vi.clearAllMocks();
  setLocale('uk');
});

it('loads the published product and selected size, preserves locale and can switch prepared variants', async () => {
  window.history.replaceState({}, '', '/fitting-preview?product=new-thing&size=L');
  vi.mocked(staticAsset).mockResolvedValue(fixture());
  render(<FittingPreviewPage />);
  await act(async () => {});
  expect(screen.getByRole('heading', { name: 'Нова річ' })).toBeTruthy();
  expect(
    (screen.getByRole('combobox', { name: 'Розмір і колір' }) as HTMLSelectElement).value,
  ).toBe('l/cream');
  fireEvent.change(screen.getByRole('combobox', { name: 'Розмір і колір' }), {
    target: { value: 'm/cream' },
  });
  expect(screen.getByTestId('viewer').getAttribute('data-model')).toBe(model('0123456789abcdef'));
  fireEvent.click(screen.getByRole('button', { name: 'English' }));
  expect(getLocale()).toBe('en');
  expect(screen.getByRole('heading', { name: 'New garment' })).toBeTruthy();
  expect(vi.mocked(staticAsset)).toHaveBeenCalledTimes(1);
});

it('never substitutes the pilot model when publication or requested size is missing', async () => {
  window.history.replaceState({}, '', '/fitting-preview?product=new-thing&size=xxl');
  vi.mocked(staticAsset).mockResolvedValue(fixture());
  const page = render(<FittingPreviewPage />);
  await act(async () => {});
  expect(screen.queryByTestId('viewer')).toBeNull();
  page.unmount();
  vi.mocked(staticAsset).mockRejectedValue(new Error('404'));
  render(<FittingPreviewPage />);
  await act(async () => {});
  expect(screen.queryByTestId('viewer')).toBeNull();
  expect(screen.getByRole('status').textContent).toContain('недоступна');
});

it('aborts the manifest request on unmount', async () => {
  window.history.replaceState({}, '', '/fitting-preview?product=new-thing');
  vi.mocked(staticAsset).mockImplementation(() => new Promise(() => {}));
  const page = render(<FittingPreviewPage />);
  const signal = vi.mocked(staticAsset).mock.calls[0][1]?.signal;
  page.unmount();
  expect(signal?.aborted).toBe(true);
});
