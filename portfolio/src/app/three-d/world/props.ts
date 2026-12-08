import {
  Box3,
  BoxGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  Group,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { InteractiveObjectId } from '../../core/models/scene.model';
import { InteractiveProp, SceneContent } from '../engine/types';
import {
  CodeEditorScreen,
  TerminalScreen,
  createBoardTexture,
  createCertificateTexture,
  createLaptopScreen,
  createPaperTexture,
  createPhoneScreen,
} from './canvas-screens';
import { place, seeded } from './geometry';
import { StudioLighting } from './lighting';
import { HIT_MATERIAL, StudioMaterials } from './materials';

/**
 * A screen-like surface with two independent inputs: `power` (intro boot-up,
 * 0 → 1) and `hover` (0 → 1). `apply` decides what that means visually.
 */
export class PowerHover {
  power = 0;
  hover = 0;
  constructor(private readonly applyFn: (power: number, hover: number) => void) {}
  setPower(power: number): void {
    this.power = power;
    this.applyFn(this.power, this.hover);
  }
  setHover(hover: number): void {
    this.hover = hover;
    this.applyFn(this.power, this.hover);
  }
}

/** Unlit screen material whose brightness follows power × hover. */
function screenSurface(material: MeshBasicMaterial, base = 0.86): PowerHover {
  return new PowerHover((power, hover) => material.color.setScalar(Math.min(1, base * power * (1 + 0.16 * hover))));
}

class Prop implements InteractiveProp {
  private hover = 0;
  private target = 0;

  constructor(
    readonly id: InteractiveObjectId,
    readonly root: Group,
    readonly hitAreas: readonly Object3D[],
    private readonly animate: (hover: number, dt: number, elapsed: number) => void,
  ) {}

  setHovered(hovered: boolean): void {
    this.target = hovered ? 1 : 0;
  }

  update(dt: number, elapsed: number): void {
    this.hover += (this.target - this.hover) * (1 - Math.exp(-dt * 10));
    this.animate(this.hover, dt, elapsed);
  }
}

/** Invisible raycast box around `objects` (computed in world space; root must be at the origin). */
function hitBox(root: Group, objects: readonly Object3D[], padding = 0.02): Mesh {
  root.updateMatrixWorld(true);
  const box = new Box3();
  objects.forEach((o) => box.expandByObject(o));
  const size = box.getSize(new Vector3()).addScalar(padding);
  const hit = new Mesh(new BoxGeometry(size.x, size.y, size.z), HIT_MATERIAL);
  box.getCenter(hit.position);
  hit.layers.set(1);
  root.add(hit);
  return hit;
}

export interface StudioScreens {
  readonly code: CodeEditorScreen;
  readonly terminal: TerminalScreen;
  /** Re-draw every canvas (after web fonts have loaded). */
  redrawAll(): void;
}

export interface PropKit {
  readonly materials: StudioMaterials;
  readonly lighting: StudioLighting;
  readonly content: SceneContent;
}

export interface BuiltProps {
  readonly props: readonly InteractiveProp[];
  readonly screens: StudioScreens;
  /** Surfaces powered on during the intro, in boot order. */
  readonly bootOrder: readonly PowerHover[][];
}

export function buildProps(kit: PropKit): BuiltProps {
  const code = new CodeEditorScreen();
  const terminal = new TerminalScreen();
  const laptopScreen = createLaptopScreen(kit.content);
  const phoneScreen = createPhoneScreen();
  const board = createBoardTexture(kit.content);
  const paper = createPaperTexture(kit.content);
  const certs = kit.content.certifications.slice(0, 3).map((c) => createCertificateTexture(c.title, c.issuer));

  const monitors = buildMonitors(kit, code, terminal);
  const laptop = buildLaptop(kit, laptopScreen.texture);
  const phone = buildPhone(kit, phoneScreen);
  const boardProp = buildBoard(kit, board.texture);

  const props = [
    laptop.prop,
    monitors.prop,
    boardProp.prop,
    buildFolders(kit),
    buildTrophy(kit),
    buildBookshelf(kit, certs.map((c) => c.texture)),
    phone.prop,
    buildResume(kit, paper.texture),
  ];

  return {
    props,
    screens: {
      code,
      terminal,
      redrawAll: () => {
        code.redraw();
        terminal.redraw();
        laptopScreen.redraw();
        phoneScreen.redraw();
        board.redraw();
        paper.redraw();
        certs.forEach((c) => c.redraw());
      },
    },
    bootOrder: [[monitors.main], [monitors.side, laptop.screen], [phone.screen, boardProp.surface]],
  };
}

// ── Monitors → Skills ─────────────────────────────────────

function buildMonitors(kit: PropKit, code: CodeEditorScreen, terminal: TerminalScreen) {
  const m = kit.materials;
  const root = new Group();
  root.name = 'monitors';

  const ultrawide = new Group();
  ultrawide.position.set(0, 0, -0.25);
  const frame = place(new Mesh(new RoundedBoxGeometry(0.88, 0.38, 0.026, 2, 0.006), m.matte), 0, 1.08, 0, { cast: true });
  const codeMaterial = new MeshBasicMaterial({ map: code.texture, toneMapped: false, color: 0x000000 });
  const codePlane = place(new Mesh(new PlaneGeometry(0.85, 0.356), codeMaterial), 0, 1.08, 0.0135);
  ultrawide.add(
    frame,
    codePlane,
    place(new Mesh(new BoxGeometry(0.05, 0.27, 0.022), m.darkMetal), 0, 0.86, -0.03, { cast: true }),
    place(new Mesh(new RoundedBoxGeometry(0.26, 0.012, 0.17, 1, 0.004), m.darkMetal), 0, 0.746, -0.02, { cast: true, receive: true }),
  );

  const vertical = new Group();
  vertical.position.set(0.7, 0, -0.16);
  vertical.rotation.y = -0.55;
  const frame2 = place(new Mesh(new RoundedBoxGeometry(0.38, 0.64, 0.026, 2, 0.006), m.matte), 0, 1.16, 0, { cast: true });
  const termMaterial = new MeshBasicMaterial({ map: terminal.texture, toneMapped: false, color: 0x000000 });
  vertical.add(
    frame2,
    place(new Mesh(new PlaneGeometry(0.355, 0.615), termMaterial), 0, 1.16, 0.0135),
    place(new Mesh(new BoxGeometry(0.04, 0.1, 0.02), m.darkMetal), 0, 0.795, -0.025, { cast: true }),
    place(new Mesh(new RoundedBoxGeometry(0.2, 0.012, 0.15, 1, 0.004), m.darkMetal), 0, 0.746, -0.02, { cast: true, receive: true }),
  );

  root.add(ultrawide, vertical);
  const hits = [hitBox(root, [frame]), hitBox(root, [frame2])];
  const main = screenSurface(codeMaterial);
  const side = screenSurface(termMaterial);

  const prop = new Prop('monitors', root, hits, (h) => {
    main.setHover(h);
    side.setHover(h);
    kit.lighting.setScreenHover(h);
  });
  return { prop, main, side };
}

// ── Laptop → About ────────────────────────────────────────

function buildLaptop(kit: PropKit, texture: MeshBasicMaterial['map']) {
  const m = kit.materials;
  const root = new Group();
  const laptop = place(new Group(), -0.6, 0.74, 0.0, { ry: 0.55 });
  const base = place(new Mesh(new RoundedBoxGeometry(0.34, 0.016, 0.235, 2, 0.005), m.aluminium), 0, 0.008, 0, { cast: true, receive: true });
  const deck = place(new Mesh(new PlaneGeometry(0.3, 0.1), m.plastic), 0, 0.0165, -0.01, { rx: -Math.PI / 2 });
  const hinge = place(new Group(), 0, 0.016, -0.115, { rx: -0.3 });
  const screenMaterial = new MeshBasicMaterial({ map: texture, toneMapped: false, color: 0x000000 });
  hinge.add(
    place(new Mesh(new RoundedBoxGeometry(0.34, 0.225, 0.008, 2, 0.003), m.aluminium), 0, 0.1125, 0, { cast: true }),
    place(new Mesh(new PlaneGeometry(0.315, 0.197), screenMaterial), 0, 0.1125, 0.0045),
  );
  laptop.add(base, deck, hinge);
  root.add(laptop);

  const screen = screenSurface(screenMaterial);
  const prop = new Prop('laptop', root, [hitBox(root, [laptop])], (h) => {
    screen.setHover(h);
    hinge.rotation.x = -0.3 - 0.1 * h; // lid opens a touch further
  });
  return { prop, screen };
}

// ── Task board → Experience ───────────────────────────────

function buildBoard(kit: PropKit, texture: MeshBasicMaterial['map']) {
  const m = kit.materials;
  const root = new Group();
  const board = place(new Group(), 0.82, 1.74, -0.6);
  const glassGeometry = new BoxGeometry(0.74, 0.47, 0.01);
  const glass = place(
    new Mesh(glassGeometry, new MeshPhysicalMaterial({ color: 0x9fb6ff, transparent: true, opacity: 0.07, roughness: 0.1, metalness: 0 })),
    0, 0, 0.03,
  );
  const edgeMaterial = new LineBasicMaterial({ color: 0x3fd8f2, transparent: true, opacity: 0 });
  const edges = place(new LineSegments(new EdgesGeometry(glassGeometry), edgeMaterial), 0, 0, 0.03);
  const contentMaterial = new MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, opacity: 0 });
  const content = place(new Mesh(new PlaneGeometry(0.7, 0.447), contentMaterial), 0, 0, 0.036);
  board.add(glass, edges, content);
  for (const [x, y] of [[-0.34, 0.2], [0.34, 0.2], [-0.34, -0.2], [0.34, -0.2]]) {
    board.add(place(new Mesh(new CylinderGeometry(0.008, 0.008, 0.03, 12), m.aluminium), x, y, 0.015, { rx: Math.PI / 2 }));
  }
  root.add(board);

  const surface = new PowerHover((power, hover) => {
    contentMaterial.opacity = (0.72 + 0.28 * hover) * power;
    edgeMaterial.opacity = (0.22 + 0.5 * hover) * power;
  });
  const prop = new Prop('board', root, [hitBox(root, [glass])], (h) => surface.setHover(h));
  return { prop, surface };
}

