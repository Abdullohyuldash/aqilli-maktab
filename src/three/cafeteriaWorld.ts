import * as THREE from 'three';
import { CafeteriaPromptState, FloorNumber, SeatAnchor, SubjectId } from '../types';
import { ColliderBox, SchoolWorldHandle } from './schoolWorld';
import {
  createAwningTexture,
  createCheckerboardFloorTexture,
  createSignboardTexture,
} from './textures';

export interface CafeteriaStepCallbacks {
  onPromptChange?: (prompt: CafeteriaPromptState) => void;
  onOpenMenu?: () => void;
  onWashHands?: () => void;
}

export interface CafeteriaWorldHandle extends SchoolWorldHandle {
  exitTrigger: { x: number; z: number; radius: number };
  stepCafeteria: (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: CafeteriaStepCallbacks
  ) => void;
  handleAction: (callbacks: CafeteriaStepCallbacks) => boolean;
}

const CAFE_W = 28;
const CAFE_D = 22;
const WALL_H = 5.4;

const COUNTER_TRIGGER = { x: -2.0, z: -5.3, radius: 2.55 };
const SINK_TRIGGER = { x: 7.8, z: -5.45, radius: 2.25 };
const EXIT_TRIGGER = { x: 0, z: 9.2, radius: 2.3 };

