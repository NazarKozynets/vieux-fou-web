// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { useFittingPublication } from '../../../shared/api/fitting-publication';
import { ProductFittingPreview } from './ProductFittingPreview';

vi.mock('../../../shared/api/fitting-publication', () => ({ useFittingPublication: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
const publication = {
  schemaVersion: 1 as const,
  product: { id: 'vf-knit-01', name: { uk: 'Светр', en: 'Sweater' } },
  revision: '0123456789abcdef',
  variants: [
    {
      size: 'm',
      color: 'cream',
      catalogColor: 'Молочный / бордовый',
      colorName: { uk: 'Кремовий', en: 'Cream' },
      profiles: [],
    },
  ],
};

it('opens the prepared size and colour in a new tab and hides the action for unprepared sizes', () => {
  vi.mocked(useFittingPublication).mockReturnValue({ data: publication, loading: false });
  const view = render(
    <ProductFittingPreview productId="vf-knit-01" size="M" color="Молочный / бордовый" />,
  );
  const link = screen.getByRole('link', { name: /3D/ });
  expect(link.getAttribute('href')).toBe('/fitting-preview?product=vf-knit-01&size=m&color=cream');
  expect(link.getAttribute('target')).toBe('_blank');
  view.rerender(
    <ProductFittingPreview productId="vf-knit-01" size="S" color="Молочный / бордовый" />,
  );
  expect(screen.queryByRole('link')).toBeNull();
});

it('never opens an unrelated demo garment or a different colour', () => {
  vi.mocked(useFittingPublication).mockReturnValue({ data: null, loading: false });
  const view = render(<ProductFittingPreview productId="vf-tee-02" size="M" color="White" />);
  expect(screen.queryByRole('link')).toBeNull();
  vi.mocked(useFittingPublication).mockReturnValue({ data: publication, loading: false });
  view.rerender(<ProductFittingPreview productId="vf-knit-01" size="M" color="Black" />);
  expect(screen.queryByRole('link')).toBeNull();
});
