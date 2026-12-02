// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Mesh, Scene } from 'three';
import { requestActivity } from '../../../shared/api/request-activity';
import { createViewer } from './create-viewer';

const rendering = vi.hoisted(() => ({ render: vi.fn(), dispose: vi.fn() }));
vi.mock('three', async (original) => ({
  ...(await original<typeof import('three')>()),
  WebGLRenderer: class {
    domElement = document.createElement('canvas');
    setPixelRatio() {}
    setClearColor() {}
    setSize() {}
    render = rendering.render;
    dispose = rendering.dispose;
    forceContextLoss() {}
  },
}));
vi.mock('three/addons/controls/OrbitControls.js', async () => {
  const { Vector3 } = await import('three');
  return {
    OrbitControls: class {
      target = new Vector3();
      update() {}
      addEventListener() {}
      removeEventListener() {}
      dispose() {}
    },
  };
});

function colouredGlb(layered = false) {
  const json = new TextEncoder().encode(
    JSON.stringify({
      asset: { version: '2.0' },
      scene: 0,
      scenes: [{ nodes: layered ? [0, 1, 2, 3] : [0] }],
      nodes: layered
        ? [
            { name: 'cloth', mesh: 0, extras: { role: 'garment' } },
            { name: 'logo icon', mesh: 1, extras: { role: 'garment' } },
            { name: 'unrelated glass', mesh: 2 },
            { name: 'shared material glass', mesh: 3 },
          ]
        : [{ mesh: 0 }],
      meshes: (layered ? [0, 1, 2, 0] : [0]).map((material) => ({
        primitives: [{ attributes: { POSITION: 0 }, material }],
      })),
      materials: [
        {
          name: 'K_Jersey_Red',
          ...(layered ? { alphaMode: 'BLEND' } : {}),
          pbrMetallicRoughness: {
            baseColorFactor: [1, 0, 0, 1],
            roughnessFactor: 0.43,
            metallicFactor: 0,
          },
        },
        ...(layered
          ? [
              {
                name: 'logo icon_123',
                alphaMode: 'BLEND',
                pbrMetallicRoughness: { baseColorFactor: [0, 0, 0, 0.8] },
              },
              {
                name: 'glass',
                alphaMode: 'BLEND',
                pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 0.4] },
              },
            ]
          : []),
      ],
      buffers: [{ byteLength: 36 }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 36 }],
      accessors: [
        {
          bufferView: 0,
          componentType: 5126,
          count: 3,
          type: 'VEC3',
          min: [0, 0, 0],
          max: [1, 2, 0],
        },
      ],
    }),
  );
  const jsonLength = Math.ceil(json.length / 4) * 4;
  const result = new ArrayBuffer(12 + 8 + jsonLength + 8 + 36);
  const view = new DataView(result);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, result.byteLength, true);
  view.setUint32(12, jsonLength, true);
  view.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(result, 20, jsonLength).fill(32);
  new Uint8Array(result, 20, json.length).set(json);
  view.setUint32(20 + jsonLength, 36, true);
  view.setUint32(24 + jsonLength, 0x004e4942, true);
  new Float32Array(result, 28 + jsonLength).set([0, 0, 0, 1, 0, 0, 0, 2, 0]);
  return result;
}

function host() {
  const element = document.createElement('div');
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    width: 800,
    height: 800,
  } as DOMRect);
  document.body.append(element);
  return element;
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    queueMicrotask(() => callback(0));
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  document.body.replaceChildren();
});

it('renders the real GLB material without recolouring or changing roughness', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(colouredGlb())),
  );
  const ready = vi.fn();
  const error = vi.fn();
  const viewer = await createViewer(host(), '', ready, error, vi.fn(), 'http://localhost/red.glb');
  try {
    await vi.waitFor(() => expect(ready).toHaveBeenCalledOnce());
    const scene = rendering.render.mock.calls.at(-1)?.[0] as Scene;
    let material: Mesh['material'] | undefined;
    scene.traverse((object) => {
      if (object instanceof Mesh) material = object.material;
    });
    expect(material).toHaveProperty('color');
    expect((material as import('three').MeshStandardMaterial).color.getHexString()).toBe('ff0000');
    expect((material as import('three').MeshStandardMaterial).roughness).toBe(0.43);
    expect(error).not.toHaveBeenCalled();
  } finally {
    viewer.dispose();
  }
});

it('keeps prints after the garment shell with depth occlusion, preserving alpha and unrelated transparency', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(colouredGlb(true))),
  );
  const ready = vi.fn();
  const viewer = await createViewer(
    host(),
    '',
    ready,
    vi.fn(),
    vi.fn(),
    'http://localhost/printed.glb',
  );
  try {
    await vi.waitFor(() => expect(ready).toHaveBeenCalledOnce());
    const scene = rendering.render.mock.calls.at(-1)?.[0] as Scene;
    const cloth = scene.getObjectByName('cloth') as Mesh;
    const print = scene.getObjectByName('logo_icon') as Mesh;
    const glass = scene.getObjectByName('unrelated_glass') as Mesh;
    const sharedGlass = scene.getObjectByName('shared_material_glass') as Mesh;
    const fabric = cloth.material as import('three').MeshStandardMaterial;
    expect(fabric.depthWrite).toBe(true);
    expect(fabric.transparent).toBe(true);
    expect(fabric.color.getHexString()).toBe('ff0000');
    expect(fabric.roughness).toBe(0.43);
    expect(print.renderOrder).toBeGreaterThan(cloth.renderOrder);
    expect(print.material).toMatchObject({ transparent: true, opacity: 0.8, depthTest: true });
    expect(glass.material).toMatchObject({ transparent: true, opacity: 0.4, depthWrite: false });
    expect(sharedGlass.material).toMatchObject({
      transparent: true,
      depthWrite: false,
      alphaTest: 0,
    });
  } finally {
    viewer.dispose();
  }
});

it('aborts a disposed GLB download without cancelling the next request for the same URL', async () => {
  const signals: AbortSignal[] = [];
  const rejects: Array<(error: Error) => void> = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL, options?: RequestInit) => {
      const signal = (options?.signal ?? (input as Request).signal) as AbortSignal;
      signals.push(signal);
      return new Promise<Response>((_resolve, reject) => {
        rejects.push(reject);
        signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), {
          once: true,
        });
      });
    }),
  );
  const error = vi.fn();
  const first = await createViewer(
    host(),
    '',
    vi.fn(),
    error,
    vi.fn(),
    'http://localhost/pending.glb',
  );
  let second: Awaited<ReturnType<typeof createViewer>> | undefined;
  try {
    first.dispose();
    second = await createViewer(
      host(),
      '',
      vi.fn(),
      error,
      vi.fn(),
      'http://localhost/pending.glb',
    );
    expect(signals[0].aborted).toBe(true);
    expect(signals).toHaveLength(2);
    expect(signals[1].aborted).toBe(false);
  } finally {
    second?.dispose();
    rejects.forEach((reject) => reject(new DOMException('Aborted', 'AbortError')));
    await vi.waitFor(() => expect(requestActivity.getSnapshot()).toBe(0));
  }
  expect(error).not.toHaveBeenCalled();
});