// ── Project folders → Projects ────────────────────────────

function buildFolders(kit: PropKit): InteractiveProp {
  const m = kit.materials;
  const root = new Group();
  const organiser = place(new Group(), 0.68, 0.74, 0.2, { ry: -0.25 });
  organiser.add(
    place(new Mesh(new BoxGeometry(0.15, 0.01, 0.25), m.matte), 0, 0.005, 0, { cast: true, receive: true }),
    place(new Mesh(new BoxGeometry(0.006, 0.1, 0.25), m.matte), -0.072, 0.05, 0, { cast: true }),
    place(new Mesh(new BoxGeometry(0.006, 0.1, 0.25), m.matte), 0.072, 0.05, 0, { cast: true }),
    place(new Mesh(new BoxGeometry(0.15, 0.1, 0.006), m.matte), 0, 0.05, -0.122, { cast: true }),
  );

  const colours = [0x3d7bff, 0x3fd8f2, 0x8a6cff];
  const pivots: Group[] = [];
  const folderMaterials: MeshStandardMaterial[] = [];
  colours.forEach((hex, i) => {
    const colour = new Color(hex);
    const material = new MeshStandardMaterial({
      color: colour,
      roughness: 0.38,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92,
      emissive: colour,
      emissiveIntensity: 0.12,
    });
    folderMaterials.push(material);
    const pivot = place(new Group(), -0.04 + i * 0.04, 0.012, 0);
    pivot.add(
      place(new Mesh(new RoundedBoxGeometry(0.008, 0.21, 0.24, 1, 0.003), material), 0, 0.105, 0, { cast: true }),
      place(new Mesh(new BoxGeometry(0.008, 0.03, 0.07), material), 0, 0.22, -0.06 + i * 0.05, { cast: true }),
      place(new Mesh(new BoxGeometry(0.004, 0.19, 0.22), new MeshStandardMaterial({ color: 0xdfe5ef, roughness: 0.9 })), 0.006, 0.115, 0.005),
    );
    pivots.push(pivot);
    organiser.add(pivot);
  });
  root.add(organiser);
  const hit = hitBox(root, [organiser]);

  const rest = [-0.12, 0, 0.12];
  const fan = [-0.2, 0.02, 0.24];
  return new Prop('folders', root, [hit], (h) => {
    pivots.forEach((p, i) => {
      p.rotation.z = rest[i] + fan[i] * h;
      p.position.y = 0.012 + 0.025 * h * (i === 1 ? 1.4 : 1);
    });
    folderMaterials.forEach((mat) => (mat.emissiveIntensity = 0.12 + 0.4 * h));
  });
}

