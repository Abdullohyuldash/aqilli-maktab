import * as THREE from 'three';
import { FloorNumber, LeaderboardRow, SubjectId, TrashKind, WorldZone } from '../types';
import { ELEVATOR_TRIGGER, FLOOR_META, getZonesForFloor, SUBJECT_META } from '../data/curriculum';
import { getSubjectOrderForGrade } from '../utils/storage';
import {
  createAwningTexture,
  createCheckerboardFloorTexture,
  createElevatorLedTexture,
  createHallMedallionTexture,
  createLeaderboardBoardTexture,
  createScheduleBoardTexture,
  createSignboardTexture,
  createWallPosterTexture,
  drawLeaderboardBoardCanvas,
} from './textures';
import { SCHOOL_WALL_POSTERS } from '../data/wallPosters';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface TrashBinHandle {
  id: string;
  x: number;
  z: number;
}

export interface ActiveFloorTrash {
  id: string;
  kind: TrashKind;
  label: string;
  x: number;
  z: number;
  lifetimeRemaining: number;
  totalLifetime: number;
}

export interface ActiveFloorBook {
  id: string;
  title: string;
  x: number;
  z: number;
  collected: boolean;
}

export interface SchoolWallPosterHandle {
  subject: SubjectId;
  triggerX: number;
  triggerZ: number;
  lookAtX: number;
  lookAtY: number;
  lookAtZ: number;
  camX: number;
  camY: number;
  camZ: number;
}

export interface SchoolWorldHandle {
  floor: FloorNumber;
  group: THREE.Group;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  colliders: ColliderBox[];
  trashBins: TrashBinHandle[];
  posters: SchoolWallPosterHandle[];
  handwashingSink?: { triggerX: number; triggerZ: number; triggerRadius: number };
  getActiveTrash: () => ActiveFloorTrash | null;
  spawnRandomTrash: (playerPos?: { x: number; z: number }) => ActiveFloorTrash;
  clearActiveTrash: () => void;
  startBookHunt?: (playerPos?: { x: number; z: number }) => ActiveFloorBook[];
  getActiveBooks?: () => ActiveFloorBook[];
  collectBook?: (bookId: string) => boolean;
  clearBookHunt?: () => void;
  updateLeaderboardBoard?: (entries: LeaderboardRow[]) => void;
  updateWorld: (
    dt: number,
    elapsed: number,
    activeSubject: SubjectId,
    playerPos: THREE.Vector3,
    npcDoorRequests?: Partial<Record<SubjectId, number>>,
    isHoldingTrash?: boolean
  ) => void;
  dispose: () => void;
}

const _activeColor = new THREE.Color();
const _elevatorDefaultColor = new THREE.Color();

interface ClassroomVisualMeta {
  subtitle: string;
  formula: string;
  boardLabel: string;
  boardOffsetX: number;
}

const CLASSROOM_VISUALS: Record<SubjectId, ClassroomVisualMeta> = {
  alifbe: {
    subtitle: '1-SINF • HARFLAR, OVOZ VA SO‘ZLAR',
    formula: 'A · O · I · U',
    boardLabel: 'ALIFBE',
    boardOffsetX: -3.4,
  },
  ona_tili: {
    subtitle: '2–11-SINF • IMLO, SO‘Z VA GAP TUZISH',
    formula: 'Gap · Imlo · Ma’no',
    boardLabel: 'ONA TILI',
    boardOffsetX: -3.4,
  },
  oqish: {
    subtitle: '2–4-SINF • MAQOL, ERTAK VA SHE’RIYAT',
    formula: 'Kitob — bilim bulog‘i',
    boardLabel: 'O‘QISH SAVODXONLIGI',
    boardOffsetX: -3.3,
  },
  math: {
    subtitle: '1–11-SINF • HISOBLASH VA MANTIQLAR',
    formula: 'a² + b² = c²',
    boardLabel: 'MATEMATIKA',
    boardOffsetX: 3.4,
  },
  english: {
    subtitle: '1–11-SINF • LUG‘AT VA GRAMMATIKA',
    formula: 'Hello, World!',
    boardLabel: 'ENGLISH CLASS',
    boardOffsetX: -3.4,
  },
  rus_tili: {
    subtitle: '2–11-SINF • ПРИВЕТ! РУССКИЙ ЯЗЫК',
    formula: 'Привет · Как дела?',
    boardLabel: 'RUS TILI',
    boardOffsetX: -3.3,
  },
  pe: {
    subtitle: '1–11-SINF • HARAKAT, GIMNASTIKA VA O‘YINLAR',
    formula: 'SPORT • KUCH • CHAQQONLIK',
    boardLabel: 'SPORT ZALI',
    boardOffsetX: 3.1,
  },
  tarbiya: {
    subtitle: '1–11-SINF • ODOB, AXLOQ VA QADRIYATLAR',
    formula: 'Hurmat · Halollik',
    boardLabel: 'TARBIYA',
    boardOffsetX: 3.3,
  },
  art: {
    subtitle: '1–7-SINF • CHIZISH, RANGLAR VA IJOD',
    formula: 'Qizil · Sariq · Ko‘k',
    boardLabel: 'TASVIRIY SAN’AT',
    boardOffsetX: 3.3,
  },
  tarix: {
    subtitle: '5–11-SINF • VATAN VA JAHON TARIXI',
    formula: 'Buyuk Ipak Yo‘li',
    boardLabel: 'TARIX',
    boardOffsetX: -3.3,
  },
  cs: {
    subtitle: '1–11-SINF • ALGORITM VA KODLASH',
    formula: '0101 -> CODE',
    boardLabel: 'INFORMATIKA',
    boardOffsetX: -3.3,
  },
  science: {
    subtitle: '1–6-SINF • TABIAT, EKOLOGIYA VA OLAM',
    formula: 'Suv · Havo · Quyosh',
    boardLabel: 'TABIIY FANLAR',
    boardOffsetX: 3.3,
  },
  technology: {
    subtitle: '1–9-SINF • MOHIR QO‘LLAR VA DIZAYN',
    formula: 'Chizma · Hunarmandlik',
    boardLabel: 'TEXNOLOGIYA',
    boardOffsetX: -3.3,
  },
  fizika: {
    subtitle: '6–11-SINF • MEXANIKA, OPTIKA VA ELEKTR',
    formula: 'F = m · a',
    boardLabel: 'FIZIKA',
    boardOffsetX: 3.3,
  },
  kimyo: {
    subtitle: '7–11-SINF • KIMYO VA BIOLOGIYA',
    formula: 'H₂O · DNK · Reaksiya',
    boardLabel: 'KIMYO / BIOLOGIYA',
    boardOffsetX: 3.3,
  },
};

