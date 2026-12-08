import { CylinderGeometry, Material, Mesh, Object3D, Vector3 } from 'three';

export interface PlaceOptions {
  readonly rx?: number;
  readonly ry?: number;
  readonly rz?: number;
  readonly cast?: boolean;
  readonly receive?: boolean;
}

/** Positions/rotates an object and sets its shadow flags in one call. */
export function place<T extends Object3D>(object: T, x: number, y: number, z: number, opts: PlaceOptions = {}): T {
  object.position.set(x, y, z);
  object.rotation.set(opts.rx ?? 0, opts.ry ?? 0, opts.rz ?? 0);
  if (opts.cast !== undefined || opts.receive !== undefined) {
    object.traverse((child) => {
      if ((child as Mesh).isMesh) {
        child.castShadow = opts.cast ?? child.castShadow;
        child.receiveShadow = opts.receive ?? child.receiveShadow;
      }
    });
  }
  return object;
}

const UP = new Vector3(0, 1, 0);

/** A cylinder spanning from point a to point b (lamp arms, limbs). */
export function rod(a: Vector3, b: Vector3, radius: number, material: Material, radialSegments = 12): Mesh {
  const dir = new Vector3().subVectors(b, a);
  const length = dir.length();
  const mesh = new Mesh(new CylinderGeometry(radius, radius, length, radialSegments), material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  return mesh;
}

/** Re-orients an existing unit-height cylinder mesh to span a → b (for animated limbs). */
export function alignRod(mesh: Mesh, a: Vector3, b: Vector3, scratch: Vector3): void {
  scratch.subVectors(b, a);
  const length = scratch.length();
  mesh.position.copy(a).addScaledVector(scratch, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, scratch.normalize());
  mesh.scale.set(1, length, 1);
}

/** Tiny deterministic PRNG so the bookshelf looks the same on every visit. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}