// ── Trophy → Achievements ─────────────────────────────────

function buildTrophy(kit: PropKit): InteractiveProp {
  const m = kit.materials;
  const root = new Group();
  const trophy = place(new Group(), -0.58, 1.711, -0.5);
  trophy.add(place(new Mesh(new RoundedBoxGeometry(0.085, 0.035, 0.085, 2, 0.004), m.matte), 0, 0.0175, 0, { cast: true, receive: true }));
  const cup = place(new Group(), 0, 0.035, 0);
  const profile = [
    [0, 0], [0.03, 0], [0.03, 0.008], [0.012, 0.016], [0.008, 0.045], [0.012, 0.055],
    [0.036, 0.066], [0.046, 0.095], [0.048, 0.125], [0.044, 0.127], [0.04, 0.1], [0, 0.075],
  ].map(([x, y]) => new Vector2(x, y));
  const goldMaterial = m.gold.clone();
  cup.add(new Mesh(new LatheGeometry(profile, 40), goldMaterial));
  cup.children[0].castShadow = true;
  trophy.add(cup);
  root.add(trophy);
  const hit = hitBox(root, [trophy], 0.04);

  return new Prop('trophy', root, [hit], (h, dt) => {
    cup.rotation.y += dt * 1.6 * h;
    cup.position.y = 0.035 + 0.012 * h;
    goldMaterial.envMapIntensity = 1 + 1.5 * h;
    goldMaterial.emissive.setRGB(0.25 * h, 0.18 * h, 0.05 * h);
  });
}

