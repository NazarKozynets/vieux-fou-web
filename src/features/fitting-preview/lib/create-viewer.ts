import {
  ACESFilmicToneMapping,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  LoadingManager,
  PerspectiveCamera,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { staticBinaryAsset } from '../../../shared/api/http';
import { configureGarmentLayers } from './configure-garment-layers';

export type ViewPreset = 'front' | 'side' | 'back' | 'whole';
export interface ViewerCamera {
  position: readonly [number, number, number];
  target: readonly [number, number, number];
}
export interface FittingViewer {
  view: (preset: ViewPreset) => void;
  zoom: (factor: number) => void;
  rotate: (radians: number) => void;
  dispose: () => void;
  getCamera: () => ViewerCamera;
}

function disposeModel(model: Group) {
  const textures = new Set<Texture>();
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      for (const value of Object.values(material))
        if (value instanceof Texture) textures.add(value);
      material.dispose();
    }
  });
  for (const texture of textures) {
    const image = texture.source.data;
    if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close();
    texture.dispose();
  }
}

/** Static GLB viewer: renders on interaction/resize only; no cloth solver or continuous loop. */
export async function createViewer(
  host: HTMLElement,
  label: string,
  onReady: () => void,
  onError: () => void,
  onInteraction: () => void,
  modelUrl = '/models/fitting/neutral-shirt.glb',
  initialCamera?: ViewerCamera | null,
): Promise<FittingViewer> {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0xf1eee7, 0);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', label);
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.01, 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.enablePan = false;
  controls.minDistance = 0.65;
  controls.maxDistance = 5;
  controls.minPolarAngle = 0.4;
  controls.maxPolarAngle = 2.5;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.7;
  const hemisphere = new HemisphereLight(0xfffaf0, 0x777e83, 1.8);
  scene.add(hemisphere);
  const key = new DirectionalLight(0xfff8ef, 3.0);
  key.position.set(3, 5, 4);
  scene.add(key);
  const fill = new DirectionalLight(0xe4ecf4, 1.4);
  fill.position.set(-4, 2, 3);
  scene.add(fill);
  const rim = new DirectionalLight(0xffffff, 1.8);
  rim.position.set(1, 3, -4);
  scene.add(rim);

  let disposed = false;
  let model: Group | undefined;
  let frame = 0;
  const render = () => {
    if (disposed || frame || document.hidden) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!disposed) renderer.render(scene, camera);
    });
  };
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const previousFit = Math.max(1, 1 / camera.aspect);
    camera.aspect = width / height;
    const nextFit = Math.max(1, 1 / camera.aspect);
    camera.position
      .sub(controls.target)
      .multiplyScalar(nextFit / previousFit)
      .add(controls.target);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    controls.update();
    render();
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    if (!disposed) onError();
  };
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  controls.addEventListener('change', render);
  controls.addEventListener('start', onInteraction);
  document.addEventListener('visibilitychange', render);
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const view = (preset: ViewPreset) => {
    const whole = preset === 'whole';
    const angle = preset === 'back' ? Math.PI : preset === 'side' ? Math.PI / 2 : 0;
    const distance = (whole ? 4.05 : 2.45) * Math.max(1, 1 / camera.aspect);
    controls.target.set(0, whole ? 1 : 1.4, 0);
    camera.position.set(
      Math.sin(angle) * distance,
      whole ? 1.15 : 1.45,
      Math.cos(angle) * distance,
    );
    controls.update();
    render();
  };
  resize();
  view('front');
  if (initialCamera) {
    camera.position.fromArray(initialCamera.position);
    controls.target.fromArray(initialCamera.target);
    controls.update();
  }
  const download = new AbortController();
  const manager = new LoadingManager();
  const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  // Fetch independently: Three's URL deduplication can otherwise tie a new viewer
  // to an older aborted request for the same asset (including React StrictMode).
  void staticBinaryAsset(modelUrl, { signal: download.signal })
    .then((bytes) => {
      if (disposed) return null;
      const base = new URL('.', new URL(modelUrl, window.location.href)).href;
      return loader.parseAsync(bytes, base);
    })
    .then((gltf) => {
      if (!gltf) return;
      if (disposed) {
        disposeModel(gltf.scene);
        return;
      }
      model = gltf.scene;
      configureGarmentLayers(model);
      const bounds = new Box3().setFromObject(model);
      const size = bounds.getSize(new Vector3());
      const center = bounds.getCenter(new Vector3());
      if (!Number.isFinite(size.y) || size.y <= 0) {
        disposeModel(model);
        model = undefined;
        onError();
        return;
      }
      const stage = new Group();
      const scale = 2 / size.y;
      stage.add(model);
      stage.scale.setScalar(scale);
      stage.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      scene.add(stage);
      // The reviewed GLB owns garment colours, textures and physical material appearance.
      onReady();
      render();
    })
    .catch(() => {
      if (!disposed) onError();
    });

  return {
    getCamera: () => ({
      position: camera.position.toArray(),
      target: controls.target.toArray(),
    }),
    view,
    zoom(factor) {
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(
        Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() * factor)),
      );
      camera.position.copy(controls.target).add(offset);
      controls.update();
      render();
    },
    rotate(radians) {
      onInteraction();
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new Vector3(0, 1, 0), radians);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      render();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      download.abort();
      manager.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', render);
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      controls.removeEventListener('change', render);
      controls.removeEventListener('start', onInteraction);
      controls.dispose();
      if (model) disposeModel(model);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