export function buildSchoolWorld(
  floor: FloorNumber,
  maxAnisotropy: number,
  castShadow: boolean,
  grade = 5
): SchoolWorldHandle {
  const floorMeta = FLOOR_META[floor];
  const floorZones = getZonesForFloor(floor, grade);

  const group = new THREE.Group();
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

  const colliders: ColliderBox[] = [];

  // Hall interior dimensions: X from -15 to +15 (width 30), Z from -13 to +13 (depth 26)
  const HALL_W = 30;
  const HALL_D = 26;
  const WALL_H = 6.8;

  // --- FLOOR (Floor-themed Checkerboard polished tile) ---
  const floorTex = trackTex(
    createCheckerboardFloorTexture(maxAnisotropy, floorMeta.floorLightHex, floorMeta.floorDarkHex)
  );
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.05,
    })
  );
  const floorMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(HALL_W, HALL_D)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Exterior horizon apron visible over the south balcony parapet
  const exteriorColor = floor === 1 ? 0x86efac : floor === 2 ? 0xbae6fd : 0xc7d2fe;
  const exteriorMat = trackMat(
    new THREE.MeshStandardMaterial({ color: exteriorColor, roughness: 0.9, metalness: 0.0 })
  );
  const exteriorGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(140, 140)), exteriorMat);
  exteriorGround.rotation.x = -Math.PI / 2;
  exteriorGround.position.y = -0.15;
  group.add(exteriorGround);

  // Central school hall floor medallion showing current floor
  const medallionTex = trackTex(
    createHallMedallionTexture(
      maxAnisotropy,
      floorMeta.medallionBgHex,
      floorMeta.medallionRingHex,
      floorMeta.medallionSubLabel
    )
  );
  const medallionMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: medallionTex,
      transparent: true,
      roughness: 0.5,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const medallion = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(6.2, 6.2)), medallionMat);
  medallion.rotation.x = -Math.PI / 2;
  medallion.position.set(0, 0.02, 1.8);
  medallion.receiveShadow = true;
  group.add(medallion);

  // --- WALLS & FLOOR-THEMED TRIM ---
  const wallCreamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: floorMeta.wallColorNum, roughness: 0.72, metalness: 0.02 })
  );
  const wainscotMat = trackMat(
    new THREE.MeshStandardMaterial({ color: floorMeta.wainscotColorNum, roughness: 0.62, metalness: 0.04 })
  );
  const woodTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.58, metalness: 0.05 })
  );
  const accentStripMat = trackMat(
    new THREE.MeshStandardMaterial({ color: floorMeta.accentHexNum, roughness: 0.4, metalness: 0.12 })
  );
  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    })
  );

  const addWallSegment = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material = wallCreamMat
  ) => {
    const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = castShadow;
    group.add(mesh);
    return mesh;
  };

  // West, East, North walls & low panoramic South wall (keeps third-person camera unobstructed)
  addWallSegment(0.6, WALL_H, HALL_D + 0.6, -HALL_W / 2 - 0.3, WALL_H / 2, 0);
  addWallSegment(0.6, WALL_H, HALL_D + 0.6, HALL_W / 2 + 0.3, WALL_H / 2, 0);
  addWallSegment(HALL_W + 1.2, WALL_H, 0.6, 0, WALL_H / 2, -HALL_D / 2 - 0.3);
  if (floor === 1) {
    // Split low South wall on Floor 1 to open a grand double-glass entrance to Maktab Hovlisi
    const sideHalfW = HALL_W / 2 + 0.6 - 2.15; // 13.05m per side
    const sideCenterX = 2.15 + sideHalfW / 2; // 8.675m
    addWallSegment(sideHalfW, 2.2, 0.6, -sideCenterX, 1.1, HALL_D / 2 + 0.3, wainscotMat);
    addWallSegment(sideHalfW, 2.2, 0.6, sideCenterX, 1.1, HALL_D / 2 + 0.3, wainscotMat);
    addWallSegment(sideHalfW, 0.22, 0.72, -sideCenterX, 2.25, HALL_D / 2 + 0.3, woodTrimMat);
    addWallSegment(sideHalfW, 0.22, 0.72, sideCenterX, 2.25, HALL_D / 2 + 0.3, woodTrimMat);
  } else {
    addWallSegment(HALL_W + 1.2, 2.2, 0.6, 0, 1.1, HALL_D / 2 + 0.3, wainscotMat);
    addWallSegment(HALL_W + 1.2, 0.22, 0.72, 0, 2.25, HALL_D / 2 + 0.3, woodTrimMat);
  }

  // Perimeter top wood cornice
  addWallSegment(0.42, 0.32, HALL_D + 0.6, -HALL_W / 2 - 0.1, WALL_H, 0, woodTrimMat);
  addWallSegment(0.42, 0.32, HALL_D + 0.6, HALL_W / 2 + 0.1, WALL_H, 0, woodTrimMat);
  addWallSegment(HALL_W + 1.2, 0.32, 0.42, 0, WALL_H, -HALL_D / 2 - 0.1, woodTrimMat);

  // Wainscot & distinctive floor-colored accent line
  addWallSegment(0.14, 1.4, HALL_D, -HALL_W / 2 + 0.05, 0.7, 0, wainscotMat);
  addWallSegment(0.14, 1.4, HALL_D, HALL_W / 2 - 0.05, 0.7, 0, wainscotMat);
  addWallSegment(HALL_W, 1.4, 0.14, 0, 0.7, -HALL_D / 2 + 0.05, wainscotMat);

  addWallSegment(0.18, 0.2, HALL_D, -HALL_W / 2 + 0.06, 1.46, 0, accentStripMat);
  addWallSegment(0.18, 0.2, HALL_D, HALL_W / 2 - 0.06, 1.46, 0, accentStripMat);
  addWallSegment(HALL_W, 0.2, 0.18, 0, 1.46, -HALL_D / 2 + 0.06, accentStripMat);

  // =========================================================================
  // 3D COMPOSITE ELEVATOR ("LIFT • X-QAVAT") — SAME (x, z) ON ALL FLOORS
  // =========================================================================
  const elevatorGroup = new THREE.Group();
  elevatorGroup.position.set(ELEVATOR_TRIGGER.x, 0, -HALL_D / 2);
  group.add(elevatorGroup);

  const brushedSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.84 })
  );
  const darkSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.32, metalness: 0.78 })
  );
  const doorSilverMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 })
  );
  const chromeTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.12, metalness: 0.94 })
  );
  const elevatorShaftMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.15 })
  );
  const elevatorCallGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.3,
    })
  );

  // Outer brushed-steel elevator surround frame (grounded at y = 0)
  const liftLeftPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 4.1, 0.62)), brushedSteelMat);
  liftLeftPost.position.set(-1.82, 2.05, 0.22);
  liftLeftPost.castShadow = castShadow;
  elevatorGroup.add(liftLeftPost);

  const liftRightPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 4.1, 0.62)), brushedSteelMat);
  liftRightPost.position.set(1.82, 2.05, 0.22);
  liftRightPost.castShadow = castShadow;
  elevatorGroup.add(liftRightPost);

  const liftTransom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.62, 0.68)), darkSteelMat);
  liftTransom.position.set(0, 4.15, 0.24);
  liftTransom.castShadow = castShadow;
  elevatorGroup.add(liftTransom);

  // Threshold sill flush with corridor floor
  const liftSill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.08, 0.6)), darkSteelMat);
  liftSill.position.set(0, 0.04, 0.22);
  elevatorGroup.add(liftSill);

  // Recessed interior cabin preview backing
  const liftBacking = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.12, 3.8)), elevatorShaftMat);
  liftBacking.position.set(0, 1.92, 0.06);
  elevatorGroup.add(liftBacking);

  // Twin sliding metallic elevator doors
  const liftLeftDoor = new THREE.Group();
  liftLeftDoor.position.set(-0.77, 1.92, 0.18);
  const leftLeafMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 3.74, 0.14)), doorSilverMat);
  leftLeafMesh.castShadow = castShadow;
  liftLeftDoor.add(leftLeafMesh);
  const leftStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 3.6, 0.17)), chromeTrimMat);
  leftStripe.position.x = 0.66;
  liftLeftDoor.add(leftStripe);
  elevatorGroup.add(liftLeftDoor);

  const liftRightDoor = new THREE.Group();
  liftRightDoor.position.set(0.77, 1.92, 0.18);
  const rightLeafMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 3.74, 0.14)), doorSilverMat);
  rightLeafMesh.castShadow = castShadow;
  liftRightDoor.add(rightLeafMesh);
  const rightStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 3.6, 0.17)), chromeTrimMat);
  rightStripe.position.x = -0.66;
  liftRightDoor.add(rightStripe);
  elevatorGroup.add(liftRightDoor);

  // Digital floor indicator LED display on the transom
  const liftLedTex = trackTex(createElevatorLedTexture(floor, floorMeta.accentColor, maxAnisotropy));
  const liftLedMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.9, 0.44, 0.12)),
    trackMat(new THREE.MeshStandardMaterial({ map: liftLedTex, roughness: 0.25, metalness: 0.2 }))
  );
  liftLedMesh.position.set(0, 4.15, 0.56);
  elevatorGroup.add(liftLedMesh);

  // Wall call-button console to the right of the elevator door
  const callPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.92, 0.16)), darkSteelMat);
  callPanel.position.set(2.38, 1.85, 0.16);
  elevatorGroup.add(callPanel);

  [2.05, 1.68].forEach((by) => {
    const btn = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 12)),
      elevatorCallGlowMat
    );
    btn.rotation.x = Math.PI / 2;
    btn.position.set(2.38, by, 0.25);
    elevatorGroup.add(btn);
  });

  // Large bright overhead elevator signboard: "LIFT • X-QAVAT"
  const liftSignTex = trackTex(
    createSignboardTexture(
      `LIFT • ${floor}-QAVAT`,
      '',
      floorMeta.accentColor,
      maxAnisotropy,
      'lift'
    )
  );
  const liftSign = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.9, 1.18, 0.24)),
    trackMat(new THREE.MeshStandardMaterial({ map: liftSignTex, roughness: 0.3, metalness: 0.08 }))
  );
  liftSign.position.set(0, 5.18, 0.34);
  liftSign.castShadow = castShadow;
  elevatorGroup.add(liftSign);

  // Elevator floor trigger ring & glowing disc
  const elevatorRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(floorMeta.accentColor),
      emissive: new THREE.Color(floorMeta.accentColor),
      emissiveIntensity: 0.4,
      roughness: 0.24,
      metalness: 0.35,
    })
  );
  const elevatorRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.75, 0.13, 12, 42)),
    elevatorRingMat
  );
  elevatorRing.rotation.x = Math.PI / 2;
  elevatorRing.position.set(ELEVATOR_TRIGGER.triggerX, 0.09, ELEVATOR_TRIGGER.triggerZ);
  group.add(elevatorRing);

  const elevatorDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(floorMeta.accentColor),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  const elevatorDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.68, 36)), elevatorDiscMat);
  elevatorDisc.rotation.x = -Math.PI / 2;
  elevatorDisc.position.set(ELEVATOR_TRIGGER.triggerX, 0.03, ELEVATOR_TRIGGER.triggerZ);
  group.add(elevatorDisc);

  // Subtle collider for elevator side posts so player doesn't clip into metal frame
  colliders.push({ minX: -2.25, maxX: 2.25, minZ: -13.0, maxZ: -12.35 });

  // =========================================================================
  // SHARED HALL FEATURES (ALL FLOORS): DARS JADVALI + REYTING + MAKTAB DO'KONI
  // =========================================================================
  let scheduleRing: THREE.Mesh | null = null;
  let scheduleDisc: THREE.Mesh | null = null;
  let leaderboardRing: THREE.Mesh | null = null;
  let leaderboardDisc: THREE.Mesh | null = null;
  let leaderboardBoardTex: THREE.CanvasTexture | null = null;
  let shopRing: THREE.Mesh | null = null;
  let shopDisplayProp: THREE.Mesh | null = null;
  let npcWaveArm: THREE.Group | null = null;

  const scheduleZone = floorZones.find((z) => z.id === 'schedule');
  if (scheduleZone) {
    const scheduleGroup = new THREE.Group();
    scheduleGroup.position.set(scheduleZone.x, 0, -HALL_D / 2);
    group.add(scheduleGroup);

    const scheduleTealMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.34, metalness: 0.18 })
    );
    const scheduleBrassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.85 })
    );
    const scheduleDarkMetalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.62 })
    );

    [-1.55, 1.55].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 1.32, 0.28)), scheduleDarkMetalMat);
      leg.position.set(lx, 0.66, 0.16);
      leg.castShadow = castShadow;
      scheduleGroup.add(leg);

      const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.08, 0.44)), scheduleBrassMat);
      foot.position.set(lx, 0.04, 0.18);
      scheduleGroup.add(foot);
    });

    const scheduleShelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.45, 0.14, 0.42)), woodTrimMat);
    scheduleShelf.position.set(0, 1.28, 0.22);
    scheduleShelf.castShadow = castShadow;
    scheduleGroup.add(scheduleShelf);

    const scheduleFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.52, 2.38, 0.2)), woodTrimMat);
    scheduleFrame.position.set(0, 2.48, 0.12);
    scheduleFrame.castShadow = castShadow;
    scheduleGroup.add(scheduleFrame);

    const scheduleInnerTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.32, 2.18, 0.14)),
      scheduleTealMat
    );
    scheduleInnerTrim.position.set(0, 2.48, 0.18);
    scheduleGroup.add(scheduleInnerTrim);

    const scheduleRows = getSubjectOrderForGrade(grade).map((subjId, idx) => {
      const meta = SUBJECT_META[subjId];
      return {
        num: `${idx + 1}-soat`,
        label: meta.name,
        floor: `${meta.floor}-qavat`,
        color: meta.color,
        bg: meta.bgTint,
      };
    });
    const scheduleBoardTex = trackTex(createScheduleBoardTexture(maxAnisotropy, scheduleRows));
    const scheduleBoardMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.16, 2.02, 0.06)),
      trackMat(new THREE.MeshStandardMaterial({ map: scheduleBoardTex, roughness: 0.42, metalness: 0.03 }))
    );
    scheduleBoardMesh.position.set(0, 2.48, 0.24);
    scheduleGroup.add(scheduleBoardMesh);

    [
      [-1.48, 3.38],
      [1.48, 3.38],
      [-1.48, 1.58],
      [1.48, 1.58],
    ].forEach(([px, py]) => {
      const pin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10)), scheduleBrassMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(px, py, 0.28);
      scheduleGroup.add(pin);
    });

    const lampBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.1, 0.16)), scheduleBrassMat);
    lampBar.position.set(0, 3.74, 0.34);
    scheduleGroup.add(lampBar);

    const scheduleSignTex = trackTex(
      createSignboardTexture('DARS JADVALI', '', '#0D9488', maxAnisotropy, 'schedule')
    );
    const scheduleSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.85, 0.96, 0.24)),
      trackMat(new THREE.MeshStandardMaterial({ map: scheduleSignTex, roughness: 0.32, metalness: 0.06 }))
    );
    scheduleSign.position.set(0, 4.38, 0.24);
    scheduleSign.castShadow = castShadow;
    scheduleGroup.add(scheduleSign);

    scheduleRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.62, 0.11, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x10b981,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.55,
          roughness: 0.25,
          metalness: 0.3,
        })
      )
    );
    scheduleRing.rotation.x = Math.PI / 2;
    scheduleRing.position.set(scheduleZone.triggerX, 0.09, scheduleZone.triggerZ);
    group.add(scheduleRing);

    scheduleDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.56, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x14b8a6,
          transparent: true,
          opacity: 0.17,
          depthWrite: false,
        })
      )
    );
    scheduleDisc.rotation.x = -Math.PI / 2;
    scheduleDisc.position.set(scheduleZone.triggerX, 0.03, scheduleZone.triggerZ);
    group.add(scheduleDisc);

    colliders.push({
      minX: scheduleZone.x - 1.85,
      maxX: scheduleZone.x + 1.85,
      minZ: -13.0,
      maxZ: -12.15,
    });
  }

  const leaderboardZone = floorZones.find((z) => z.id === 'leaderboard');
  if (leaderboardZone) {
    const honorGroup = new THREE.Group();
    honorGroup.position.set(leaderboardZone.x, 0, -HALL_D / 2 + 0.14);
    group.add(honorGroup);

    const honorGoldMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.82 })
    );
    const honorWoodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5, metalness: 0.08 })
    );
    const honorDarkMetalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.62 })
    );

    [-1.25, 1.25].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 1.3, 0.24)), honorDarkMetalMat);
      leg.position.set(lx, 0.65, 0.12);
      leg.castShadow = castShadow;
      honorGroup.add(leg);

      const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.08, 0.4)), honorGoldMat);
      foot.position.set(lx, 0.04, 0.14);
      honorGroup.add(foot);
    });

    const honorShelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.15, 0.14, 0.36)), honorWoodMat);
    honorShelf.position.set(0, 1.28, 0.18);
    honorShelf.castShadow = castShadow;
    honorGroup.add(honorShelf);

    const honorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 2.28, 0.18)), honorWoodMat);
    honorFrame.position.set(0, 2.44, 0.08);
    honorFrame.castShadow = castShadow;
    honorGroup.add(honorFrame);

    const honorGoldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.04, 2.12, 0.14)), honorGoldMat);
    honorGoldTrim.position.set(0, 2.44, 0.14);
    honorGroup.add(honorGoldTrim);

    leaderboardBoardTex = trackTex(createLeaderboardBoardTexture([], maxAnisotropy));
    const honorBoardMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.9, 1.98, 0.06)),
      trackMat(
        new THREE.MeshStandardMaterial({ map: leaderboardBoardTex, roughness: 0.36, metalness: 0.04 })
      )
    );
    honorBoardMesh.position.set(0, 2.44, 0.2);
    honorGroup.add(honorBoardMesh);

    const honorLampBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.1, 0.16)), honorGoldMat);
    honorLampBar.position.set(0, 3.66, 0.3);
    honorGroup.add(honorLampBar);

    const honorSignTex = trackTex(
      createSignboardTexture('ENG FAOL O‘QUVCHILAR', '', '#D97706', maxAnisotropy, 'trophy')
    );
    const honorSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.45, 0.88, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: honorSignTex, roughness: 0.3, metalness: 0.1 }))
    );
    honorSign.position.set(0, 4.26, 0.2);
    honorSign.castShadow = castShadow;
    honorGroup.add(honorSign);

    leaderboardRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.48, 0.11, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xd97706,
          emissiveIntensity: 0.65,
          roughness: 0.22,
          metalness: 0.45,
        })
      )
    );
    leaderboardRing.rotation.x = Math.PI / 2;
    leaderboardRing.position.set(leaderboardZone.triggerX, 0.09, leaderboardZone.triggerZ);
    group.add(leaderboardRing);

    leaderboardDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.42, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        })
      )
    );
    leaderboardDisc.rotation.x = -Math.PI / 2;
    leaderboardDisc.position.set(leaderboardZone.triggerX, 0.03, leaderboardZone.triggerZ);
    group.add(leaderboardDisc);

    colliders.push({
      minX: leaderboardZone.x - 1.65,
      maxX: leaderboardZone.x + 1.65,
      minZ: -13.0,
      maxZ: -12.1,
    });
  }

  const shopZone = floorZones.find((z) => z.id === 'shop');
  if (shopZone) {
    const shopGroup = new THREE.Group();
    shopGroup.position.set(shopZone.x, 0, shopZone.z);
    group.add(shopGroup);

    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.78 })
    );
    const shopCounterMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45, metalness: 0.08 })
    );
    const shopTrimMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.38, metalness: 0.35 })
    );

    const counterBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 1.35, 1.7)), shopCounterMat);
    counterBase.position.set(0, 0.68, 0.6);
    counterBase.castShadow = castShadow;
    counterBase.receiveShadow = true;
    shopGroup.add(counterBase);

    const counterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.9, 0.18, 1.95)), goldMat);
    counterTop.position.set(0, 1.42, 0.6);
    counterTop.castShadow = castShadow;
    shopGroup.add(counterTop);

    [-2.7, 2.7].forEach((px) => {
      const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 4.4, 0.36)), shopTrimMat);
      pillar.position.set(px, 2.2, 1.3);
      pillar.castShadow = castShadow;
      shopGroup.add(pillar);
    });

    const awningTex = trackTex(createAwningTexture(maxAnisotropy));
    const awning = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.2, 0.28, 2.8)),
      trackMat(new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.55, metalness: 0.04 }))
    );
    awning.position.set(0, 4.3, 0.85);
    awning.rotation.x = 0.2;
    awning.castShadow = castShadow;
    shopGroup.add(awning);

    const shopSignTex = trackTex(
      createSignboardTexture("MAKTAB DO'KONI", '', '#D97706', maxAnisotropy)
    );
    const shopSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.1, 1.22, 0.24)),
      trackMat(new THREE.MeshStandardMaterial({ map: shopSignTex, roughness: 0.32, metalness: 0.08 }))
    );
    shopSign.position.set(0, 5.05, 0.9);
    shopGroup.add(shopSign);

    const shopkeeper = new THREE.Group();
    shopkeeper.position.set(0, 0.25, -0.45);
    const npcSkin = trackMat(new THREE.MeshStandardMaterial({ color: 0xfcd2a2, roughness: 0.55 }));
    const npcVest = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 }));
    const npcTorso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.96, 0.48)), npcVest);
    npcTorso.position.y = 1.4;
    shopkeeper.add(npcTorso);
    const npcHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.64, 0.64)), npcSkin);
    npcHead.position.y = 2.24;
    shopkeeper.add(npcHead);
    const npcCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.22, 0.7)), goldMat);
    npcCap.position.y = 2.62;
    shopkeeper.add(npcCap);
    npcWaveArm = new THREE.Group();
    npcWaveArm.position.set(0.58, 1.78, 0);
    const npcArmMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.78, 0.28)), npcVest);
    npcArmMesh.position.y = -0.34;
    npcWaveArm.add(npcArmMesh);
    shopkeeper.add(npcWaveArm);
    shopGroup.add(shopkeeper);

    shopDisplayProp = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.36, 0)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.35,
          roughness: 0.16,
          metalness: 0.9,
        })
      )
    );
    shopDisplayProp.position.set(-2.1, 2.05, 0.75);
    shopGroup.add(shopDisplayProp);

    shopRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.85, 0.12, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.5,
          roughness: 0.25,
          metalness: 0.4,
        })
      )
    );
    shopRing.rotation.x = Math.PI / 2;
    shopRing.position.set(shopZone.triggerX, 0.09, shopZone.triggerZ);
    group.add(shopRing);

    const shopDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.78, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      )
    );
    shopDisc.rotation.x = -Math.PI / 2;
    shopDisc.position.set(shopZone.triggerX, 0.03, shopZone.triggerZ);
    group.add(shopDisc);

    colliders.push({
      minX: shopZone.x - 3.3,
      maxX: shopZone.x + 3.3,
      minZ: -13.0,
      maxZ: -9.5,
    });
  }

  // =========================================================================
  // CLASSROOM DOORS ON CURRENT FLOOR (Active hinged + Decorative "Tez kunda")
  // =========================================================================
  const doorFloorPads: Partial<
    Record<SubjectId, { ring: THREE.Mesh; glowDisc: THREE.Mesh; color: string; zone: WorldZone }>
  > = {};

  const doorHinges: Partial<
    Record<
      SubjectId,
      {
        leftPivot: THREE.Group;
        rightPivot: THREE.Group;
        openAmount: number;
        triggerX: number;
        triggerZ: number;
      }
    >
  > = {};

  const interiorPortalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.0 })
  );
  const interiorGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x334155 }));
  const deskWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55, metalness: 0.04 })
  );
  const metalLegMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.6 })
  );
  const doorKnobMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.88 })
  );

  // =========================================================================
  // FLOOR 1 SOUTH COURTYARD ENTRANCE ("MAKTAB HOVLISI")
  // =========================================================================
  let courtyardRing: THREE.Mesh | null = null;
  let courtyardDisc: THREE.Mesh | null = null;
  let courtyardLeftPivot: THREE.Group | null = null;
  let courtyardRightPivot: THREE.Group | null = null;
  let courtyardDoorOpenAmount = 0;

  if (floor === 1) {
    const courtyardZone = floorZones.find((z) => z.id === 'courtyard');
    const cTriggerX = courtyardZone?.triggerX ?? 0;
    const cTriggerZ = courtyardZone?.triggerZ ?? 11.4;

    const entryGroup = new THREE.Group();
    entryGroup.position.set(0, 0, HALL_D / 2);
    entryGroup.rotation.y = Math.PI; // Local +Z faces North into the Floor 1 hall
    group.add(entryGroup);

    const emeraldFrameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.2 })
    );
    const doorAlumMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.24, metalness: 0.68 })
    );
    const entryGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe,
        roughness: 0.08,
        metalness: 0.08,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    const pushBarMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.85 })
    );

    // Emerald & aluminum entrance surround
    const leftEntryPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 3.85, 0.66)), emeraldFrameMat);
    leftEntryPost.position.set(-1.95, 1.92, -0.15);
    leftEntryPost.castShadow = castShadow;
    entryGroup.add(leftEntryPost);

    const rightEntryPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 3.85, 0.66)), emeraldFrameMat);
    rightEntryPost.position.set(1.95, 1.92, -0.15);
    rightEntryPost.castShadow = castShadow;
    entryGroup.add(rightEntryPost);

    const entryTransom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.35, 0.48, 0.72)), emeraldFrameMat);
    entryTransom.position.set(0, 3.82, -0.15);
    entryTransom.castShadow = castShadow;
    entryGroup.add(entryTransom);

    const entrySill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.7, 0.07, 0.76)), brushedSteelMat);
    entrySill.position.set(0, 0.035, -0.15);
    entryGroup.add(entrySill);

    // Bright sunny courtyard vista behind the double glass doors
    const vistaCanvas = document.createElement('canvas');
    vistaCanvas.width = 256;
    vistaCanvas.height = 256;
    const vCtx = vistaCanvas.getContext('2d')!;
    const skyGrad = vCtx.createLinearGradient(0, 0, 0, 155);
    skyGrad.addColorStop(0, '#38BDF8');
    skyGrad.addColorStop(1, '#BAE6FD');
    vCtx.fillStyle = skyGrad;
    vCtx.fillRect(0, 0, 256, 155);
    vCtx.fillStyle = '#FEF08A';
    vCtx.beginPath();
    vCtx.arc(200, 48, 22, 0, Math.PI * 2);
    vCtx.fill();
    vCtx.fillStyle = '#22C55E';
    vCtx.fillRect(0, 150, 256, 106);
    vCtx.fillStyle = '#94A3B8';
    vCtx.beginPath();
    vCtx.moveTo(94, 150);
    vCtx.lineTo(162, 150);
    vCtx.lineTo(202, 256);
    vCtx.lineTo(54, 256);
    vCtx.closePath();
    vCtx.fill();
    const vistaTex = new THREE.CanvasTexture(vistaCanvas);
    vistaTex.colorSpace = THREE.SRGBColorSpace;
    trackTex(vistaTex);
    const vistaMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(3.48, 3.55)),
      trackMat(new THREE.MeshBasicMaterial({ map: vistaTex }))
    );
    vistaMesh.position.set(0, 1.82, -0.5);
    entryGroup.add(vistaMesh);

    const buildGlassDoorLeaf = (side: -1 | 1) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 1.72, 0, -0.15);
      const leafOffsetX = -side * 0.85;

      const bottomKick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.66, 0.48, 0.1)), doorAlumMat);
      bottomKick.position.set(leafOffsetX, 0.27, 0);
      pivot.add(bottomKick);

      const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.66, 0.2, 0.1)), doorAlumMat);
      topRail.position.set(leafOffsetX, 3.44, 0);
      pivot.add(topRail);

      const outerStile = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 3.5, 0.1)), doorAlumMat);
      outerStile.position.set(-side * 0.09, 1.78, 0);
      pivot.add(outerStile);

      const innerStile = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 3.5, 0.1)), doorAlumMat);
      innerStile.position.set(-side * 1.61, 1.78, 0);
      pivot.add(innerStile);

      const glassPane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 2.86, 0.04)), entryGlassMat);
      glassPane.position.set(leafOffsetX, 1.93, 0);
      pivot.add(glassPane);

      const pushBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.08, 0.18)), pushBarMat);
      pushBar.position.set(leafOffsetX, 1.32, 0.04);
      pivot.add(pushBar);

      entryGroup.add(pivot);
      return pivot;
    };

    courtyardLeftPivot = buildGlassDoorLeaf(-1);
    courtyardRightPivot = buildGlassDoorLeaf(1);

    // MAKTAB HOVLISI signboard centered above the double glass doors
    const courtyardSignTex = trackTex(
      createSignboardTexture('MAKTAB HOVLISI', '', '#16A34A', maxAnisotropy, 'exit')
    );
    const courtyardSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 1.05, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: courtyardSignTex, roughness: 0.34, metalness: 0.08 }))
    );
    courtyardSign.position.set(0, 4.58, 0.02);
    entryGroup.add(courtyardSign);

    courtyardRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.75, 0.11, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x16a34a,
          emissive: 0x16a34a,
          emissiveIntensity: 0.55,
          roughness: 0.25,
          metalness: 0.35,
        })
      )
    );
    courtyardRing.rotation.x = Math.PI / 2;
    courtyardRing.position.set(cTriggerX, 0.085, cTriggerZ);
    group.add(courtyardRing);

    courtyardDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.68, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        })
      )
    );
    courtyardDisc.rotation.x = -Math.PI / 2;
    courtyardDisc.position.set(cTriggerX, 0.03, cTriggerZ);
    group.add(courtyardDisc);
  }

  // =========================================================================
  // FLOOR 1 WEST-SOUTH KUTUBXONA ENTRANCE ("KUTUBXONA")
  // =========================================================================
  let libraryRing: THREE.Mesh | null = null;
  let libraryDisc: THREE.Mesh | null = null;
  let libraryLeftPivot: THREE.Group | null = null;
  let libraryRightPivot: THREE.Group | null = null;
  let libraryDoorOpenAmount = 0;
  const libraryTriggerX = -12.0;
  const libraryTriggerZ = 6.8;

  if (floor === 1) {
    const libraryZone = floorZones.find((z) => z.id === 'library');
    const lTriggerX = libraryZone?.triggerX ?? libraryTriggerX;
    const lTriggerZ = libraryZone?.triggerZ ?? libraryTriggerZ;

    const libEntryGroup = new THREE.Group();
    libEntryGroup.position.set(-HALL_W / 2, 0, libraryZone?.z ?? 6.8);
    libEntryGroup.rotation.y = Math.PI / 2;
    group.add(libEntryGroup);

    const oakFrameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.42, metalness: 0.08 })
    );
    const oakLeafMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.44, metalness: 0.06 })
    );
    const warmInteriorMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.88 })
    );
    const warmGlowMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    const brassKnobMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.86 })
    );

    const leftPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 3.85, 0.56)), oakFrameMat);
    leftPost.position.set(-1.55, 1.92, 0.2);
    leftPost.castShadow = castShadow;
    libEntryGroup.add(leftPost);

    const rightPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 3.85, 0.56)), oakFrameMat);
    rightPost.position.set(1.55, 1.92, 0.2);
    rightPost.castShadow = castShadow;
    libEntryGroup.add(rightPost);

    const topLintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.55, 0.46, 0.62)), oakFrameMat);
    topLintel.position.set(0, 3.92, 0.22);
    topLintel.castShadow = castShadow;
    libEntryGroup.add(topLintel);

    const libBacking = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.68, 3.64)), warmInteriorMat);
    libBacking.position.set(0, 1.82, 0.04);
    libEntryGroup.add(libBacking);

    const libWarmGlow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.4, 2.2)), warmGlowMat);
    libWarmGlow.position.set(0, 1.3, 0.055);
    libEntryGroup.add(libWarmGlow);

    libraryLeftPivot = new THREE.Group();
    libraryLeftPivot.position.set(-1.3, 0, 0.18);
    libEntryGroup.add(libraryLeftPivot);

    libraryRightPivot = new THREE.Group();
    libraryRightPivot.position.set(1.3, 0, 0.18);
    libEntryGroup.add(libraryRightPivot);

    (
      [
        { pivot: libraryLeftPivot, offsetX: 0.64, handleX: 1.06 },
        { pivot: libraryRightPivot, offsetX: -0.64, handleX: -1.06 },
      ] as const
    ).forEach(({ pivot, offsetX, handleX }) => {
      const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.24, 3.56, 0.16)), oakLeafMat);
      leaf.position.set(offsetX, 1.78, 0);
      leaf.castShadow = castShadow;
      pivot.add(leaf);

      const glassPane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 1.45, 0.2)), glassMat);
      glassPane.position.set(offsetX, 2.35, 0);
      pivot.add(glassPane);

      const handle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 10)), brassKnobMat);
      handle.position.set(handleX, 1.6, 0.13);
      pivot.add(handle);
    });

    const libSignTex = trackTex(
      createSignboardTexture('KUTUBXONA', '', '#B45309', maxAnisotropy, 'library')
    );
    const libSignBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.6, 1.15, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: libSignTex, roughness: 0.35, metalness: 0.06 }))
    );
    libSignBoard.position.set(0, 4.78, 0.32);
    libSignBoard.castShadow = castShadow;
    libEntryGroup.add(libSignBoard);

    libraryRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.75, 0.12, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd97706,
          emissive: 0xd97706,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.25,
        })
      )
    );
    libraryRing.rotation.x = Math.PI / 2;
    libraryRing.position.set(lTriggerX, 0.085, lTriggerZ);
    group.add(libraryRing);

    libraryDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.68, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      )
    );
    libraryDisc.rotation.x = -Math.PI / 2;
    libraryDisc.position.set(lTriggerX, 0.03, lTriggerZ);
    group.add(libraryDisc);
  }

  // =========================================================================
  // FLOOR 1 EAST-SOUTH MAKTAB BUFETI & QO'L YUVISH CHASHMASI
  // =========================================================================
  let cafeteriaRing: THREE.Mesh | null = null;
  let cafeteriaDisc: THREE.Mesh | null = null;
  let cafeteriaWaveArm: THREE.Group | null = null;
  let sinkRing: THREE.Mesh | null = null;
  let sinkDisc: THREE.Mesh | null = null;
  let handwashingSink: { triggerX: number; triggerZ: number; triggerRadius: number } | undefined;

  if (floor === 1) {
    const cafeteriaZone = floorZones.find((z) => z.id === 'cafeteria');
    const cCenterZ = cafeteriaZone?.z ?? 6.8;
    const cTriggerX = cafeteriaZone?.triggerX ?? 11.8;
    const cTriggerZ = cafeteriaZone?.triggerZ ?? 6.8;

    const cafeGroup = new THREE.Group();
    cafeGroup.position.set(HALL_W / 2 - 1.0, 0, cCenterZ);
    cafeGroup.rotation.y = -Math.PI / 2;
    group.add(cafeGroup);

    const cafeWoodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.48, metalness: 0.06 })
    );
    const cafeOrangeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.12 })
    );
    const cafeWarmWoodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.44, metalness: 0.1 })
    );
    const cafeChromeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.78 })
    );
    const cafeGlassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        roughness: 0.12,
        metalness: 0.15,
        transparent: true,
        opacity: 0.36,
      })
    );

    // Base counter & front decorative slats
    const cafeCounterBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 1.14, 1.32)),
      cafeWoodMat
    );
    cafeCounterBase.position.set(0, 0.57, 0.25);
    cafeCounterBase.castShadow = castShadow;
    cafeCounterBase.receiveShadow = true;
    cafeGroup.add(cafeCounterBase);

    const cafeFrontApron = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.0, 0.22, 0.08)),
      cafeOrangeMat
    );
    cafeFrontApron.position.set(0, 0.94, 0.92);
    cafeGroup.add(cafeFrontApron);

    const cafeCounterTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.42, 0.14, 1.54)),
      cafeWarmWoodMat
    );
    cafeCounterTop.position.set(0, 1.2, 0.26);
    cafeCounterTop.castShadow = castShadow;
    cafeGroup.add(cafeCounterTop);

    // Side pillars & top canopy
    [-1.95, 1.95].forEach((px) => {
      const pillar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.24, 3.65, 0.24)),
        cafeWarmWoodMat
      );
      pillar.position.set(px, 1.82, 0.78);
      pillar.castShadow = castShadow;
      cafeGroup.add(pillar);
    });

    const cafeCanopy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.6, 0.24, 2.0)),
      cafeOrangeMat
    );
    cafeCanopy.position.set(0, 3.65, 0.35);
    cafeCanopy.rotation.x = 0.16;
    cafeCanopy.castShadow = castShadow;
    cafeGroup.add(cafeCanopy);

    const cafeSignTex = trackTex(
      createSignboardTexture('MAKTAB BUFETI', '', '#EA580C', maxAnisotropy)
    );
    const cafeSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 1.02, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.34, metalness: 0.06 }))
    );
    cafeSign.position.set(0, 4.35, 0.45);
    cafeSign.castShadow = castShadow;
    cafeGroup.add(cafeSign);

    // Glass display case on the counter filled with healthy food 3D props
    const vitrineFrameMat = cafeChromeMat;
    const vitrineBox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.36, 0.72, 0.86)),
      cafeGlassMat
    );
    vitrineBox.position.set(0.65, 1.63, 0.34);
    cafeGroup.add(vitrineBox);

    [-0.5, 1.8].forEach((vx) => {
      [-0.08, 0.76].forEach((vz) => {
        const post = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.05, 0.74, 0.05)),
          vitrineFrameMat
        );
        post.position.set(vx, 1.63, vz);
        cafeGroup.add(post);
      });
    });

    // 3D Healthy Apples (left side of vitrine)
    const appleRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32 }));
    const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }));
    const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 }));
    const plateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));

    const applePlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.26, 0.04, 16)), plateMat);
    applePlate.position.set(-0.08, 1.29, 0.36);
    cafeGroup.add(applePlate);

    [
      [-0.16, 1.39, 0.32],
      [-0.01, 1.39, 0.42],
      [-0.08, 1.48, 0.35],
    ].forEach(([ax, ay, az]) => {
      const apple = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 10, 10)), appleRedMat);
      apple.position.set(ax, ay, az);
      cafeGroup.add(apple);
      const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6)), stemMat);
      stem.position.set(ax, ay + 0.09, az);
      cafeGroup.add(stem);
      const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.015, 0.03)), leafMat);
      leaf.position.set(ax + 0.03, ay + 0.1, az);
      leaf.rotation.z = 0.3;
      cafeGroup.add(leaf);
    });

    // 3D Milk Cartons (center of vitrine)
    const milkWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
    const milkBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }));
    [-0.12, 0.12].forEach((offset) => {
      const mx = 0.58 + offset;
      const carton = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.28, 0.16)), milkWhiteMat);
      carton.position.set(mx, 1.41, 0.36);
      cafeGroup.add(carton);
      const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.166, 0.1, 0.166)), milkBlueMat);
      band.position.set(mx, 1.41, 0.36);
      cafeGroup.add(band);
      const top = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.08, 4)), milkBlueMat);
      top.rotation.y = Math.PI / 4;
      top.position.set(mx, 1.59, 0.36);
      cafeGroup.add(top);
    });

    // 3D Honey Jar & Bread/Teapot tray (right side of vitrine + counter)
    const honeyMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.18, metalness: 0.1 })
    );
    const honeyJar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 12)), honeyMat);
    honeyJar.position.set(1.16, 1.4, 0.34);
    cafeGroup.add(honeyJar);
    const jarLid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 12)), cafeWoodMat);
    jarLid.position.set(1.16, 1.54, 0.34);
    cafeGroup.add(jarLid);

    const teaTray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.04, 0.52)), cafeWarmWoodMat);
    teaTray.position.set(-1.15, 1.29, 0.36);
    cafeGroup.add(teaTray);
    const teapotMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 }));
    const teapot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), teapotMat);
    teapot.position.set(-1.26, 1.42, 0.34);
    cafeGroup.add(teapot);
    const breadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 }));
    const bread = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 14)), breadMat);
    bread.position.set(-0.96, 1.34, 0.4);
    cafeGroup.add(bread);

    // Friendly Buffet Lady / Chef NPC behind the counter
    const chefNpc = new THREE.Group();
    chefNpc.position.set(-0.15, 0.12, -0.56);
    const chefSkinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfcd2a2, roughness: 0.55 }));
    const chefCoatMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52 }));
    const chefApronMat = cafeOrangeMat;
    const chefHairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.72 }));

    const chefTorso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.94, 0.46)), chefCoatMat);
    chefTorso.position.y = 1.38;
    chefNpc.add(chefTorso);

    const chefApron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.78, 0.06)), chefApronMat);
    chefApron.position.set(0, 1.32, 0.25);
    chefNpc.add(chefApron);

    const chefHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.62, 0.62)), chefSkinMat);
    chefHead.position.y = 2.2;
    chefNpc.add(chefHead);

    const chefHair = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.26, 0.66)), chefHairMat);
    chefHair.position.set(0, 2.42, -0.05);
    chefNpc.add(chefHair);

    const chefHatBrim = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 14)),
      chefCoatMat
    );
    chefHatBrim.position.y = 2.58;
    chefNpc.add(chefHatBrim);

    const chefHatPuff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.38, 12, 10)), chefCoatMat);
    chefHatPuff.position.y = 2.74;
    cafeGroup.add(chefNpc);
    chefNpc.add(chefHatPuff);

    const chefLeftArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.72, 0.26)), chefCoatMat);
    chefLeftArm.position.set(-0.56, 1.42, 0);
    chefNpc.add(chefLeftArm);

    cafeteriaWaveArm = new THREE.Group();
    cafeteriaWaveArm.position.set(0.56, 1.76, 0);
    const chefRightArmMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.26, 0.74, 0.26)),
      chefCoatMat
    );
    chefRightArmMesh.position.y = -0.32;
    cafeteriaWaveArm.add(chefRightArmMesh);
    chefNpc.add(cafeteriaWaveArm);

    // Cafeteria trigger ring & glow disc
    cafeteriaRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.75, 0.12, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xea580c,
          emissive: 0xea580c,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.25,
        })
      )
    );
    cafeteriaRing.rotation.x = Math.PI / 2;
    cafeteriaRing.position.set(cTriggerX, 0.085, cTriggerZ);
    group.add(cafeteriaRing);

    cafeteriaDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.68, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      )
    );
    cafeteriaDisc.rotation.x = -Math.PI / 2;
    cafeteriaDisc.position.set(cTriggerX, 0.03, cTriggerZ);
    group.add(cafeteriaDisc);

    colliders.push({
      minX: 12.9,
      maxX: 15.0,
      minZ: cCenterZ - 2.3,
      maxZ: cCenterZ + 2.2,
    });

    // =========================================================================
    // 3D HANDWASHING SINK ("Qo'l yuvish chashmasi") BESIDE THE CAFETERIA
    // =========================================================================
    const sinkZ = 9.85;
    const sinkGroup = new THREE.Group();
    sinkGroup.position.set(HALL_W / 2 - 0.65, 0, sinkZ);
    sinkGroup.rotation.y = -Math.PI / 2;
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
        emissiveIntensity: 0.22,
        roughness: 0.12,
        transparent: true,
        opacity: 0.8,
      })
    );
    const sinkSoapMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 })
    );

    const sinkCabinet = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.18, 0.86, 0.78)),
      sinkTileMat
    );
    sinkCabinet.position.set(0, 0.43, 0);
    sinkCabinet.castShadow = castShadow;
    sinkCabinet.receiveShadow = true;
    sinkGroup.add(sinkCabinet);

    const sinkBacksplash = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.22, 0.62, 0.12)),
      sinkTileMat
    );
    sinkBacksplash.position.set(0, 1.18, -0.34);
    sinkGroup.add(sinkBacksplash);

    const sinkBasinRim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.26, 0.14, 0.86)),
      sinkCeramicMat
    );
    sinkBasinRim.position.set(0, 0.92, 0.02);
    sinkBasinRim.castShadow = castShadow;
    sinkGroup.add(sinkBasinRim);

    const sinkWaterPool = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.86, 0.04, 0.52)),
      sinkWaterMat
    );
    sinkWaterPool.position.set(0, 0.985, 0.05);
    sinkGroup.add(sinkWaterPool);

    // Chrome faucet neck & spout
    const faucetStem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.34, 10)),
      cafeChromeMat
    );
    faucetStem.position.set(0, 1.14, -0.22);
    sinkGroup.add(faucetStem);

    const faucetSpout = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.24)),
      cafeChromeMat
    );
    faucetSpout.position.set(0, 1.3, -0.12);
    sinkGroup.add(faucetSpout);

    const faucetTip = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.024, 0.08, 8)),
      cafeChromeMat
    );
    faucetTip.position.set(0, 1.25, -0.02);
    sinkGroup.add(faucetTip);

    // Soap dispenser & blue hand towel
    const soapBottle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.07, 0.18, 10)),
      sinkSoapMat
    );
    soapBottle.position.set(0.42, 1.08, -0.18);
    sinkGroup.add(soapBottle);

    const soapPump = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.03, 0.07, 0.08)),
      sinkCeramicMat
    );
    soapPump.position.set(0.42, 1.19, -0.16);
    sinkGroup.add(soapPump);

    const towelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.78 }));
    const towelMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.36, 0.06)), towelMat);
    towelMesh.position.set(-0.46, 0.64, 0.42);
    sinkGroup.add(towelMesh);

    const sinkTriggerX = 12.6;
    const sinkTriggerZ = sinkZ;
    handwashingSink = { triggerX: sinkTriggerX, triggerZ: sinkTriggerZ, triggerRadius: 2.1 };

    sinkRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.18, 0.09, 10, 32)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0ea5e9,
          emissive: 0x0284c7,
          emissiveIntensity: 0.45,
          roughness: 0.25,
        })
      )
    );
    sinkRing.rotation.x = Math.PI / 2;
    sinkRing.position.set(sinkTriggerX, 0.08, sinkTriggerZ);
    group.add(sinkRing);

    sinkDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.12, 28)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      )
    );
    sinkDisc.rotation.x = -Math.PI / 2;
    sinkDisc.position.set(sinkTriggerX, 0.03, sinkTriggerZ);
    group.add(sinkDisc);

    colliders.push({
      minX: 13.7,
      maxX: 15.0,
      minZ: sinkZ - 0.65,
      maxZ: sinkZ + 0.65,
    });
  }

  const classroomZones = floorZones.filter(
    (z) =>
      z.id !== 'elevator' &&
      z.id !== 'shop' &&
      z.id !== 'schedule' &&
      z.id !== 'leaderboard' &&
      z.id !== 'courtyard' &&
      z.id !== 'library' &&
      z.id !== 'cafeteria'
  );

  const placedBoardWorldZsWest: number[] = [];
  const placedBoardWorldZsEast: number[] = [];
  const posters: SchoolWallPosterHandle[] = [];

  classroomZones.forEach((zone) => {
    const subjId = zone.id as SubjectId;
    const visual = CLASSROOM_VISUALS[subjId] ?? {
      subtitle: 'DARS XONASI',
      formula: zone.shortTitle,
      boardLabel: zone.shortTitle.toUpperCase(),
      boardOffsetX: 3.3,
    };

    const isWest = zone.x < 0;
    const doorGroup = new THREE.Group();
    if (isWest) {
      doorGroup.position.set(-HALL_W / 2, 0, zone.z);
      doorGroup.rotation.y = Math.PI / 2;
    } else {
      doorGroup.position.set(HALL_W / 2, 0, zone.z);
      doorGroup.rotation.y = -Math.PI / 2;
    }
    group.add(doorGroup);

    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(zone.color),
        roughness: 0.38,
        metalness: 0.12,
      })
    );
    const doorLeafColor = new THREE.Color(zone.color).lerp(new THREE.Color('#ffffff'), 0.22);
    const doorLeafMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: doorLeafColor,
        roughness: 0.45,
        metalness: 0.08,
      })
    );

    // Door surround frame
    const leftPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 3.8, 0.55)), accentMat);
    leftPost.position.set(-1.55, 1.9, 0.2);
    leftPost.castShadow = castShadow;
    doorGroup.add(leftPost);

    const rightPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 3.8, 0.55)), accentMat);
    rightPost.position.set(1.55, 1.9, 0.2);
    rightPost.castShadow = castShadow;
    doorGroup.add(rightPost);

    const topLintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.55, 0.45, 0.62)), accentMat);
    topLintel.position.set(0, 3.9, 0.22);
    topLintel.castShadow = castShadow;
    doorGroup.add(topLintel);

    // Dark recessed doorway interior
    const recessBacking = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.68, 3.62)),
      interiorPortalMat
    );
    recessBacking.position.set(0, 1.81, 0.04);
    doorGroup.add(recessBacking);

    const interiorFloorHint = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.62, 1.1)),
      interiorGlowMat
    );
    interiorFloorHint.position.set(0, 0.55, 0.055);
    doorGroup.add(interiorFloorHint);

    // Hinged Double Doors
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-1.3, 0, 0.18);
    doorGroup.add(leftPivot);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(1.3, 0, 0.18);
    doorGroup.add(rightPivot);

    (
      [
        { pivot: leftPivot, offsetX: 0.64, handleX: 1.06 },
        { pivot: rightPivot, offsetX: -0.64, handleX: -1.06 },
      ] as const
    ).forEach(({ pivot, offsetX, handleX }) => {
      const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.24, 3.55, 0.16)), doorLeafMat);
      leaf.position.set(offsetX, 1.78, 0);
      leaf.castShadow = castShadow;
      pivot.add(leaf);

      const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 1.1, 0.2)), glassMat);
      pane.position.set(offsetX, 2.45, 0);
      pivot.add(pane);

      const handle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 10)), doorKnobMat);
      handle.position.set(handleX, 1.6, 0.13);
      pivot.add(handle);
    });

    doorHinges[subjId] = {
      leftPivot,
      rightPivot,
      openAmount: 0,
      triggerX: zone.triggerX,
      triggerZ: zone.triggerZ,
    };

    const signTex = trackTex(
      createSignboardTexture(zone.title.toUpperCase(), '', zone.color, maxAnisotropy)
    );
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.0, 1.25, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35, metalness: 0.05 }))
    );
    signBoard.position.set(0, 4.78, 0.32);
    signBoard.castShadow = castShadow;
    doorGroup.add(signBoard);

    // Glowing floor trigger ring & disc
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.75, 0.13, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(zone.color),
          emissive: new THREE.Color(zone.color),
          emissiveIntensity: 0.35,
          roughness: 0.25,
          metalness: 0.2,
        })
      )
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(zone.triggerX, 0.09, zone.triggerZ);
    group.add(ring);

    const glowDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.68, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(zone.color),
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
        })
      )
    );
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.set(zone.triggerX, 0.03, zone.triggerZ);
    group.add(glowDisc);

    doorFloorPads[subjId] = { ring, glowDisc, color: zone.color, zone };

    // Side wall poster beside every classroom doorway across Floors 1, 2, and 3
    const sameWallDoors = classroomZones.filter((other) => (other.x < 0) === isWest);
    const placedBoards = isWest ? placedBoardWorldZsWest : placedBoardWorldZsEast;
    const rawCandidates = [visual.boardOffsetX, -visual.boardOffsetX, 3.4, -3.4, 3.25, -3.25, 3.02, -3.02];
    const candidateOffsets = rawCandidates.filter((v, idx, arr) => arr.indexOf(v) === idx);
    const chosenOffsetX = candidateOffsets.find((offsetX) => {
      const worldZ = isWest ? zone.z - offsetX : zone.z + offsetX;
      if (Math.abs(worldZ) > 10.1) return false;
      if (sameWallDoors.some((d) => Math.abs(worldZ - d.z) < 2.96)) return false;
      if (placedBoards.some((pz) => Math.abs(worldZ - pz) < 2.55)) return false;
      if (floor === 1 && worldZ > 2.8 && worldZ < 9.5) return false;
      return true;
    });

    if (chosenOffsetX !== undefined) {
      const worldZ = isWest ? zone.z - chosenOffsetX : zone.z + chosenOffsetX;
      placedBoards.push(worldZ);

      const posterInfo = SCHOOL_WALL_POSTERS[subjId];
      const boardTex = trackTex(createWallPosterTexture(posterInfo, maxAnisotropy));
      const boardMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.1, 1.38, 0.1)),
        trackMat(new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.42, metalness: 0.04 }))
      );
      boardMesh.position.set(chosenOffsetX, 2.65, 0.16);
      doorGroup.add(boardMesh);

      const posterAccentTrim = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.18, 1.46, 0.09)),
        accentMat
      );
      posterAccentTrim.position.set(chosenOffsetX, 2.65, 0.13);
      doorGroup.add(posterAccentTrim);

      const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 1.58, 0.08)), woodTrimMat);
      boardFrame.position.set(chosenOffsetX, 2.65, 0.09);
      doorGroup.add(boardFrame);

      const posterWorldX = isWest ? -HALL_W / 2 + 0.16 : HALL_W / 2 - 0.16;
      posters.push({
        subject: subjId,
        triggerX: isWest ? -13.65 : 13.65,
        triggerZ: worldZ,
        lookAtX: posterWorldX,
        lookAtY: 2.65,
        lookAtZ: worldZ,
        camX: isWest ? -12.65 : 12.65,
        camY: 2.64,
        camZ: worldZ,
      });

      if (Math.abs(worldZ) < 8.6) {
        const deskTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 0.1, 0.66)), deskWoodMat);
        deskTop.position.set(chosenOffsetX, 1.05, 0.62);
        deskTop.castShadow = castShadow;
        doorGroup.add(deskTop);
        [-0.52, 0.52].forEach((lx) => {
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.02, 0.5)), metalLegMat);
          leg.position.set(chosenOffsetX + lx, 0.51, 0.62);
          doorGroup.add(leg);
        });
      } else {
        const wallLedge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 0.08, 0.34)), deskWoodMat);
        wallLedge.position.set(chosenOffsetX, 1.62, 0.24);
        wallLedge.castShadow = castShadow;
        doorGroup.add(wallLedge);
      }
    }
  });

  // =========================================================================
  // HALLWAY DECORATIONS: Potted Plants, Floor-Themed Lockers, Benches
  // =========================================================================
  const potMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 }));
  const soilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 }));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 }));
  const leafLightMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 }));
  const leafDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 }));

  const addPottedPlant = (x: number, z: number) => {
    const p = new THREE.Group();
    p.position.set(x, 0, z);

    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.46, 0.78, 8)), potMat);
    pot.position.y = 0.39;
    pot.castShadow = castShadow;
    p.add(pot);

    const soil = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 8)), soilMat);
    soil.position.y = 0.77;
    p.add(soil);

    const trunk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.0, 0.24)), trunkMat);
    trunk.position.y = 1.25;
    trunk.castShadow = castShadow;
    p.add(trunk);

    const bush1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.78, 0.95)), leafDarkMat);
    bush1.position.y = 1.95;
    bush1.castShadow = castShadow;
    p.add(bush1);

    const bush2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.56, 0.72)), leafLightMat);
    bush2.position.set(0.04, 2.48, -0.04);
    bush2.castShadow = castShadow;
    p.add(bush2);

    group.add(p);
    colliders.push({ minX: x - 0.75, maxX: x + 0.75, minZ: z - 0.75, maxZ: z + 0.75 });
  };

  addPottedPlant(-12.65, -11.72);
  addPottedPlant(12.65, -11.72);
  addPottedPlant(-12.65, 11.72);
  addPottedPlant(12.65, 11.72);

  // Floor-themed lockers placed cleanly on open wall bays with zero doorway overlap
  const lockerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: floorMeta.lockerColorNum,
      roughness: 0.38,
      metalness: 0.35,
    })
  );
  const lockerVentMat = trackMat(
    new THREE.MeshStandardMaterial({ color: floorMeta.lockerVentColorNum, roughness: 0.5 })
  );

  type LockerBay =
    | { axis: 'side'; side: -1 | 1; centerZ: number }
    | { axis: 'north'; centerX: number };

  const lockerBays: LockerBay[] = [];

  lockerBays.forEach((bay) => {
    if (bay.axis === 'side') {
      for (let i = -1; i <= 1; i++) {
        const lx = bay.side * (HALL_W / 2 - 0.45);
        const lz = bay.centerZ + i * 1.15;
        const locker = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 2.4, 1.05)), lockerMat);
        locker.position.set(lx, 1.2, lz);
        locker.castShadow = castShadow;
        group.add(locker);

        const vent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.25, 0.65)), lockerVentMat);
        vent.position.set(lx - bay.side * 0.38, 2.0, lz);
        group.add(vent);
      }
      colliders.push({
        minX: bay.side === -1 ? -15 : 13.7,
        maxX: bay.side === -1 ? -13.7 : 15,
        minZ: bay.centerZ - 2.0,
        maxZ: bay.centerZ + 2.0,
      });
    } else {
      for (let i = -1; i <= 1; i++) {
        const lx = bay.centerX + i * 1.15;
        const lz = -HALL_D / 2 + 0.45;
        const locker = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.05, 2.4, 0.75)), lockerMat);
        locker.position.set(lx, 1.2, lz);
        locker.castShadow = castShadow;
        group.add(locker);

        const vent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.25, 0.08)), lockerVentMat);
        vent.position.set(lx, 2.0, lz + 0.38);
        group.add(vent);
      }
      colliders.push({
        minX: bay.centerX - 1.85,
        maxX: bay.centerX + 1.85,
        minZ: -13.0,
        maxZ: -12.0,
      });
    }
  });

  // Two welcoming wooden benches near South wall
  [-6.2, 6.2].forEach((bx) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, 11.1);
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.16, 0.9)), deskWoodMat);
    seat.position.y = 0.68;
    seat.castShadow = castShadow;
    bench.add(seat);
    [-1.25, 1.25].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.68, 0.78)), metalLegMat);
      leg.position.set(lx, 0.34, 0);
      bench.add(leg);
    });
    group.add(bench);
    colliders.push({ minX: bx - 1.75, maxX: bx + 1.75, minZ: 10.4, maxZ: 11.8 });
  });

  // =========================================================================
  // 3D CORRIDOR TRASH BINS (Axlat qutilari — present on EVERY floor!)
  // =========================================================================
  const binBodyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.42, metalness: 0.25 })
  );
  const binSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.72 })
  );
  const binInnerMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.05 })
  );
  const binBadgeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xecfdf5, roughness: 0.4, metalness: 0.05 })
  );
  const binEcoStripeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.1 })
  );

  interface TrashBinVisual {
    handle: TrashBinHandle;
    beaconGroup: THREE.Group;
    beamMat: THREE.MeshBasicMaterial;
    arrowMesh: THREE.Mesh;
    haloRing: THREE.Mesh;
    haloMat: THREE.MeshBasicMaterial;
  }

  const trashBins: TrashBinHandle[] = [];
  const trashBinVisuals: TrashBinVisual[] = [];

  const binArrowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.95,
      roughness: 0.18,
      metalness: 0.2,
    })
  );

  const addTrashBin = (id: string, x: number, z: number, facingYaw = 0) => {
    const bin = new THREE.Group();
    bin.position.set(x, 0, z);
    bin.rotation.y = facingYaw;

    // 1. Grounded metallic foot ring
    const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.44, 0.1, 14)), binSteelMat);
    foot.position.y = 0.05;
    bin.add(foot);

    // 2. Tapered emerald bin body
    const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.38, 1.02, 14)), binBodyMat);
    body.position.y = 0.6;
    body.castShadow = castShadow;
    body.receiveShadow = true;
    bin.add(body);

    // 3. Brushed steel top rim
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.45, 0.055, 8, 18)), binSteelMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.12;
    bin.add(rim);

    // 4. Dark interior opening
    const cavity = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.39, 0.39, 0.04, 14)), binInnerMat);
    cavity.position.y = 1.1;
    bin.add(cavity);

    // 5. Front cleanliness emblem plate
    const plate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.32, 0.05)), binBadgeMat);
    plate.position.set(0, 0.66, 0.43);
    bin.add(plate);

    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.14, 0.06)), binEcoStripeMat);
    stripe.position.set(0, 0.66, 0.44);
    bin.add(stripe);

    // 6. Nearest-bin guiding light beam + downward arrow marker (visible when player holds trash)
    const beaconGroup = new THREE.Group();
    beaconGroup.visible = false;

    const beamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const beamMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.28, 0.52, 3.6, 16, 1, true)),
      beamMat
    );
    beamMesh.position.y = 2.05;
    beaconGroup.add(beamMesh);

    const arrowMesh = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.34, 0.64, 4)), binArrowMat);
    arrowMesh.rotation.x = Math.PI;
    arrowMesh.position.y = 2.15;
    beaconGroup.add(arrowMesh);

    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const haloRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.56, 0.82, 24)), haloMat);
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = 0.032;
    beaconGroup.add(haloRing);

    bin.add(beaconGroup);

    group.add(bin);
    colliders.push({ minX: x - 0.62, maxX: x + 0.62, minZ: z - 0.62, maxZ: z + 0.62 });

    const handle: TrashBinHandle = { id, x, z };
    trashBins.push(handle);
    trashBinVisuals.push({ handle, beaconGroup, beamMat, arrowMesh, haloRing, haloMat });
  };

  addTrashBin(`floor${floor}_bin_sw`, -9.6, 11.0, Math.PI);
  addTrashBin(`floor${floor}_bin_se`, 9.6, 11.0, Math.PI);
  addTrashBin(`floor${floor}_bin_n`, 3.5, -12.1, 0);

  // =========================================================================
  // SINGLE POOLED 3D INTERACTIVE FLOOR LITTER (1 active item at a time!)
  // =========================================================================
  const paperLightMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92, metalness: 0.02 })
  );
  const paperShadeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.88, metalness: 0.02 })
  );
  const juiceBodyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48, metalness: 0.04 })
  );
  const juiceBandMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55, metalness: 0.02 })
  );
  const strawMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.05 })
  );
  const bottleBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.86,
    })
  );
  const bottleCapMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.15 })
  );
  const bottleLabelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, metalness: 0.05 })
  );

  const trashSpawnSpotsByFloor: Record<FloorNumber, { x: number; z: number }[]> = {
    1: [
      { x: -5.4, z: 5.0 },
      { x: 5.2, z: 4.5 },
      { x: -4.6, z: -4.6 },
      { x: 4.4, z: -3.2 },
      { x: 0.6, z: 2.2 },
      { x: -2.2, z: 6.4 },
    ],
    2: [
      { x: -5.0, z: 4.8 },
      { x: 5.4, z: 4.2 },
      { x: -4.4, z: -4.8 },
      { x: 4.8, z: -3.4 },
      { x: -0.6, z: 2.0 },
      { x: 2.4, z: 6.2 },
    ],
    3: [
      { x: -5.2, z: 4.4 },
      { x: 5.0, z: 4.6 },
      { x: -4.6, z: -2.0 },
      { x: 4.6, z: -2.0 },
      { x: 0.5, z: 2.4 },
      { x: -2.4, z: 6.0 },
    ],
  };

  const TRASH_KINDS: TrashKind[] = ['paper', 'bottle', 'juice'];
  const TRASH_LABELS: Record<TrashKind, string> = {
    paper: "G'ijimlangan qog'oz",
    juice: "Bo'sh sharbat qutisi",
    bottle: 'Plastik shisha',
  };

  const activeTrashRoot = new THREE.Group();
  activeTrashRoot.visible = false;
  const activeTrashPropGroup = new THREE.Group();
  activeTrashRoot.add(activeTrashPropGroup);

  const paperModel = new THREE.Group();
  {
    const wad1 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.21, 0)), paperLightMat);
    wad1.position.set(0, 0.18, 0);
    wad1.scale.set(1.1, 0.82, 0.95);
    wad1.castShadow = castShadow;
    paperModel.add(wad1);

    const wad2 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.14, 0)), paperShadeMat);
    wad2.position.set(0.11, 0.12, 0.08);
    wad2.rotation.set(0.5, 0.9, 0.3);
    wad2.castShadow = castShadow;
    paperModel.add(wad2);

    const wad3 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.11, 0)), paperLightMat);
    wad3.position.set(-0.12, 0.11, -0.06);
    wad3.rotation.set(0.8, 0.2, 0.6);
    paperModel.add(wad3);
  }
  activeTrashPropGroup.add(paperModel);

  const juiceModel = new THREE.Group();
  {
    const carton = new THREE.Group();
    carton.position.set(0, 0.13, 0);
    carton.rotation.set(0.22, 0.15, Math.PI / 2 - 0.18);

    const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.38, 0.16)), juiceBodyMat);
    box.castShadow = castShadow;
    carton.add(box);

    const labelBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.25, 0.14, 0.17)), juiceBandMat);
    labelBand.position.y = 0.02;
    carton.add(labelBand);

    const strawBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 6)), strawMat);
    strawBase.position.set(0.05, 0.25, 0);
    carton.add(strawBase);

    const strawTip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 6)), strawMat);
    strawTip.position.set(0.09, 0.32, 0);
    strawTip.rotation.z = -0.85;
    carton.add(strawTip);

    juiceModel.add(carton);
  }
  activeTrashPropGroup.add(juiceModel);

  const bottleModel = new THREE.Group();
  {
    const bottle = new THREE.Group();
    bottle.position.set(0, 0.12, 0);
    bottle.rotation.z = Math.PI / 2 - 0.08;

    const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10)), bottleBodyMat);
    body.castShadow = castShadow;
    bottle.add(body);

    const label = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.15, 10)), bottleLabelMat);
    bottle.add(label);

    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.11, 0.12, 10)), bottleBodyMat);
    neck.position.y = 0.27;
    bottle.add(neck);

    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 10)), bottleCapMat);
    cap.position.y = 0.35;
    bottle.add(cap);

    bottleModel.add(bottle);
  }
  activeTrashPropGroup.add(bottleModel);

  const activeTrashRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const activeTrashRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.38, 0.52, 24)), activeTrashRingMat);
  activeTrashRing.rotation.x = -Math.PI / 2;
  activeTrashRing.position.y = 0.028;
  activeTrashRoot.add(activeTrashRing);
  group.add(activeTrashRoot);

  let activeTrash: ActiveFloorTrash | null = null;
  let lastTrashSpotIdx = -1;
  let trashSpawnSeq = 0;

  const spawnRandomTrash = (playerPos?: { x: number; z: number }): ActiveFloorTrash => {
    const spots = trashSpawnSpotsByFloor[floor];
    const candidateIndices: number[] = [];
    for (let i = 0; i < spots.length; i++) {
      if (i === lastTrashSpotIdx && spots.length > 1) continue;
      if (playerPos) {
        const d = Math.hypot(spots[i].x - playerPos.x, spots[i].z - playerPos.z);
        if (d < 2.4) continue;
      }
      candidateIndices.push(i);
    }
    const chosenIdx =
      candidateIndices.length > 0
        ? candidateIndices[Math.floor(Math.random() * candidateIndices.length)]
        : Math.floor(Math.random() * spots.length);
    lastTrashSpotIdx = chosenIdx;

    const spot = spots[chosenIdx];
    const kind = TRASH_KINDS[Math.floor(Math.random() * TRASH_KINDS.length)];
    trashSpawnSeq += 1;

    activeTrash = {
      id: `floor${floor}_trash_${trashSpawnSeq}`,
      kind,
      label: TRASH_LABELS[kind],
      x: spot.x,
      z: spot.z,
      lifetimeRemaining: 20,
      totalLifetime: 20,
    };

    activeTrashRoot.position.set(spot.x, 0, spot.z);
    activeTrashPropGroup.rotation.y = Math.random() * Math.PI * 2;
    paperModel.visible = kind === 'paper';
    juiceModel.visible = kind === 'juice';
    bottleModel.visible = kind === 'bottle';
    activeTrashRingMat.color.setHex(0xf59e0b);
    activeTrashRoot.visible = true;

    return activeTrash;
  };

  const clearActiveTrash = () => {
    activeTrash = null;
    activeTrashRoot.visible = false;
  };

  const getActiveTrash = () => activeTrash;

  // =========================================================================
  // POOLED 3D LOST BOOKS FOR "YO'QOLGAN KITOBLARNI YIG'ISH" BREAK MINI-GAME
  // =========================================================================
  const BOOK_HUNT_SPOTS: { x: number; z: number }[] = [
    { x: -6.8, z: -3.2 },
    { x: 6.8, z: -3.2 },
    { x: -7.2, z: 3.4 },
    { x: 7.2, z: 3.4 },
    { x: -3.6, z: 7.6 },
    { x: 3.6, z: 7.6 },
    { x: -3.4, z: -4.2 },
    { x: 3.4, z: -4.2 },
    { x: 0.0, z: 5.4 },
    { x: 0.0, z: -1.8 },
  ];

  const BOOK_HUNT_TITLES = [
    'Matematika darsligi',
    'Ona tili kitobi',
    'Ingliz tili lug‘ati',
    'Tabiatshunoslik atlasi',
    'Tarix ensiklopediyasi',
  ];

  const BOOK_COVER_COLORS = [0x2563eb, 0x10b981, 0xe11d48, 0x6366f1, 0xd97706];
  const bookPagesMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.72, metalness: 0.02 })
  );
  const bookGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.72,
    })
  );

  const bookCoverGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.095, 0.62));
  const bookPagesGeo = trackGeo(new THREE.BoxGeometry(0.41, 0.072, 0.56));
  const bookRibbonGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.105, 0.64));
  const bookSparkGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));
  const bookRingGeo = trackGeo(new THREE.RingGeometry(0.44, 0.62, 24));

  interface PooledBookVisual {
    root: THREE.Group;
    prop: THREE.Group;
    ring: THREE.Mesh;
    ringMat: THREE.MeshBasicMaterial;
    spark: THREE.Mesh;
  }

  const pooledBookVisuals: PooledBookVisual[] = BOOK_COVER_COLORS.map((hex) => {
    const root = new THREE.Group();
    root.visible = false;

    const prop = new THREE.Group();
    prop.position.y = 0.58;
    prop.rotation.z = 0.22;

    const coverMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.28,
        roughness: 0.38,
        metalness: 0.15,
      })
    );
    const coverMesh = new THREE.Mesh(bookCoverGeo, coverMat);
    coverMesh.castShadow = castShadow;
    prop.add(coverMesh);

    const pagesMesh = new THREE.Mesh(bookPagesGeo, bookPagesMat);
    pagesMesh.position.x = 0.032;
    prop.add(pagesMesh);

    const ribbonMesh = new THREE.Mesh(bookRibbonGeo, bookGoldMat);
    ribbonMesh.position.x = -0.11;
    prop.add(ribbonMesh);

    const spark = new THREE.Mesh(bookSparkGeo, bookGoldMat);
    spark.position.set(0, 0.44, 0);
    prop.add(spark);

    root.add(prop);

    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const ring = new THREE.Mesh(bookRingGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.035;
    root.add(ring);

    group.add(root);
    return { root, prop, ring, ringMat, spark };
  });

  let activeBooks: ActiveFloorBook[] = [];
  let bookHuntSeq = 0;

  const clearBookHunt = () => {
    activeBooks = [];
    for (let i = 0; i < pooledBookVisuals.length; i++) {
      pooledBookVisuals[i].root.visible = false;
    }
  };

  const startBookHunt = (playerPos?: { x: number; z: number }): ActiveFloorBook[] => {
    bookHuntSeq += 1;
    const candidates = BOOK_HUNT_SPOTS.filter((spot) => {
      if (!playerPos) return true;
      return Math.hypot(spot.x - playerPos.x, spot.z - playerPos.z) >= 2.2;
    });
    const sourcePool = candidates.length >= 5 ? [...candidates] : [...BOOK_HUNT_SPOTS];
    for (let i = sourcePool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sourcePool[i], sourcePool[j]] = [sourcePool[j], sourcePool[i]];
    }
    const chosen = sourcePool.slice(0, 5);
    activeBooks = chosen.map((spot, idx) => {
      const vis = pooledBookVisuals[idx];
      vis.root.position.set(spot.x, 0, spot.z);
      vis.root.visible = true;
      return {
        id: `floor${floor}_book_${bookHuntSeq}_${idx}`,
        title: BOOK_HUNT_TITLES[idx % BOOK_HUNT_TITLES.length],
        x: spot.x,
        z: spot.z,
        collected: false,
      };
    });
    return activeBooks;
  };

  const getActiveBooks = () => activeBooks;

  const collectBook = (bookId: string): boolean => {
    const idx = activeBooks.findIndex((b) => b.id === bookId && !b.collected);
    if (idx < 0) return false;
    activeBooks[idx].collected = true;
    if (pooledBookVisuals[idx]) {
      pooledBookVisuals[idx].root.visible = false;
    }
    return true;
  };

  // =========================================================================
  // GUIDANCE ARROW BEACON (Points to Active Lesson Room OR to Lift!)
  // =========================================================================
  const guideArrowGroup = new THREE.Group();
  const arrowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x2563eb,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  const arrowShaft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.12, 0.56)), arrowMat);
  arrowShaft.position.z = -0.18;
  guideArrowGroup.add(arrowShaft);

  const arrowHead = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.48, 4)), arrowMat);
  arrowHead.rotation.x = Math.PI / 2;
  arrowHead.rotation.y = Math.PI / 4;
  arrowHead.position.z = 0.3;
  guideArrowGroup.add(arrowHead);
  group.add(guideArrowGroup);

  const targetBeacon = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.45, 0.85, 4)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        emissive: 0x2563eb,
        emissiveIntensity: 0.75,
        roughness: 0.2,
      })
    )
  );
  targetBeacon.rotation.x = Math.PI;
  group.add(targetBeacon);

  let elevatorSlideAmount = 0;

  const updateWorld = (
    dt: number,
    elapsed: number,
    activeSubject: SubjectId,
    playerPos: THREE.Vector3,
    npcDoorRequests?: Partial<Record<SubjectId, number>>,
    isHoldingTrash = false
  ) => {
    // Shopkeeper, schedule & leaderboard animations (present on all floors)
    if (npcWaveArm) {
      npcWaveArm.rotation.z = -2.2 + Math.sin(elapsed * 5.2) * 0.38;
    }
    if (shopDisplayProp) {
      shopDisplayProp.rotation.y += dt * 1.4;
      shopDisplayProp.position.y = 2.02 + Math.sin(elapsed * 2.6) * 0.12;
    }
    if (shopRing) {
      shopRing.rotation.z = elapsed * 0.7;
    }
    if (scheduleRing && scheduleDisc) {
      scheduleRing.rotation.z = -elapsed * 0.65;
      const schedulePulse = 1 + Math.sin(elapsed * 3.1) * 0.05;
      scheduleRing.scale.set(schedulePulse, schedulePulse, 1);
      (scheduleDisc.material as THREE.MeshBasicMaterial).opacity =
        0.16 + Math.sin(elapsed * 3.1) * 0.05;
    }
    if (leaderboardRing && leaderboardDisc) {
      leaderboardRing.rotation.z = elapsed * 0.72;
      const honorPulse = 1 + Math.sin(elapsed * 3.4 + 0.8) * 0.06;
      leaderboardRing.scale.set(honorPulse, honorPulse, 1);
      (leaderboardDisc.material as THREE.MeshBasicMaterial).opacity =
        0.18 + Math.sin(elapsed * 3.4 + 0.8) * 0.06;
    }

    // Smooth sliding elevator doors when player approaches the lift
    const liftPlayerDist = Math.hypot(
      playerPos.x - ELEVATOR_TRIGGER.triggerX,
      playerPos.z - ELEVATOR_TRIGGER.triggerZ
    );
    const targetSlide =
      liftPlayerDist < 4.5 ? THREE.MathUtils.clamp((4.5 - liftPlayerDist) / 2.2, 0, 0.72) : 0;
    elevatorSlideAmount = THREE.MathUtils.lerp(
      elevatorSlideAmount,
      targetSlide,
      Math.min(1, dt * 6.5)
    );
    liftLeftDoor.position.x = -0.77 - elevatorSlideAmount * 0.65;
    liftRightDoor.position.x = 0.77 + elevatorSlideAmount * 0.65;

    // Floor 1 Courtyard entrance ring & swinging glass doors
    if (courtyardRing && courtyardDisc) {
      courtyardRing.rotation.z = elapsed * 0.75;
      const cPulse = 1 + Math.sin(elapsed * 3.4) * 0.06;
      courtyardRing.scale.set(cPulse, cPulse, 1);
      (courtyardDisc.material as THREE.MeshBasicMaterial).opacity =
        0.16 + Math.sin(elapsed * 3.4) * 0.06;
    }
    if (courtyardLeftPivot && courtyardRightPivot) {
      const cDist = Math.hypot(playerPos.x, playerPos.z - 11.4);
      const targetOpen = cDist < 4.5 ? THREE.MathUtils.clamp((4.5 - cDist) / 2.2, 0, 0.85) : 0;
      courtyardDoorOpenAmount = THREE.MathUtils.lerp(
        courtyardDoorOpenAmount,
        targetOpen,
        Math.min(1, dt * 6.5)
      );
      const swingRad = courtyardDoorOpenAmount * (Math.PI * 0.45);
      courtyardLeftPivot.rotation.y = -swingRad;
      courtyardRightPivot.rotation.y = swingRad;
    }

    // Floor 1 Kutubxona entrance ring & swinging warm wooden doors
    if (libraryRing && libraryDisc) {
      libraryRing.rotation.z = -elapsed * 0.7;
      const lPulse = 1 + Math.sin(elapsed * 3.1 + 0.5) * 0.06;
      libraryRing.scale.set(lPulse, lPulse, 1);
      (libraryDisc.material as THREE.MeshBasicMaterial).opacity =
        0.15 + Math.sin(elapsed * 3.1 + 0.5) * 0.05;
    }
    if (libraryLeftPivot && libraryRightPivot) {
      const lDist = Math.hypot(playerPos.x - libraryTriggerX, playerPos.z - libraryTriggerZ);
      const targetOpen = lDist < 4.5 ? THREE.MathUtils.clamp((4.5 - lDist) / 2.2, 0, 0.85) : 0;
      libraryDoorOpenAmount = THREE.MathUtils.lerp(
        libraryDoorOpenAmount,
        targetOpen,
        Math.min(1, dt * 6.5)
      );
      const swingRad = libraryDoorOpenAmount * (Math.PI * 0.46);
      libraryLeftPivot.rotation.y = -swingRad;
      libraryRightPivot.rotation.y = swingRad;
    }

    // Floor 1 Maktab Bufeti & Qo'l yuvish chashmasi animations
    if (cafeteriaWaveArm) {
      cafeteriaWaveArm.rotation.z = -2.1 + Math.sin(elapsed * 4.6) * 0.35;
    }
    if (cafeteriaRing && cafeteriaDisc) {
      cafeteriaRing.rotation.z = elapsed * 0.72;
      const cafePulse = 1 + Math.sin(elapsed * 3.3 + 0.4) * 0.055;
      cafeteriaRing.scale.set(cafePulse, cafePulse, 1);
      (cafeteriaDisc.material as THREE.MeshBasicMaterial).opacity =
        0.16 + Math.sin(elapsed * 3.3 + 0.4) * 0.05;
    }
    if (sinkRing && sinkDisc) {
      sinkRing.rotation.z = -elapsed * 0.85;
      const sinkPulse = 1 + Math.sin(elapsed * 3.8) * 0.07;
      sinkRing.scale.set(sinkPulse, sinkPulse, 1);
      (sinkDisc.material as THREE.MeshBasicMaterial).opacity =
        0.16 + Math.sin(elapsed * 3.8) * 0.06;
    }

    // Determine whether active lesson is on THIS floor or ANOTHER floor (guide to Lift!)
    const activeMeta = SUBJECT_META[activeSubject];
    const isLessonOnThisFloor = activeMeta.floor === floor;
    _activeColor.set(activeMeta.color);
    _elevatorDefaultColor.set(floorMeta.accentColor);

    // Update elevator glowing ring (brightly pulses when lesson is on another floor!)
    if (!isLessonOnThisFloor) {
      const pulse = 1 + Math.sin(elapsed * 4.8) * 0.11;
      elevatorRing.scale.set(pulse, pulse, 1);
      elevatorRing.rotation.z = elapsed * 1.5;
      elevatorRingMat.color.copy(_activeColor);
      elevatorRingMat.emissive.copy(_activeColor);
      elevatorRingMat.emissiveIntensity = 1.05 + Math.sin(elapsed * 5.2) * 0.35;
      elevatorDiscMat.color.copy(_activeColor);
      elevatorDiscMat.opacity = 0.28 + Math.sin(elapsed * 4.8) * 0.1;
    } else {
      elevatorRing.scale.set(0.96, 0.96, 1);
      elevatorRing.rotation.z = elapsed * 0.55;
      elevatorRingMat.color.copy(_elevatorDefaultColor);
      elevatorRingMat.emissive.copy(_elevatorDefaultColor);
      elevatorRingMat.emissiveIntensity = 0.35;
      elevatorDiscMat.color.copy(_elevatorDefaultColor);
      elevatorDiscMat.opacity = 0.14;
    }

    // Update active classroom floor rings & hinged doors on THIS floor
    (Object.keys(doorFloorPads) as SubjectId[]).forEach((subj) => {
      const pad = doorFloorPads[subj];
      if (!pad) return;
      const ringMat = pad.ring.material as THREE.MeshStandardMaterial;
      const discMat = pad.glowDisc.material as THREE.MeshBasicMaterial;

      if (isLessonOnThisFloor && subj === activeSubject) {
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.1;
        pad.ring.scale.set(pulse, pulse, 1);
        pad.ring.rotation.z = elapsed * 1.4;
        ringMat.emissiveIntensity = 0.95 + Math.sin(elapsed * 5) * 0.35;
        discMat.opacity = 0.26 + Math.sin(elapsed * 4.5) * 0.1;
      } else {
        pad.ring.scale.set(0.92, 0.92, 1);
        ringMat.emissiveIntensity = 0.14;
        discMat.opacity = 0.08;
      }

      const hinge = doorHinges[subj];
      if (hinge) {
        const playerDist = Math.hypot(playerPos.x - hinge.triggerX, playerPos.z - hinge.triggerZ);
        const playerOpen =
          playerDist < 4.5 ? THREE.MathUtils.clamp((4.5 - playerDist) / 2.2, 0, 0.85) : 0;
        const npcOpen = npcDoorRequests?.[subj] ?? 0;
        const targetOpen = Math.max(playerOpen, npcOpen);

        hinge.openAmount = THREE.MathUtils.lerp(
          hinge.openAmount,
          targetOpen,
          Math.min(1, dt * 6.5)
        );
        const swingRad = hinge.openAmount * (Math.PI * 0.49);
        hinge.leftPivot.rotation.y = -swingRad;
        hinge.rightPivot.rotation.y = swingRad;
      }
    });

    // Target coordinates for floating downward beacon & overhead player arrow
    const activePad = isLessonOnThisFloor ? doorFloorPads[activeSubject] : undefined;
    const targetX = activePad ? activePad.zone.triggerX : ELEVATOR_TRIGGER.triggerX;
    const targetZ = activePad ? activePad.zone.triggerZ : ELEVATOR_TRIGGER.triggerZ;

    targetBeacon.position.set(targetX, 2.65 + Math.sin(elapsed * 4.0) * 0.3, targetZ);
    targetBeacon.rotation.y = elapsed * 2.1;
    const beaconMat = targetBeacon.material as THREE.MeshStandardMaterial;
    beaconMat.color.copy(_activeColor);
    beaconMat.emissive.copy(_activeColor);

    const dx = targetX - playerPos.x;
    const dz = targetZ - playerPos.z;
    const dist = Math.hypot(dx, dz);

    // Hide lesson guidance arrow when player carries trash (prevents overlap with overhead carry sprite)
    guideArrowGroup.visible = !isHoldingTrash && dist > 2.4;
    guideArrowGroup.position.set(
      playerPos.x,
      playerPos.y + 3.25 + Math.sin(elapsed * 4.2) * 0.12,
      playerPos.z
    );
    guideArrowGroup.rotation.y = Math.atan2(dx, dz);
    arrowMat.color.copy(_activeColor);
    arrowMat.emissive.copy(_activeColor);

    // Animate the single active floor trash highlight ring
    if (activeTrash && activeTrashRoot.visible) {
      const urgent = activeTrash.lifetimeRemaining <= 5;
      const pulseSpeed = urgent ? 7.5 : 3.4;
      const pulse = 1 + Math.sin(elapsed * pulseSpeed) * 0.1;
      activeTrashRing.scale.set(pulse, pulse, 1);
      activeTrashRingMat.color.setHex(urgent ? 0xf43f5e : 0xf59e0b);
      activeTrashRingMat.opacity = 0.42 + Math.sin(elapsed * pulseSpeed) * 0.22;
    }

    // Illuminate ONLY the nearest trash bin beacon when the student is carrying trash
    if (isHoldingTrash && trashBinVisuals.length > 0) {
      let nearestIdx = 0;
      let nearestDistSq = Infinity;
      for (let i = 0; i < trashBinVisuals.length; i++) {
        const b = trashBinVisuals[i].handle;
        const bx = b.x - playerPos.x;
        const bz = b.z - playerPos.z;
        const dSq = bx * bx + bz * bz;
        if (dSq < nearestDistSq) {
          nearestDistSq = dSq;
          nearestIdx = i;
        }
      }

      for (let i = 0; i < trashBinVisuals.length; i++) {
        const bv = trashBinVisuals[i];
        const isNearest = i === nearestIdx;
        bv.beaconGroup.visible = isNearest;
        if (isNearest) {
          bv.arrowMesh.position.y = 2.15 + Math.sin(elapsed * 4.6) * 0.22;
          bv.arrowMesh.rotation.y = elapsed * 2.4;
          bv.beamMat.opacity = 0.18 + Math.sin(elapsed * 3.8) * 0.08;
          const ringScale = 1 + Math.sin(elapsed * 4.2) * 0.1;
          bv.haloRing.scale.set(ringScale, ringScale, 1);
          bv.haloMat.opacity = 0.52 + Math.sin(elapsed * 4.2) * 0.22;
        }
      }
    } else {
      for (let i = 0; i < trashBinVisuals.length; i++) {
        trashBinVisuals[i].beaconGroup.visible = false;
      }
    }

    // Animate active 3D Lost Books for Break-Time Book Hunt
    for (let i = 0; i < activeBooks.length; i++) {
      const book = activeBooks[i];
      const vis = pooledBookVisuals[i];
      if (!vis || !vis.root.visible || book.collected) continue;
      vis.prop.position.y = 0.58 + Math.sin(elapsed * 3.4 + i * 1.1) * 0.14;
      vis.prop.rotation.y = elapsed * 1.7 + i * 0.9;
      vis.spark.rotation.y = -elapsed * 2.8;
      const ringScale = 1 + Math.sin(elapsed * 4.2 + i) * 0.12;
      vis.ring.scale.set(ringScale, ringScale, 1);
      vis.ringMat.opacity = 0.45 + Math.sin(elapsed * 4.2 + i) * 0.22;
    }

  };

  const updateLeaderboardBoard = (entries: LeaderboardRow[]) => {
    if (!leaderboardBoardTex || !(leaderboardBoardTex.image instanceof HTMLCanvasElement)) return;
    drawLeaderboardBoardCanvas(leaderboardBoardTex.image, entries);
    leaderboardBoardTex.needsUpdate = true;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    floor,
    group,
    bounds: {
      minX: -HALL_W / 2 + 1.0,
      maxX: HALL_W / 2 - 1.0,
      minZ: -HALL_D / 2 + 1.0,
      maxZ: HALL_D / 2 - 1.0,
    },
    colliders,
    trashBins,
    posters,
    handwashingSink,
    getActiveTrash,
    spawnRandomTrash,
    clearActiveTrash,
    startBookHunt,
    getActiveBooks,
    collectBook,
    clearBookHunt,
    updateLeaderboardBoard,
    updateWorld,
    dispose,
  };
}
