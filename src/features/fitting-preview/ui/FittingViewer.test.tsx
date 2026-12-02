// @vitest-environment jsdom
import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { createViewer, type FittingViewer as Viewer } from '../lib/create-viewer';
import { requestActivity } from '../../../shared/api/request-activity';
import { FittingViewer } from './FittingViewer';
import { setLocale } from '../../../shared/i18n/locale';

vi.mock('../lib/create-viewer', () => ({ createViewer: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  setLocale('uk');
});

const gallery = {
  modelUrl: '/models/a.glb',
  posterUrl: '/try-on/a/r1/front-poster.webp',
  views: [0, 45, 90, 135, 180, 225, 270, 315].map((angle) => ({
    angle,
    url: `/try-on/a/r1/view-${angle}.webp`,
  })),
};

function viewerInstance() {
  return {
    view: vi.fn(),
    zoom: vi.fn(),
    rotate: vi.fn(),
    dispose: vi.fn(),
    getCamera: () => ({ position: [1, 1.4, -1] as const, target: [0, 1.3, 0] as const }),
  };
}

it('shows only the poster immediately while the model is still loading', () => {
  vi.mocked(createViewer).mockImplementation(() => new Promise(() => {}));
  const screen = render(<FittingViewer {...gallery} />);
  expect(screen.getAllByRole('img').map((image) => image.getAttribute('src'))).toEqual([
    gallery.posterUrl,
  ]);
  expect(requestActivity.getSnapshot()).toBe(1);
  expect(
    screen
      .getAllByRole('status')
      .map((status) => status.textContent)
      .join(' '),
  ).toContain('Завантажуємо');
});

it('falls back after WebGL creation rejects and loads other angles only on selection', async () => {
  vi.mocked(createViewer).mockRejectedValue(new Error('WebGL unavailable'));
  const screen = render(<FittingViewer {...gallery} />);
  await act(async () => {});
  expect(requestActivity.getSnapshot()).toBe(0);
  expect(screen.getByRole('status').textContent).toContain('3D');
  const angles = screen.getByRole('group', { name: 'Ракурси зображень' });
  expect(angles.querySelectorAll('button')).toHaveLength(8);
  expect(screen.getAllByRole('img')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Ракурс 90°' }));
  expect(screen.getAllByRole('img').map((image) => image.getAttribute('src'))).toEqual([
    '/try-on/a/r1/view-90.webp',
  ]);
  expect(screen.getByRole('img').getAttribute('alt')).toContain('90°');
  expect(screen.getByRole('button', { name: 'Повторити 3D' })).toBeTruthy();
});

it('disposes a ready viewer after context loss and retries with the saved camera', async () => {
  let fail: () => void = () => {};
  const instance = viewerInstance();
  vi.mocked(createViewer).mockImplementation(async (_host, _label, ready, error) => {
    fail = error;
    ready();
    return instance;
  });
  const screen = render(<FittingViewer {...gallery} />);
  await act(async () => {});
  expect(screen.queryByRole('img')).toBeNull();
  act(() => fail());
  expect(instance.dispose).toHaveBeenCalledTimes(1);
  expect(requestActivity.getSnapshot()).toBe(0);
  expect(screen.getByRole('img').getAttribute('src')).toBe(gallery.posterUrl);
  fireEvent.click(screen.getByRole('button', { name: 'Повторити 3D' }));
  await act(async () => {});
  expect(createViewer).toHaveBeenCalledTimes(2);
  expect(vi.mocked(createViewer).mock.calls[1][6]).toEqual(instance.getCamera());
});

it('switching to images disposes a loading viewer and releases activity', async () => {
  const instance = viewerInstance();
  vi.mocked(createViewer).mockResolvedValue(instance);
  const screen = render(<FittingViewer {...gallery} />);
  await act(async () => {});
  expect(requestActivity.getSnapshot()).toBe(1);
  fireEvent.click(screen.getByRole('button', { name: 'Зображення' }));
  expect(instance.dispose).toHaveBeenCalledTimes(1);
  expect(requestActivity.getSnapshot()).toBe(0);
  expect(screen.getByRole('img').getAttribute('src')).toBe(gallery.posterUrl);
  fireEvent.click(screen.getByRole('button', { name: '3D' }));
  await act(async () => {});
  expect(createViewer).toHaveBeenCalledTimes(2);
  expect(vi.mocked(createViewer).mock.calls[1][6]).toEqual(instance.getCamera());
});

it.each(['manual', 'fallback'] as const)(
  'preserves %s Images mode across figures until 3D is chosen',
  async (reason) => {
    vi.mocked(createViewer).mockResolvedValue(viewerInstance());
    if (reason === 'fallback')
      vi.mocked(createViewer).mockRejectedValueOnce(new Error('WebGL unavailable'));
    const screen = render(<FittingViewer {...gallery} />);
    await act(async () => {});
    if (reason === 'manual') fireEvent.click(screen.getByRole('button', { name: 'Зображення' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ракурс 90°' }));
    expect(requestActivity.getSnapshot()).toBe(0);
    screen.rerender(
      <FittingViewer {...gallery} modelUrl="/models/b.glb" posterUrl="/try-on/b/r1/poster.webp" />,
    );
    await act(async () => {});
    expect(createViewer).toHaveBeenCalledTimes(1);
    expect(requestActivity.getSnapshot()).toBe(0);
    expect(screen.getByRole('button', { name: 'Зображення' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(screen.getByRole('img').getAttribute('src')).toBe('/try-on/b/r1/poster.webp');
    expect(screen.getByRole('button', { name: 'Ракурс 90°' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    fireEvent.click(screen.getByRole('button', { name: '3D' }));
    await act(async () => {});
    expect(createViewer).toHaveBeenCalledTimes(2);
    expect(vi.mocked(createViewer).mock.calls[1][5]).toBe('/models/b.glb');
  },
);

it('disposes a viewer resolving after images were selected without accepting late readiness', async () => {
  let resolve: (viewer: Viewer) => void = () => {};
  let ready: () => void = () => {};
  vi.mocked(createViewer).mockImplementation((_host, _label, onReady) => {
    ready = onReady;
    return new Promise((done) => {
      resolve = done;
    });
  });
  const screen = render(<FittingViewer {...gallery} />);
  fireEvent.click(screen.getByRole('button', { name: 'Зображення' }));
  const instance = viewerInstance();
  await act(async () => {
    ready();
    resolve(instance);
  });
  expect(instance.dispose).toHaveBeenCalledTimes(1);
  expect(requestActivity.getSnapshot()).toBe(0);
  expect(screen.getByRole('img').getAttribute('src')).toBe(gallery.posterUrl);
});

it('does not retry broken images and lets another angle be selected', async () => {
  vi.mocked(createViewer).mockRejectedValue(new Error('network'));
  const screen = render(<FittingViewer {...gallery} />);
  await act(async () => {});
  fireEvent.error(screen.getByRole('img'));
  expect(screen.queryByRole('img')).toBeNull();
  expect(screen.getByRole('status').textContent).toContain('зображення');
  fireEvent.click(screen.getByRole('button', { name: 'Ракурс 0°' }));
  fireEvent.error(screen.getByRole('img'));
  fireEvent.click(screen.getByRole('button', { name: 'Ракурс 90°' }));
  expect(screen.getByRole('img').getAttribute('src')).toBe('/try-on/a/r1/view-90.webp');
  fireEvent.click(screen.getByRole('button', { name: 'Ракурс 0°' }));
  expect(screen.queryByRole('img')).toBeNull();
  expect(createViewer).toHaveBeenCalledTimes(1);
});

it('offers a 3D retry when an image breaks after a manual switch', async () => {
  vi.mocked(createViewer).mockResolvedValue(viewerInstance());
  const screen = render(<FittingViewer {...gallery} />);
  await act(async () => {});
  fireEvent.click(screen.getByRole('button', { name: 'Зображення' }));
  fireEvent.error(screen.getByRole('img'));
  fireEvent.click(screen.getByRole('button', { name: 'Повторити 3D' }));
  await act(async () => {});
  expect(createViewer).toHaveBeenCalledTimes(2);
});

it('resets the image immediately for another figure and preserves image selection across locale changes', async () => {
  vi.mocked(createViewer).mockRejectedValue(new Error('network'));
  const screen = render(<FittingViewer {...gallery} />);
  await act(async () => {});
  fireEvent.click(screen.getByRole('button', { name: 'Ракурс 90°' }));
  act(() => setLocale('en'));
  expect(screen.getByRole('img').getAttribute('src')).toBe('/try-on/a/r1/view-90.webp');
  expect(screen.getByRole('img').getAttribute('alt')).toContain('90°');
  expect(screen.getByRole('button', { name: 'View 90°' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  expect(createViewer).toHaveBeenCalledTimes(1);
  screen.rerender(
    <FittingViewer {...gallery} modelUrl="/models/b.glb" posterUrl="/try-on/b/r1/poster.webp" />,
  );
  expect(screen.getByRole('img').getAttribute('src')).toBe('/try-on/b/r1/poster.webp');
  await act(async () => {});
});

it('changes ready canvas labels with the locale without recreating the viewer', async () => {
  vi.mocked(createViewer).mockImplementation(async (host, _label, ready) => {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    host.append(canvas);
    ready();
    return viewerInstance();
  });
  const screen = render(<FittingViewer {...gallery} />);
  await act(async () => {});
  const previousLabel = screen.getByRole('img').getAttribute('aria-label');
  act(() => setLocale('en'));
  expect(screen.getByRole('img').getAttribute('aria-label')).not.toBe(previousLabel);
  expect(createViewer).toHaveBeenCalledTimes(1);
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
