// @vitest-environment jsdom
import { StrictMode } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { createViewer, type FittingViewer as Viewer } from '../lib/create-viewer';
import { requestActivity } from '../../../shared/api/request-activity';
import { FittingViewer } from './FittingViewer';

vi.mock('../lib/create-viewer', () => ({ createViewer: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it('releases both late GPU viewers and request activity after StrictMode unmount', async () => {
  const pending: Array<(viewer: Viewer) => void> = [];
  vi.mocked(createViewer).mockImplementation(() => new Promise((resolve) => pending.push(resolve)));
  const screen = render(
    <StrictMode>
      <FittingViewer />
    </StrictMode>,
  );
  expect(pending).toHaveLength(2);
  expect(requestActivity.getSnapshot()).toBe(1);
  screen.unmount();
  expect(requestActivity.getSnapshot()).toBe(0);
  const instances = pending.map(() => ({
    view: vi.fn(),
    zoom: vi.fn(),
    rotate: vi.fn(),
    dispose: vi.fn(),
    getCamera: vi.fn(() => ({ position: [0, 1.6, 1.95] as const, target: [0, 1.55, 0] as const })),
  }));
  await act(async () => {
    pending.forEach((resolve, index) => resolve(instances[index]));
  });
  for (const viewer of instances) expect(viewer.dispose).toHaveBeenCalledTimes(1);
});

it('switches the asset URL and disposes a model that finishes after switching', async () => {
  const pending: Array<(viewer: Viewer) => void> = [];
  vi.mocked(createViewer).mockImplementation(() => new Promise((resolve) => pending.push(resolve)));
  const screen = render(<FittingViewer modelUrl="/models/a.glb" />);
  screen.rerender(<FittingViewer modelUrl="/models/b.glb" />);
  expect(vi.mocked(createViewer).mock.calls.map((call) => call[5])).toEqual([
    '/models/a.glb',
    '/models/b.glb',
  ]);
  const getCamera = vi.fn(() => ({
    position: [0, 1.6, 1.95] as const,
    target: [0, 1.55, 0] as const,
  }));
  const old = { view: vi.fn(), zoom: vi.fn(), rotate: vi.fn(), dispose: vi.fn(), getCamera };
  const current = { view: vi.fn(), zoom: vi.fn(), rotate: vi.fn(), dispose: vi.fn(), getCamera };
  await act(async () => {
    pending[0](old);
    pending[1](current);
  });
  expect(old.dispose).toHaveBeenCalledTimes(1);
  expect(current.dispose).not.toHaveBeenCalled();
  screen.unmount();
  expect(current.dispose).toHaveBeenCalledTimes(1);
  expect(requestActivity.getSnapshot()).toBe(0);
});

it('keeps the rotated and zoomed camera when another figure is selected', async () => {
  const camera = { position: [1.2, 1.4, -0.8] as const, target: [0, 1.3, 0] as const };
  const first = {
    view: vi.fn(),
    zoom: vi.fn(),
    rotate: vi.fn(),
    dispose: vi.fn(),
    getCamera: () => camera,
  };
  vi.mocked(createViewer).mockImplementation(async (_host, _label, onReady) => {
    onReady();
    return first;
  });
  const screen = render(<FittingViewer modelUrl="/models/a.glb" />);
  await act(async () => {});
  screen.rerender(<FittingViewer modelUrl="/models/b.glb" />);
  expect(vi.mocked(createViewer).mock.calls[1][6]).toEqual(camera);
  expect(first.dispose).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Спереду' }).getAttribute('aria-pressed')).toBe(
    'false',
  );
});
