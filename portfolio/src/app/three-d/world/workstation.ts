import {
  AdditiveBlending,
  BoxGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createGlowTexture } from './canvas-screens';
import { place, rod } from './geometry';
import { StudioMaterials } from './materials';

/**
 * The non-interactive studio: room, desk, chair, keyboard, mouse, lamp, mug and
 * plant. Built from primitives so there are no model downloads.
 * Units: metres, Y-up. Desk top at y = 0.74, back wall at z = -0.62.
 */
export function buildStudio(m: StudioMaterials): Group {
  const studio = new Group();
  studio.name = 'studio';
  studio.add(buildRoom(m), buildDesk(m), buildKeyboard(m), buildChair(m), buildLamp(m), buildMug(m), buildPlant(m));

  const mouse = new Mesh(new SphereGeometry(1, 24, 16), m.plastic);
  mouse.scale.set(0.031, 0.015, 0.054);
  studio.add(place(mouse, 0.34, 0.757, 0.15, { cast: true }));

  return studio;
}

function buildRoom(m: StudioMaterials): Group {
  const room = new Group();
  room.add(place(new Mesh(new PlaneGeometry(16, 16), m.floor), 0, 0, 0, { rx: -Math.PI / 2, receive: true }));
  room.add(place(new Mesh(new PlaneGeometry(9, 4.2), m.wall), 0.6, 2.1, -0.62, { receive: true }));
  room.add(place(new Mesh(new PlaneGeometry(7, 4.2), m.wall), -1.42, 2.1, 2.5, { ry: Math.PI / 2, receive: true }));

  // LED strip behind the monitors + its soft spill on the wall.
  room.add(place(new Mesh(new BoxGeometry(1.4, 0.008, 0.008), m.led), 0.05, 0.8, -0.612));
  const glow = new Mesh(
    new PlaneGeometry(2.4, 1.2),
    new MeshBasicMaterial({
      map: createGlowTexture('rgba(63, 216, 242, 0.55)'),
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.5,
    }),
  );
  glow.name = 'wall-glow';
  room.add(place(glow, 0.05, 0.98, -0.615));
  return room;
}

function buildDesk(m: StudioMaterials): Group {
  const desk = new Group();
  desk.add(place(new Mesh(new RoundedBoxGeometry(1.6, 0.036, 0.72, 2, 0.008), m.walnut), 0, 0.722, -0.02, { cast: true, receive: true }));
  for (const x of [-0.74, 0.74]) {
    desk.add(place(new Mesh(new BoxGeometry(0.04, 0.704, 0.62), m.matte), x, 0.352, -0.02, { cast: true, receive: true }));
  }
  desk.add(place(new Mesh(new BoxGeometry(1.44, 0.06, 0.02), m.matte), 0, 0.62, -0.3, { cast: true }));
  desk.add(place(new Mesh(new BoxGeometry(0.92, 0.004, 0.36), m.deskMat), 0.06, 0.742, 0.12, { receive: true }));
  return desk;
}

function buildKeyboard(m: StudioMaterials): Group {
  const keyboard = new Group();
  keyboard.add(place(new Mesh(new RoundedBoxGeometry(0.44, 0.02, 0.145, 2, 0.006), m.plastic), 0, 0.752, 0.12, { cast: true, receive: true }));

  // 4 rows × 14 keys as one instanced draw call, plus a bottom row with a space bar.
  const cols = 14;
  const rows = 4;
  const keys = new InstancedMesh(new BoxGeometry(0.0225, 0.008, 0.021), m.keycap, cols * rows + 6);
  const matrix = new Matrix4();
  let i = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      matrix.makeTranslation(-0.1915 + c * 0.0295, 0.766, 0.075 + r * 0.024);
      keys.setMatrixAt(i++, matrix);
    }
  }
  for (const c of [0, 1, 2, 11, 12, 13]) {
    matrix.makeTranslation(-0.1915 + c * 0.0295, 0.766, 0.171);
    keys.setMatrixAt(i++, matrix);
  }
  keys.receiveShadow = true;
  keyboard.add(keys);
  keyboard.add(place(new Mesh(new BoxGeometry(0.235, 0.008, 0.021), m.keycap), 0, 0.766, 0.171, { receive: true }));
  return keyboard;
}