// ── Bookshelf → Education & certifications ────────────────

function buildBookshelf(kit: PropKit, certTextures: readonly MeshBasicMaterial['map'][]): InteractiveProp {
  const m = kit.materials;
  const root = new Group();
  const shelfGeometry = new BoxGeometry(0.8, 0.022, 0.19);
  root.add(
    place(new Mesh(shelfGeometry, m.walnut), -0.86, 1.36, -0.52, { cast: true, receive: true }),
    place(new Mesh(shelfGeometry, m.walnut), -0.86, 1.7, -0.52, { cast: true, receive: true }),
  );

  // Books on the lower shelf (deterministic layout).
  const rand = seeded(7);
  const spineColours = [0x1c2742, 0x243552, 0x16202f, 0x2b3a5e, 0x1d3b44, 0x302a48, 0x202530, 0x2c4a7a];
  const books = new Group();
  const tilting: Group[] = [];
  let x = -1.22;
  let index = 0;
  while (x < -0.6) {
    const w = 0.024 + rand() * 0.022;
    const h = 0.19 + rand() * 0.07;
    const d = 0.13 + rand() * 0.03;
    const material = new MeshStandardMaterial({ color: spineColours[Math.floor(rand() * spineColours.length)], roughness: 0.75 });
    // Pivot on the front-bottom edge so "tilting out" rotates the book toward the viewer.
    const pivot = place(new Group(), x + w / 2, 1.371, -0.6 + d);
    pivot.add(place(new Mesh(new BoxGeometry(w, h, d), material), 0, h / 2, -d / 2, { cast: true, receive: true }));
    books.add(pivot);
    if (index === 6 || index === 9) tilting.push(pivot);
    x += w + 0.002;
    index++;
  }
  root.add(books);

  // Framed certificates leaning on the upper shelf.
  const frames = new Group();
  certTextures.forEach((texture, i) => {
    const frame = place(new Group(), -1.17 + i * 0.18, 1.711, -0.5, { rx: -0.12 });
    frame.add(
      place(new Mesh(new BoxGeometry(0.17, 0.125, 0.012), m.matte), 0, 0.0625, 0, { cast: true }),
      place(new Mesh(new PlaneGeometry(0.15, 0.106), new MeshStandardMaterial({ map: texture, roughness: 0.6 })), 0, 0.0625, 0.0065),
    );
    frames.add(frame);
  });
  root.add(frames);

  const hits = [hitBox(root, [books]), hitBox(root, [frames])];
  return new Prop('bookshelf', root, hits, (h) => {
    tilting.forEach((p, i) => (p.rotation.x = (i === 0 ? 0.22 : 0.16) * h));
    frames.children.forEach((f, i) => (f.position.y = 1.711 + 0.008 * h * (i + 1)));
  });
}

