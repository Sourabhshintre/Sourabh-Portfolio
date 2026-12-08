import { BufferGeometry, Material, Mesh, Object3D, ShaderMaterial, Texture } from 'three';

/**
 * Frees every GPU resource under `root`: geometries, materials and all textures
 * they reference (including ShaderMaterial uniforms). Shared resources are
 * collected into sets first so each is disposed exactly once.
 */
export function disposeObject(root: Object3D): void {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();

  root.traverse((object) => {
    const mesh = object as Partial<Mesh>;
    if (mesh.geometry instanceof BufferGeometry) geometries.add(mesh.geometry);
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((m) => materials.add(m));
    else if (material instanceof Material) materials.add(material);
  });

  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof Texture) textures.add(value);
    }
    const uniforms = (material as Partial<ShaderMaterial>).uniforms;
    if (uniforms) {
      for (const uniform of Object.values(uniforms)) {
        if (uniform?.value instanceof Texture) textures.add(uniform.value);
      }
    }
    material.dispose();
  }

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
}
