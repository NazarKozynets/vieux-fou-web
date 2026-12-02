import type { Material, Mesh, Object3D } from 'three';

/** Versioned garment render metadata. Keep aligned with tools/glb/render-policy.mjs. */
export function configureGarmentLayers(model: Object3D): void {
  const garments: Mesh[] = [];
  const owners = new Map<Mesh, Object3D>();
  model.traverse((object) => {
    if (!(object as Mesh).isMesh) return;
    let owner: Object3D | null = object;
    while (owner && owner.userData.role === undefined) owner = owner.parent;
    if (owner?.userData.role !== 'garment') return;
    garments.push(object as Mesh);
    owners.set(object as Mesh, owner);
  });
  const materials = (mesh: Mesh): Material[] =>
    Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const isPrint = (mesh: Mesh, material: Material): boolean =>
    material.userData.renderRole === 'print' ||
    (owners.get(mesh)?.userData.renderPolicyVersion === undefined &&
      material.userData.renderPolicy === undefined &&
      material.transparent &&
      /^(?:logo|graphic|print)(?:[\s_]|$)/i.test(material.name));
  const prints = new Set(
    garments.filter((mesh) => materials(mesh).some((material) => isPrint(mesh, material))),
  );
  const shells = garments.filter((mesh) => !prints.has(mesh));
  const printOrder = Math.max(0, ...shells.map((mesh) => mesh.renderOrder)) + 1;
  const clones = new Map<Material, Map<string, Material>>();
  for (const mesh of garments) {
    const apply = (material: Material): Material => {
      const policy = material.userData.renderPolicy;
      const explicit =
        policy?.version === 1 &&
        typeof policy.depthWrite === 'boolean' &&
        Number.isFinite(policy.alphaTest) &&
        policy.alphaTest >= 0 &&
        policy.alphaTest <= 1;
      const legacyShell =
        !prints.has(mesh) &&
        prints.size > 0 &&
        material.transparent &&
        owners.get(mesh)?.userData.renderPolicyVersion === undefined &&
        policy === undefined;
      if (!explicit && !legacyShell) return material;
      const depthWrite: boolean = explicit ? policy.depthWrite : true;
      const alphaTest: number = explicit ? policy.alphaTest : Math.max(material.alphaTest, 0.001);
      const key = `${depthWrite}:${alphaTest}`;
      let variants = clones.get(material);
      if (!variants) clones.set(material, (variants = new Map()));
      if (!variants.has(key)) {
        // GLTFLoader shares materials. Keep changes local to garment meshes.
        const clone = material.clone();
        clone.depthWrite = depthWrite;
        // Empty shell texels must be discarded before they can write depth.
        clone.alphaTest = alphaTest;
        clone.needsUpdate = true;
        variants.set(key, clone);
      }
      return variants.get(key)!;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(apply) : apply(mesh.material);
  }
  // Depth testing is preserved, so sleeves/folds can still cover the print.
  for (const mesh of prints) mesh.renderOrder = Math.max(mesh.renderOrder, printOrder);
}