// ── Phone → Contact ───────────────────────────────────────

function buildPhone(kit: PropKit, phoneScreen: ReturnType<typeof createPhoneScreen>) {
  const m = kit.materials;
  const root = new Group();
  // Left of the monitor stand, so its hotspot never lines up with the folders.
  const stand = place(new Group(), -0.3, 0.74, -0.17, { ry: 0.3 });
  const screenMaterial = new MeshBasicMaterial({ map: phoneScreen.texture, toneMapped: false, color: 0x000000 });
  const body = place(new Group(), 0, 0.085, -0.004, { rx: -0.32 });
  body.add(
    place(new Mesh(new RoundedBoxGeometry(0.074, 0.152, 0.0085, 2, 0.004), m.darkMetal), 0, 0, 0, { cast: true }),
    place(new Mesh(new PlaneGeometry(0.068, 0.146), screenMaterial), 0, 0, 0.0045),
  );
  const ledMaterial = m.led.clone();
  stand.add(
    place(new Mesh(new RoundedBoxGeometry(0.085, 0.012, 0.075, 1, 0.004), m.matte), 0, 0.006, 0, { cast: true, receive: true }),
    place(new Mesh(new BoxGeometry(0.06, 0.1, 0.006), m.matte), 0, 0.055, -0.024, { rx: -0.32, cast: true }),
    place(new Mesh(new BoxGeometry(0.08, 0.012, 0.01), m.matte), 0, 0.018, 0.022, { cast: true }),
    place(new Mesh(new BoxGeometry(0.012, 0.003, 0.003), ledMaterial), 0, 0.006, 0.039),
    body,
  );
  root.add(stand);

  const screen = screenSurface(screenMaterial, 0.8);
  const prop = new Prop('phone', root, [hitBox(root, [stand], 0.03)], (h) => {
    screen.setHover(h);
    phoneScreen.setAwake(h > 0.5);
    body.position.y = 0.085 + 0.01 * h;
    ledMaterial.color.setScalar(0.4 + 0.6 * h);
  });
  return { prop, screen };
}

// ── Clipboard → Résumé download ───────────────────────────

function buildResume(kit: PropKit, texture: MeshBasicMaterial['map']): InteractiveProp {
  const m = kit.materials;
  const root = new Group();
  const clipboard = place(new Group(), -0.3, 0.742, 0.25, { ry: 0.32 });
  const paperMaterial = new MeshStandardMaterial({ map: texture, roughness: 0.92, emissive: new Color(0x3d7bff), emissiveIntensity: 0 });
  clipboard.add(
    place(new Mesh(new RoundedBoxGeometry(0.235, 0.008, 0.32, 1, 0.003), new MeshStandardMaterial({ color: 0x3a2a1f, roughness: 0.6 })), 0, 0.004, 0, { cast: true, receive: true }),
    place(new Mesh(new PlaneGeometry(0.21, 0.29), paperMaterial), 0, 0.0085, 0.01, { rx: -Math.PI / 2, receive: true }),
    place(new Mesh(new BoxGeometry(0.08, 0.012, 0.028), m.aluminium), 0, 0.012, -0.145, { cast: true }),
  );
  root.add(clipboard);
  const hit = hitBox(root, [clipboard], 0.03);

  return new Prop('resume', root, [hit], (h) => {
    clipboard.position.y = 0.742 + 0.018 * h;
    clipboard.rotation.x = -0.07 * h;
    paperMaterial.emissiveIntensity = 0.08 * h;
  });
}
