import { describe, expect, it } from 'vitest';
import { Group, Mesh, MeshStandardMaterial, Texture } from 'three';
import { configureGarmentLayers } from './configure-garment-layers';

function garment(material: MeshStandardMaterial, version?: number): Mesh {
  const mesh = new Mesh(undefined, material);
  mesh.userData = { role: 'garment', renderPolicyVersion: version };
  return mesh;
}

describe('configureGarmentLayers', () => {
  it.each([
    { mode: 'OPAQUE', alphaTest: 0 },
    { mode: 'MASK', alphaTest: 0.37 },
  ])('preserves $mode print depth and alpha semantics', ({ alphaTest }) => {
    const material = new MeshStandardMaterial({ transparent: false, alphaTest });
    material.userData = {
      renderRole: 'print',
      renderPolicy: { version: 1, depthWrite: true, alphaTest },
    };
    const graphic = garment(material, 1);
    configureGarmentLayers(new Group().add(graphic));
    const applied = graphic.material as MeshStandardMaterial;
    expect(applied.transparent).toBe(false);
    expect(applied.alphaTest).toBe(alphaTest);
    expect(applied.depthWrite).toBe(true);
    expect(applied.depthTest).toBe(true);
  });

  it('uses explicit print metadata with arbitrary names and isolates shared materials', () => {
    const map = new Texture();
    const cloth = new MeshStandardMaterial({ transparent: true, opacity: 0.7, map });
    cloth.depthWrite = false;
    cloth.userData = {
      renderRole: 'shell',
      renderPolicy: { version: 1, depthWrite: true, alphaTest: 0.001 },
    };
    const art = new MeshStandardMaterial({ transparent: true, opacity: 0.85, map });
    art.name = 'stained-glass';
    art.userData = {
      renderRole: 'print',
      renderPolicy: { version: 1, depthWrite: false, alphaTest: 0 },
    };
    const shell = garment(cloth, 1);
    shell.renderOrder = 4;
    const print = garment(art, 1);
    const unrelated = new Mesh(undefined, cloth);
    const model = new Group().add(shell, print, unrelated);

    configureGarmentLayers(model);

    const applied = shell.material as MeshStandardMaterial;
    expect(applied).not.toBe(cloth);
    expect(applied.depthWrite).toBe(true);
    expect(applied.alphaTest).toBe(0.001);
    expect(applied.opacity).toBe(0.7);
    expect(applied.map).toBe(map);
    expect(applied.transparent).toBe(true);
    expect(cloth.depthWrite).toBe(false);
    expect(cloth.alphaTest).toBe(0);
    expect(unrelated.material).toBe(cloth);
    expect(print.renderOrder).toBe(5);
    expect((print.material as MeshStandardMaterial).depthWrite).toBe(false);
    expect(art.depthWrite).toBe(true);
    expect((print.material as MeshStandardMaterial).depthTest).toBe(true);
  });

  it('does not infer print roles from names on versioned assets', () => {
    const cloth = new MeshStandardMaterial({ transparent: true });
    cloth.name = 'logo_knit';
    cloth.userData = {
      renderRole: 'shell',
      renderPolicy: { version: 1, depthWrite: true, alphaTest: 0.001 },
    };
    const shell = garment(cloth, 1);
    configureGarmentLayers(new Group().add(shell));
    expect(shell.renderOrder).toBe(0);
    expect((shell.material as MeshStandardMaterial).alphaTest).toBe(0.001);
  });

  it('keeps legacy print-name support and discards empty shell texels without changing alpha', () => {
    const cloth = new MeshStandardMaterial({ transparent: true, opacity: 0.6 });
    const art = new MeshStandardMaterial({ transparent: true });
    art.name = 'Logo_123';
    const shell = garment(cloth);
    const print = garment(art);
    configureGarmentLayers(new Group().add(shell, print));
    expect((shell.material as MeshStandardMaterial).alphaTest).toBe(0.001);
    expect((shell.material as MeshStandardMaterial).opacity).toBe(0.6);
    expect(print.renderOrder).toBeGreaterThan(shell.renderOrder);
    expect((print.material as MeshStandardMaterial).depthTest).toBe(true);
  });

  it('inherits garment metadata on GLTFLoader groups with multiple primitives', () => {
    const cloth = new MeshStandardMaterial({ transparent: true });
    cloth.userData = {
      renderRole: 'shell',
      renderPolicy: { version: 1, depthWrite: true, alphaTest: 0.001 },
    };
    const art = new MeshStandardMaterial({ transparent: true });
    art.userData = {
      renderRole: 'print',
      renderPolicy: { version: 1, depthWrite: false, alphaTest: 0 },
    };
    const shell = new Mesh(undefined, cloth);
    const print = new Mesh(undefined, art);
    const group = new Group().add(shell, print);
    group.userData = { role: 'garment', renderPolicyVersion: 1 };
    configureGarmentLayers(new Group().add(group));
    expect((shell.material as MeshStandardMaterial).alphaTest).toBe(0.001);
    expect(print.renderOrder).toBeGreaterThan(shell.renderOrder);
  });
});
