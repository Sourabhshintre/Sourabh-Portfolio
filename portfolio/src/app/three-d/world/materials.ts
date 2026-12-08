import { Color, MeshBasicMaterial, MeshStandardMaterial } from 'three';

/** Shared PBR palette for the studio. Shared instances keep draw state changes low. */
export function createMaterials() {
  return {
    floor: new MeshStandardMaterial({ color: 0x07090f, roughness: 0.82, metalness: 0 }),
    wall: new MeshStandardMaterial({ color: 0x0b1020, roughness: 0.96, metalness: 0 }),
    walnut: new MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.48, metalness: 0.04 }),
    matte: new MeshStandardMaterial({ color: 0x0e1117, roughness: 0.55, metalness: 0.35 }),
    plastic: new MeshStandardMaterial({ color: 0x151922, roughness: 0.42, metalness: 0.1 }),
    aluminium: new MeshStandardMaterial({ color: 0x8b94a3, roughness: 0.3, metalness: 0.92 }),
    darkMetal: new MeshStandardMaterial({ color: 0x2a303c, roughness: 0.35, metalness: 0.85 }),
    fabric: new MeshStandardMaterial({ color: 0x141824, roughness: 0.92, metalness: 0 }),
    deskMat: new MeshStandardMaterial({ color: 0x0b0e15, roughness: 0.96, metalness: 0 }),
    gold: new MeshStandardMaterial({ color: 0xc8a04c, roughness: 0.26, metalness: 1 }),
    mug: new MeshStandardMaterial({ color: 0x1c2333, roughness: 0.38, metalness: 0.05 }),
    coffee: new MeshStandardMaterial({ color: 0x1a0f09, roughness: 0.2, metalness: 0 }),
    leaf: new MeshStandardMaterial({ color: 0x1d4a37, roughness: 0.7, metalness: 0, flatShading: true }),
    pot: new MeshStandardMaterial({ color: 0x1a1f2b, roughness: 0.8, metalness: 0.05 }),
    keycap: new MeshStandardMaterial({
      color: 0x161b25,
      roughness: 0.5,
      metalness: 0.05,
      emissive: new Color(0x1b4f7a),
      emissiveIntensity: 0.35,
    }),
    led: new MeshBasicMaterial({ color: new Color(0x3fd8f2).multiplyScalar(0.9), toneMapped: false }),
    warmBulb: new MeshBasicMaterial({ color: 0xffe2c0, toneMapped: false }),
  };
}

export type StudioMaterials = ReturnType<typeof createMaterials>;

/** Invisible material for raycast hit boxes (shared, never rendered). */
export const HIT_MATERIAL = new MeshBasicMaterial({ visible: false });
