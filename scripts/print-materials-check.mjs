import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Isolated headless QA, never attaches to the owner's browser or CLO session.
const [runtime, output = '.cache/print-materials/after', mode = 'after'] = process.argv.slice(2);
if (!runtime) throw Error('Pass a local playwright-core index.mjs path');
const { chromium } = await import(pathToFileURL(resolve(runtime)).href);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 900, height: 900 },
    deviceScaleFactor: 1,
  });
  await page.route('**/__print-qa.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><style>body{margin:0;background:#f1eee7}</style><div id="viewer" style="width:900px;height:900px"></div>',
    }),
  );
  await page.goto('http://127.0.0.1:3001/__print-qa.html');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const profiles = await page.evaluate(async () => {
    const THREE = await import('/node_modules/three/build/three.module.js');
    const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
    const { configureGarmentLayers } =
      await import('/src/features/fitting-preview/lib/configure-garment-layers.ts');
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(900, 900);
    renderer.setClearColor(0xf1eee7);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    document.querySelector('#viewer').append(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 30);
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0x777e83, 1.8));
    for (const [color, intensity, position] of [
      [0xfff8ef, 3, [3, 5, 4]],
      [0xe4ecf4, 1.4, [-4, 2, 3]],
      [0xffffff, 1.8, [1, 3, -4]],
    ]) {
      const light = new THREE.DirectionalLight(color, intensity);
      light.position.fromArray(position);
      scene.add(light);
    }
    const manifest = await fetch('/try-on/sweater-acceptance/manifest.json').then((r) => r.json());
    window.printRegression = (fix) => {
      const testScene = new THREE.Scene();
      const plane = (name, color, width, height, x, z) => {
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(width, height),
          new THREE.MeshBasicMaterial({ name, color, transparent: true, depthWrite: false }),
        );
        mesh.userData.role = 'garment';
        mesh.position.set(x, 0, z);
        testScene.add(mesh);
        return mesh;
      };
      plane('Main_1', 0xffffff, 2, 2, 0, 0);
      const logo = plane('logo icon_2', 0x000000, 0.7, 0.7, 0, 0.02);
      // Valid off-centre bounds emulate CLO graphics whose sort centre lies
      // behind the fabric, even though the visible print is on its front.
      logo.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -1), 3);
      plane('Sleeve_3', 0xff0000, 0.15, 2, 0.2, 0.15);
      const testCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
      testCamera.position.z = 3;
      if (fix) configureGarmentLayers(testScene);
      renderer.render(testScene, testCamera);
      const gl = renderer.getContext();
      const pixel = (x) => {
        const rgba = new Uint8Array(4);
        gl.readPixels(Math.round((x + 1) * 450), 450, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
        return Array.from(rgba);
      };
      return { print: pixel(0), occluder: pixel(0.2), fabric: pixel(0.8) };
    };
    let stage;
    window.printQA = async (url, degrees, fix) => {
      if (stage) {
        scene.remove(stage);
        const textures = new Set();
        stage.traverse((node) => {
          if (!node.isMesh) return;
          node.geometry.dispose();
          for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
            for (const value of Object.values(mat)) if (value?.isTexture) textures.add(value);
            mat.dispose();
          }
        });
        for (const texture of textures) {
          texture.source.data?.close?.();
          texture.dispose();
        }
      }
      const model = (await new GLTFLoader().loadAsync(url)).scene;
      let printCount = 0;
      model.traverse((node) => {
        if (!node.isMesh) return;
        for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
          if (!/^logo(?:[ _]|$)/i.test(mat.name)) continue;
          printCount++;
        }
      });
      if (fix) configureGarmentLayers(model);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3()),
        center = bounds.getCenter(new THREE.Vector3());
      stage = new THREE.Group();
      stage.add(model);
      const scale = 2 / size.y;
      stage.scale.setScalar(scale);
      stage.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      scene.add(stage);
      const angle = (degrees * Math.PI) / 180;
      camera.position.set(Math.sin(angle) * 2.45, 1.45, Math.cos(angle) * 2.45);
      camera.lookAt(0, 1.4, 0);
      renderer.render(scene, camera);
      return { printCount, image: renderer.domElement.toDataURL('image/png') };
    };
    return manifest.variants[0].profiles;
  });
  const regression = await page.evaluate((fix) => window.printRegression(fix), mode === 'after');
  await writeFile(resolve(output, 'regression.json'), JSON.stringify(regression, null, 2));
  assert.ok(
    regression.print.slice(0, 3).every((channel) => channel < 150),
    'Front print must remain visible over the fabric',
  );
  assert.ok(
    regression.occluder[0] > regression.occluder[1] + 100,
    'Nearer cloth must still cover the print',
  );
  assert.ok(
    regression.fabric.slice(0, 3).every((channel) => channel > 200),
    'Unprinted fabric must retain its colour',
  );
  const results = [];
  for (const profile of profiles) {
    for (const angle of [0, 45, -45, -60, -75, 60, 135, 180, 225, 240]) {
      const result = await page.evaluate(({ url, angle, fix }) => window.printQA(url, angle, fix), {
        url: profile.modelUrl,
        angle,
        fix: mode === 'after',
      });
      assert.equal(result.printCount, 2);
      const file = `${profile.id}-${angle}.png`;
      await writeFile(resolve(output, file), Buffer.from(result.image.split(',')[1], 'base64'));
      results.push({ profile: profile.id, angle, file });
    }
  }
  assert.deepEqual(errors, []);
  if (mode === 'after') {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('http://127.0.0.1:3001/fitting-preview?product=sweater-acceptance');
    await page.locator('.fitting-canvas[data-state="ready"] canvas').waitFor({ timeout: 30000 });
    const rotate = page.locator('.fitting-tools button').first();
    await rotate.click();
    await rotate.click();
    await rotate.click();
    await page
      .locator('.fitting-canvas canvas')
      .screenshot({ path: resolve(output, 'storefront-oblique.png') });
    assert.deepEqual(errors, []);
  }
  await writeFile(
    resolve(output, 'report.json'),
    JSON.stringify({ mode, regression, results, errors }, null, 2),
  );
  console.log(JSON.stringify({ mode, regression, views: results.length, errors }));
} finally {
  await browser.close();
}
/* global document, window */