function buildChair(m: StudioMaterials): Group {
  const chair = new Group();
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leg = new Group();
    leg.rotation.y = angle;
    leg.add(place(new Mesh(new BoxGeometry(0.03, 0.025, 0.3), m.matte), 0, 0.055, 0.15, { cast: true }));
    leg.add(place(new Mesh(new SphereGeometry(0.022, 12, 8), m.plastic), 0, 0.022, 0.29));
    chair.add(leg);
  }
  chair.add(place(new Mesh(new CylinderGeometry(0.022, 0.022, 0.34, 16), m.darkMetal), 0, 0.23, 0, { cast: true }));
  chair.add(place(new Mesh(new RoundedBoxGeometry(0.48, 0.075, 0.46, 3, 0.03), m.fabric), 0, 0.44, 0, { cast: true, receive: true }));
  chair.add(place(new Mesh(new BoxGeometry(0.05, 0.3, 0.03), m.matte), 0, 0.6, 0.235, { rx: 0.1, cast: true }));
  chair.add(place(new Mesh(new RoundedBoxGeometry(0.44, 0.5, 0.06, 3, 0.03), m.fabric), 0, 0.86, 0.27, { rx: 0.12, cast: true, receive: true }));
  return place(chair, 0, 0, 0.7);
}

function buildLamp(m: StudioMaterials): Group {
  const lamp = new Group();
  const base = new Vector3(-0.74, 0.756, -0.3);
  const elbow = new Vector3(-0.72, 1.13, -0.33);
  const head = new Vector3(-0.6, 1.15, -0.13);
  lamp.add(place(new Mesh(new CylinderGeometry(0.07, 0.08, 0.016, 32), m.matte), -0.74, 0.748, -0.3, { receive: true }));
  lamp.add(rod(base, elbow, 0.008, m.darkMetal));
  lamp.add(rod(elbow, head, 0.008, m.darkMetal));
  lamp.add(place(new Mesh(new SphereGeometry(0.014, 12, 8), m.darkMetal), elbow.x, elbow.y, elbow.z));

  const shadeMaterial = m.darkMetal.clone();
  shadeMaterial.side = DoubleSide;
  const shade = new Group();
  shade.add(new Mesh(new ConeGeometry(0.055, 0.1, 28, 1, true), shadeMaterial));
  shade.add(place(new Mesh(new CircleGeometry(0.04, 24), m.warmBulb), 0, -0.049, 0, { rx: Math.PI / 2 }));
  lamp.add(place(shade, head.x, head.y, head.z, { rx: -0.4 }));
  // Base and arms cast shadows; the shade and bulb sit at the light itself and must not.
  lamp.children.slice(0, 4).forEach((o) => (o.castShadow = true));
  return lamp;
}

function buildMug(m: StudioMaterials): Group {
  const mug = new Group();
  mug.add(place(new Mesh(new CylinderGeometry(0.04, 0.037, 0.095, 28), m.mug), 0, 0.0475, 0, { cast: true }));
  mug.add(place(new Mesh(new CircleGeometry(0.036, 24), m.coffee), 0, 0.088, 0, { rx: -Math.PI / 2 }));
  mug.add(place(new Mesh(new TorusGeometry(0.025, 0.007, 10, 20, Math.PI), m.mug), 0.045, 0.05, 0, { rz: -Math.PI / 2, cast: true }));
  return place(mug, -0.68, 0.74, 0.27, { ry: 0.6 });
}

function buildPlant(m: StudioMaterials): Group {
  const plant = new Group();
  plant.add(place(new Mesh(new CylinderGeometry(0.15, 0.12, 0.36, 24), m.pot), 0, 0.18, 0, { cast: true, receive: true }));
  for (let i = 0; i < 11; i++) {
    const pivot = new Group();
    pivot.position.y = 0.34;
    pivot.rotation.set(0, (i / 11) * Math.PI * 2 + i * 0.37, 0.35 + (i % 3) * 0.18);
    const leaf = new Mesh(new SphereGeometry(1, 8, 6), m.leaf);
    leaf.scale.set(0.035, 0.27 + (i % 4) * 0.05, 0.09);
    leaf.position.y = 0.24;
    leaf.castShadow = true;
    pivot.add(leaf);
    plant.add(pivot);
  }
  return place(plant, 1.12, 0, -0.3);
}