function createCafeteriaMenuPlaqueTexture(
  title: string,
  lines: string[],
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9A3412';
  ctx.fillRect(0, 0, 768, 384);

  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(18, 18, 732, 348);

  ctx.fillStyle = '#EA580C';
  ctx.fillRect(28, 28, 712, 74);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 38px Outfit, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 384, 66, 680);

  ctx.fillStyle = '#431407';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 384, 152 + idx * 54, 670);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildCafeteriaWorld(
  maxAnisotropy = 1,
  castShadow = true
): CafeteriaWorldHandle {
  const group = new THREE.Group();
  const colliders: ColliderBox[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Warm, sunny cafeteria lighting
  const cafeHemi = new THREE.HemisphereLight(0xfffbeb, 0xfed7aa, 0.52);
  group.add(cafeHemi);

  const counterLight = new THREE.PointLight(0xffedd5, 22, 24, 1.5);
  counterLight.position.set(-1.5, 4.3, -4.5);
  group.add(counterLight);

  const diningLight = new THREE.PointLight(0xfef3c7, 18, 26, 1.5);
  diningLight.position.set(0, 4.5, 2.2);
  group.add(diningLight);

  // =========================================================================
  // 1. CHECKERED TILE FLOOR & WARM DINING RUNNER
  // =========================================================================
  const floorTex = trackTex(createCheckerboardFloorTexture(maxAnisotropy, '#FFFDF7', '#FED7AA'));
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0.04 })
  );
  const floorMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(CAFE_W, CAFE_D)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Center tile runner leading from entrance to counter
  const runnerBorder = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.6, 14.4)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfb923c,
        roughness: 0.72,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
  );
  runnerBorder.rotation.x = -Math.PI / 2;
  runnerBorder.position.set(0, 0.012, 1.4);
  runnerBorder.receiveShadow = true;
  group.add(runnerBorder);

  const runnerInner = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.1, 13.9)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff7ed,
        roughness: 0.68,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    )
  );
  runnerInner.rotation.x = -Math.PI / 2;
  runnerInner.position.set(0, 0.016, 1.4);
  runnerInner.receiveShadow = true;
  group.add(runnerInner);

  // =========================================================================
  // 2. WARM CREAM & ORANGE WALLS + SUNNY WINDOWS (LOW SOUTH PARAPET)
  // =========================================================================
  const wallCreamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.78, metalness: 0.02 })
  );
  const orangeTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.44, metalness: 0.08 })
  );
  const warmWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.56, metalness: 0.06 })
  );
  const lightWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.54, metalness: 0.04 })
  );
  const wainscotMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.66, metalness: 0.03 })
  );
  const darkMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 })
  );
  const sunnyWindowGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0xe0f2fe,
      emissiveIntensity: 0.52,
      roughness: 0.14,
      metalness: 0.08,
    })
  );

  // North wall
  const northWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAFE_W, WALL_H, 0.45)), wallCreamMat);
  northWall.position.set(0, WALL_H / 2, -CAFE_D / 2);
  northWall.receiveShadow = true;
  group.add(northWall);

  const northWainscot = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CAFE_W - 0.1, 1.32, 0.52)),
    wainscotMat
  );
  northWainscot.position.set(0, 0.66, -CAFE_D / 2);
  group.add(northWainscot);

  const northChairRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CAFE_W, 0.14, 0.56)),
    orangeTrimMat
  );
  northChairRail.position.set(0, 1.34, -CAFE_D / 2);
  group.add(northChairRail);

  // West & East walls
  [-CAFE_W / 2, CAFE_W / 2].forEach((wx) => {
    const sideWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, WALL_H, CAFE_D)), wallCreamMat);
    sideWall.position.set(wx, WALL_H / 2, 0);
    sideWall.receiveShadow = true;
    group.add(sideWall);

    const sideWainscot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.52, 1.32, CAFE_D - 0.1)),
      wainscotMat
    );
    sideWainscot.position.set(wx, 0.66, 0);
    group.add(sideWainscot);

    const sideRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.56, 0.14, CAFE_D)),
      orangeTrimMat
    );
    sideRail.position.set(wx, 1.34, 0);
    group.add(sideRail);
  });

  // Sunny windows on West & East walls
  [-5.2, 0.6, 6.0].forEach((wz) => {
    [-CAFE_W / 2 + 0.24, CAFE_W / 2 - 0.24].forEach((wx) => {
      const winFrame = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.14, 2.25, 3.1)),
        warmWoodMat
      );
      winFrame.position.set(wx, 3.15, wz);
      group.add(winFrame);

      const winPane = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.18, 1.95, 2.75)),
        sunnyWindowGlassMat
      );
      winPane.position.set(wx, 3.15, wz);
      group.add(winPane);

      // Mullion crossbar
      const mullion = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.22, 2.0, 0.08)),
        warmWoodMat
      );
      mullion.position.set(wx, 3.15, wz);
      group.add(mullion);
    });
  });

  // Healthy food menu board on West wall
  const menuBoardTex = trackTex(
    createCafeteriaMenuPlaqueTexture(
      "SOG'LOM OVQATLANISH MENYUSI",
      [
        '🍎 Yangi olma — Tezlik +20%',
        '🥛 Iliq sut — +25% XP bonusi',
        '🫖 Choy va issiq non — +15% tanga',
        '🍯 Yong‘oq va asal — Super energiya!',
      ],
      maxAnisotropy
    )
  );
  const menuPlaque = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 2.25, 4.4)),
    trackMat(new THREE.MeshStandardMaterial({ map: menuBoardTex, roughness: 0.34 }))
  );
  menuPlaque.position.set(-CAFE_W / 2 + 0.28, 3.15, -2.3);
  group.add(menuPlaque);

  // Low South parapet (keeps center doorway open & prevents camera occlusion)
  const parapetH = 1.42;
  [-8.1, 8.1].forEach((px) => {
    const parapet = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.8, parapetH, 0.45)),
      wainscotMat
    );
    parapet.position.set(px, parapetH / 2, CAFE_D / 2);
    parapet.receiveShadow = true;
    group.add(parapet);

    const cap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.9, 0.14, 0.56)),
      orangeTrimMat
    );
    cap.position.set(px, parapetH + 0.05, CAFE_D / 2);
    group.add(cap);
  });

  // =========================================================================
  // 3. SERVING COUNTER ("MAKTAB OSHXONASI"), VITRINE PROPS & BUFETCHI XOLA NPC
  // =========================================================================
  const counterGroup = new THREE.Group();
  counterGroup.position.set(-2.0, 0, -7.8);
  group.add(counterGroup);

  const cafeWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.48, metalness: 0.05 })
  );
  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.78 })
  );
  const vitrineGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      metalness: 0.14,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );

  // Counter body
  const counterBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.2, 1.14, 1.45)),
    cafeWoodMat
  );
  counterBase.position.set(0, 0.57, 0);
  counterBase.castShadow = castShadow;
  counterBase.receiveShadow = true;
  counterGroup.add(counterBase);

  const frontApron = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.9, 0.24, 0.1)),
    orangeTrimMat
  );
  frontApron.position.set(0, 0.92, 0.75);
  counterGroup.add(frontApron);

  const counterTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.48, 0.14, 1.66)),
    warmWoodMat
  );
  counterTop.position.set(0, 1.2, 0.02);
  counterTop.castShadow = castShadow;
  counterGroup.add(counterTop);

  // Support columns & striped awning canopy
  [-2.95, 2.95].forEach((px) => {
    const col = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.26, 3.65, 0.26)),
      warmWoodMat
    );
    col.position.set(px, 1.82, 0.56);
    col.castShadow = castShadow;
    counterGroup.add(col);
  });

  const awningTex = trackTex(createAwningTexture(maxAnisotropy));
  const awningMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.6, 0.24, 2.1)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.5 }))
  );
  awningMesh.position.set(0, 3.65, 0.22);
  awningMesh.rotation.x = 0.18;
  awningMesh.castShadow = castShadow;
  counterGroup.add(awningMesh);

  const cafeSignTex = trackTex(
    createSignboardTexture('MAKTAB OSHXONASI', 'SOG‘LOM TAOMLAR', '#EA580C', maxAnisotropy, 'cafeteria')
  );
  const cafeSignMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.2, 1.15, 0.22)),
    trackMat(new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.34, metalness: 0.06 }))
  );
  cafeSignMesh.position.set(0, 4.42, 0.28);
  cafeSignMesh.castShadow = castShadow;
  counterGroup.add(cafeSignMesh);

  // Transparent glass display vitrine on counter
  const vitrineBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.1, 0.74, 0.92)),
    vitrineGlassMat
  );
  vitrineBox.position.set(0.85, 1.64, 0.08);
  counterGroup.add(vitrineBox);

  [-0.7, 2.4].forEach((vx) => {
    [-0.36, 0.52].forEach((vz) => {
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.76, 0.05)), chromeMat);
      post.position.set(vx, 1.64, vz);
      counterGroup.add(post);
    });
  });

  // Apples in vitrine
  const appleRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32 }));
  const appleGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.34 }));
  const plateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 }));

  const applePlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.3, 0.04, 16)), plateMat);
  applePlate.position.set(-0.18, 1.29, 0.08);
  counterGroup.add(applePlate);

  [
    { pos: [-0.28, 1.39, 0.04], mat: appleRedMat },
    { pos: [-0.08, 1.39, 0.14], mat: appleGreenMat },
    { pos: [-0.18, 1.49, 0.07], mat: appleRedMat },
  ].forEach(({ pos, mat }) => {
    const apple = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 10)), mat);
    apple.position.set(pos[0], pos[1], pos[2]);
    counterGroup.add(apple);
  });

  // Milk cartons in vitrine
  const milkWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
  const milkBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }));
  [-0.14, 0.14, 0.42].forEach((offset) => {
    const mx = 0.68 + offset;
    const carton = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.17, 0.3, 0.17)), milkWhiteMat);
    carton.position.set(mx, 1.42, 0.08);
    counterGroup.add(carton);
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.176, 0.11, 0.176)), milkBlueMat);
    band.position.set(mx, 1.42, 0.08);
    counterGroup.add(band);
    const peak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.115, 0.09, 4)), milkBlueMat);
    peak.rotation.y = Math.PI / 4;
    peak.position.set(mx, 1.61, 0.08);
    counterGroup.add(peak);
  });

  // Honey jars in vitrine
  const honeyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.18, metalness: 0.08 })
  );
  [1.68, 2.04].forEach((hx) => {
    const jar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 12)), honeyMat);
    jar.position.set(hx, 1.4, 0.08);
    counterGroup.add(jar);
    const lid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.125, 0.05, 12)), cafeWoodMat);
    lid.position.set(hx, 1.55, 0.08);
    counterGroup.add(lid);
  });

  // Tea & Uzbek Non tray on left side of counter
  const teaTray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.05, 0.68)), warmWoodMat);
  teaTray.position.set(-1.75, 1.29, 0.08);
  counterGroup.add(teaTray);

  const teapotMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.24 }));
  const teapot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), teapotMat);
  teapot.position.set(-1.98, 1.44, 0.06);
  counterGroup.add(teapot);

  const breadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.74 }));
  const nonBread = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 14)), breadMat);
  nonBread.position.set(-1.46, 1.35, 0.12);
  counterGroup.add(nonBread);

  // Friendly Chef / Bufetchi Xola NPC behind counter
  const chefNpc = new THREE.Group();
  chefNpc.position.set(-0.2, 0.0, -1.25);
  counterGroup.add(chefNpc);

  const chefSkinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfcd2a2, roughness: 0.55 }));
  const chefCoatMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52 }));
  const chefHairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.72 }));

  [-0.18, 0.18].forEach((lx) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.85, 0.28)), darkMetalMat);
    leg.position.set(lx, 0.425, 0);
    chefNpc.add(leg);
  });

  const chefTorso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.96, 0.46)), chefCoatMat);
  chefTorso.position.y = 1.36;
  chefNpc.add(chefTorso);

  const chefApron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.8, 0.06)), orangeTrimMat);
  chefApron.position.set(0, 1.3, 0.25);
  chefNpc.add(chefApron);

  const chefHeadGroup = new THREE.Group();
  chefHeadGroup.position.set(0, 2.18, 0);
  chefNpc.add(chefHeadGroup);

  const chefHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.62, 0.62)), chefSkinMat);
  chefHeadGroup.add(chefHead);

  const chefHair = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.26, 0.66)), chefHairMat);
  chefHair.position.set(0, 0.22, -0.05);
  chefHeadGroup.add(chefHair);

  const chefHatBrim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 14)),
    chefCoatMat
  );
  chefHatBrim.position.y = 0.38;
  chefHeadGroup.add(chefHatBrim);

  const chefHatPuff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.38, 12, 10)), chefCoatMat);
  chefHatPuff.position.y = 0.54;
  chefHeadGroup.add(chefHatPuff);

  const chefLeftArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.72, 0.26)), chefCoatMat);
  chefLeftArm.position.set(-0.56, 1.42, 0);
  chefNpc.add(chefLeftArm);

  const chefWaveArm = new THREE.Group();
  chefWaveArm.position.set(0.56, 1.76, 0);
  const chefRightArmMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.26, 0.74, 0.26)),
    chefCoatMat
  );
  chefRightArmMesh.position.y = -0.32;
  chefWaveArm.add(chefRightArmMesh);
  chefNpc.add(chefWaveArm);

  // Counter trigger pad
  const counterRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      emissive: 0xea580c,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })
  );
  const counterRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.55, 0.1, 12, 38)), counterRingMat);
  counterRing.rotation.x = Math.PI / 2;
  counterRing.position.set(COUNTER_TRIGGER.x, 0.08, COUNTER_TRIGGER.z);
  group.add(counterRing);

  const counterDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    })
  );
  const counterDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.48, 34)), counterDiscMat);
  counterDisc.rotation.x = -Math.PI / 2;
  counterDisc.position.set(COUNTER_TRIGGER.x, 0.03, COUNTER_TRIGGER.z);
  group.add(counterDisc);

  colliders.push({
    minX: -5.45,
    maxX: 1.45,
    minZ: -9.8,
    maxZ: -6.8,
  });

  // =========================================================================
  // 4. HANDWASHING SINK ("QO'L YUVISH CHASHMASI") NEAR COUNTER & ENTRANCE
  // =========================================================================
  const sinkGroup = new THREE.Group();
  sinkGroup.position.set(7.8, 0, -9.2);
  group.add(sinkGroup);

  const sinkCeramicMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.08 })
  );
  const sinkTileMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.32, metalness: 0.08 })
  );
  const sinkWaterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      transparent: true,
      opacity: 0.82,
    })
  );
  const soapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 }));
  const towelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.78 }));

  const sinkCabinet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.1, 0.88, 0.96)),
    sinkTileMat
  );
  sinkCabinet.position.set(0, 0.44, 0);
  sinkCabinet.castShadow = castShadow;
  sinkCabinet.receiveShadow = true;
  sinkGroup.add(sinkCabinet);

  const sinkBacksplash = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.16, 0.75, 0.14)),
    sinkTileMat
  );
  sinkBacksplash.position.set(0, 1.26, -0.42);
  sinkGroup.add(sinkBacksplash);

  const sinkRim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.22, 0.15, 1.04)),
    sinkCeramicMat
  );
  sinkRim.position.set(0, 0.94, 0.02);
  sinkRim.castShadow = castShadow;
  sinkGroup.add(sinkRim);

  // Two side-by-side ceramic basins
  [-0.52, 0.52].forEach((bx) => {
    const waterPool = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 0.04, 0.54)),
      sinkWaterMat
    );
    waterPool.position.set(bx, 1.01, 0.06);
    sinkGroup.add(waterPool);

    const stem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.34, 10)),
      chromeMat
    );
    stem.position.set(bx, 1.16, -0.26);
    sinkGroup.add(stem);

    const spout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.24)), chromeMat);
    spout.position.set(bx, 1.32, -0.15);
    sinkGroup.add(spout);
  });

  const soapBottle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.075, 0.08, 0.2, 10)),
    soapMat
  );
  soapBottle.position.set(0, 1.12, -0.22);
  sinkGroup.add(soapBottle);

  const towelMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.4, 0.07)), towelMat);
  towelMesh.position.set(-0.92, 0.65, 0.5);
  sinkGroup.add(towelMesh);

  const sinkSignTex = trackTex(
    createSignboardTexture("QO'L YUVISH", 'TOZALIK GAROVI', '#0284C7', maxAnisotropy)
  );
  const sinkSign = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.6, 0.85, 0.14)),
    trackMat(new THREE.MeshStandardMaterial({ map: sinkSignTex, roughness: 0.34 }))
  );
  sinkSign.position.set(0, 2.35, -0.58);
  sinkGroup.add(sinkSign);

  const sinkRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })
  );
  const sinkRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.25, 0.09, 10, 32)), sinkRingMat);
  sinkRing.rotation.x = Math.PI / 2;
  sinkRing.position.set(SINK_TRIGGER.x, 0.08, SINK_TRIGGER.z);
  group.add(sinkRing);

  const sinkDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    })
  );
  const sinkDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.18, 28)), sinkDiscMat);
  sinkDisc.rotation.x = -Math.PI / 2;
  sinkDisc.position.set(SINK_TRIGGER.x, 0.03, SINK_TRIGGER.z);
  group.add(sinkDisc);

  colliders.push({
    minX: 6.55,
    maxX: 9.05,
    minZ: -10.2,
    maxZ: -8.5,
  });

  // =========================================================================
  // 5. FOUR DINING TABLES WITH BENCHES & TABLEWARE PROPS (WITH COLLIDERS)
  // =========================================================================
  const diningPositions: [number, number][] = [
    [-6.9, -0.2],
    [6.9, -0.2],
    [-6.9, 4.6],
    [6.9, 4.6],
  ];

  const cupMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 }));
  const bowlMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34 }));
  const seats: SeatAnchor[] = [];

  diningPositions.forEach(([tx, tz], idx) => {
    const tableGroup = new THREE.Group();
    tableGroup.position.set(tx, 0, tz);
    group.add(tableGroup);

    // Table top
    const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.14, 1.45)), lightWoodMat);
    top.position.y = 0.86;
    top.castShadow = castShadow;
    top.receiveShadow = true;
    tableGroup.add(top);

    // 4 table legs
    [
      [-1.35, -0.54],
      [1.35, -0.54],
      [-1.35, 0.54],
      [1.35, 0.54],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.84, 0.14)), darkMetalMat);
      leg.position.set(lx, 0.42, lz);
      leg.castShadow = castShadow;
      tableGroup.add(leg);
    });

    // 2 Benches (North & South side of table) with real SeatAnchors facing table center
    [-1.12, 1.12].forEach((bz) => {
      const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.1, 0.52)), warmWoodMat);
      seat.position.set(0, 0.48, bz);
      seat.castShadow = castShadow;
      seat.receiveShadow = true;
      tableGroup.add(seat);

      [-1.1, 1.1].forEach((blx) => {
        const bLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.46, 0.42)), darkMetalMat);
        bLeg.position.set(blx, 0.23, bz);
        tableGroup.add(bLeg);
      });

      const isNorth = bz < 0;
      seats.push({
        id: `cafeteria_table_${idx + 1}_${isNorth ? 'north' : 'south'}`,
        kind: 'cafeteria',
        label: 'Oshxona stoli',
        x: tx,
        z: tz + bz,
        seatTopY: 0.53,
        facingYaw: isNorth ? 0 : Math.PI,
        standX: tx,
        standZ: tz + (isNorth ? -2.05 : 2.05),
        radius: 2.15,
      });
    });

    // Cute tabletop tableware (fruit bowl & cups)
    const centerBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.16, 0.1, 14)), bowlMat);
    centerBowl.position.set(0, 0.98, 0);
    tableGroup.add(centerBowl);

    const tableApple = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.085, 8, 8)),
      idx % 2 === 0 ? appleRedMat : appleGreenMat
    );
    tableApple.position.set(0.04, 1.05, 0.02);
    tableGroup.add(tableApple);

    [-0.95, 0.95].forEach((cx) => {
      const tray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.03, 0.38)), plateMat);
      tray.position.set(cx, 0.945, 0);
      tableGroup.add(tray);
      const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 10)), cupMat);
      cup.position.set(cx + 0.14, 1.02, -0.06);
      tableGroup.add(cup);
    });

    colliders.push({
      minX: tx - 1.75,
      maxX: tx + 1.75,
      minZ: tz - 1.5,
      maxZ: tz + 1.5,
    });
  });

  // =========================================================================
  // 6. SOUTH EXIT DOOR ("HOVLIGA CHIQISH")
  // =========================================================================
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.8 })
  );
  const doorGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
  );

  const exitFrameGroup = new THREE.Group();
  exitFrameGroup.position.set(0, 0, CAFE_D / 2);
  group.add(exitFrameGroup);

  [-2.05, 2.05].forEach((px) => {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 3.6, 0.48)), warmWoodMat);
    post.position.set(px, 1.8, 0);
    post.castShadow = castShadow;
    exitFrameGroup.add(post);
  });

  const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.36, 0.36, 0.5)), warmWoodMat);
  lintel.position.set(0, 3.65, 0);
  exitFrameGroup.add(lintel);

  const exitSignTex = trackTex(
    createSignboardTexture('HOVLIGA CHIQISH', '', '#2563EB', maxAnisotropy, 'exit')
  );
  const exitSign = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 0.88, 0.16)),
    trackMat(new THREE.MeshStandardMaterial({ map: exitSignTex, roughness: 0.34 }))
  );
  exitSign.position.set(0, 4.35, -0.18);
  exitFrameGroup.add(exitSign);

  const buildExitDoorLeaf = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 1.85, 0, 0);
    const lx = -side * 0.9;
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.76, 3.35, 0.1)), steelMat);
    frame.position.set(lx, 1.675, 0);
    pivot.add(frame);
    const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 2.55, 0.13)), doorGlassMat);
    glass.position.set(lx, 1.82, 0);
    pivot.add(glass);
    exitFrameGroup.add(pivot);
    return pivot;
  };
  const exitLeftPivot = buildExitDoorLeaf(-1);
  const exitRightPivot = buildExitDoorLeaf(1);

  const exitRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.65, 0.1, 12, 42)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        emissive: 0x2563eb,
        emissiveIntensity: 0.55,
        roughness: 0.25,
      })
    )
  );
  exitRing.rotation.x = Math.PI / 2;
  exitRing.position.set(EXIT_TRIGGER.x, 0.08, EXIT_TRIGGER.z);
  group.add(exitRing);

  const exitDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.58, 36)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      })
    )
  );
  exitDisc.rotation.x = -Math.PI / 2;
  exitDisc.position.set(EXIT_TRIGGER.x, 0.03, EXIT_TRIGGER.z);
  group.add(exitDisc);

  // =========================================================================
  // 7. STATE & PER-FRAME UPDATE
  // =========================================================================
  let doorOpenAmount = 0;
  let activePromptKind: CafeteriaPromptState['kind'] = null;
  let lastPromptSig = '';

  const emitPrompt = (callbacks: CafeteriaStepCallbacks, next: CafeteriaPromptState) => {
    const sig = next.kind ?? 'none';
    if (sig !== lastPromptSig) {
      lastPromptSig = sig;
      callbacks.onPromptChange?.(next);
    }
  };

  const stepCafeteria = (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: CafeteriaStepCallbacks
  ) => {
    // Animate Bufetchi Xola NPC gently waving & looking
    chefHeadGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.2;
    chefWaveArm.rotation.z = 0.24 + Math.sin(elapsed * 2.5) * 0.18;

    // Exit door swing
    const exitDist = Math.hypot(playerPos.x - EXIT_TRIGGER.x, playerPos.z - EXIT_TRIGGER.z);
    const targetOpen =
      exitDist < 4.2 ? THREE.MathUtils.clamp((4.2 - exitDist) / 2.2, 0, 0.85) : 0;
    doorOpenAmount = THREE.MathUtils.lerp(doorOpenAmount, targetOpen, Math.min(1, dt * 6.5));
    const swing = doorOpenAmount * (Math.PI * 0.45);
    exitLeftPivot.rotation.y = -swing;
    exitRightPivot.rotation.y = swing;
    exitRing.rotation.z = elapsed * 0.7;

    // Proximity checks for Serving Counter and Handwashing Sink
    const distCounter = Math.hypot(
      playerPos.x - COUNTER_TRIGGER.x,
      playerPos.z - COUNTER_TRIGGER.z
    );
    const nearCounter = distCounter <= COUNTER_TRIGGER.radius;
    counterRing.rotation.z = elapsed * 0.65;
    counterRingMat.emissiveIntensity = nearCounter
      ? 0.9 + Math.sin(elapsed * 4.5) * 0.25
      : 0.35;
    counterDiscMat.opacity = nearCounter ? 0.24 + Math.sin(elapsed * 4.5) * 0.06 : 0.11;

    const distSink = Math.hypot(playerPos.x - SINK_TRIGGER.x, playerPos.z - SINK_TRIGGER.z);
    const nearSink = distSink <= SINK_TRIGGER.radius;
    sinkRing.rotation.z = -elapsed * 0.7;
    sinkRingMat.emissiveIntensity = nearSink ? 0.9 + Math.sin(elapsed * 4.5) * 0.25 : 0.35;
    sinkDiscMat.opacity = nearSink ? 0.24 + Math.sin(elapsed * 4.5) * 0.06 : 0.11;

    if (nearCounter) {
      activePromptKind = 'counter';
      emitPrompt(callbacks, { kind: 'counter' });
    } else if (nearSink) {
      activePromptKind = 'sink';
      emitPrompt(callbacks, { kind: 'sink' });
    } else {
      activePromptKind = null;
      emitPrompt(callbacks, { kind: null });
    }
  };

  const handleAction = (callbacks: CafeteriaStepCallbacks): boolean => {
    if (activePromptKind === 'counter') {
      callbacks.onOpenMenu?.();
      return true;
    }
    if (activePromptKind === 'sink') {
      callbacks.onWashHands?.();
      return true;
    }
    return false;
  };

  const updateWorld = (
    _dt: number,
    _elapsed: number,
    _activeSubject: SubjectId,
    _playerPos: THREE.Vector3
  ) => {
    // Handled via stepCafeteria
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    floor: 1 as FloorNumber,
    group,
    bounds: { minX: -12.6, maxX: 12.6, minZ: -9.5, maxZ: 9.8 },
    colliders,
    trashBins: [],
    posters: [],
    seats,
    exitTrigger: EXIT_TRIGGER,
    getActiveTrash: () => null,
    spawnRandomTrash: () => ({
      id: 'none',
      kind: 'paper',
      label: '',
      x: 0,
      z: 0,
      lifetimeRemaining: 0,
      totalLifetime: 0,
    }),
    clearActiveTrash: () => {},
    stepCafeteria,
    handleAction,
    updateWorld,
    dispose,
  };
}
