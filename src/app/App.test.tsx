// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { App } from './App';

vi.mock('../pages/storefront/StorefrontPage', () => ({
  StorefrontPage: () => <main>Current storefront</main>,
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

it.each(['/', '/fitting-preview?product=vf-knit-01&size=m&color=cream'])(
  'opens the shop instead of deferred 3D at %s',
  (path) => {
    window.history.replaceState(null, '', path);
    render(<App />);
    expect(screen.queryByText('Current storefront')).not.toBeNull();
    expect(screen.queryByText('Deferred fitting')).toBeNull();
  },
);
