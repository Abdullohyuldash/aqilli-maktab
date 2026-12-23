import * as THREE from 'three';
import {
  CampusBuildingId,
  CourtyardTrafficState,
  SeatAnchor,
  SubjectId,
  TrafficLightPhase,
} from '../types';
import { ColliderBox, SchoolWorldHandle } from './schoolWorld';
import {
  createAwningTexture,
  createHallMedallionTexture,
  createSignboardTexture,
  SignboardIconKind,
} from './textures';
import { soundEngine } from '../utils/sound';
import { DayTimePhase, OUTDOOR_LIGHTING } from '../utils/dayTime';

export type CrosswalkPenaltyReason = 'red_light' | 'jaywalking';

export interface CourtyardStepCallbacks {
  onTrafficChange?: (state: CourtyardTrafficState) => void;
  onCrosswalkReward?: () => void;
  onCrosswalkPenalty?: (
    reason: CrosswalkPenaltyReason,
    amount: number,
    violationCount: number
  ) => void;
  onLawnPenalty?: () => void;
  onEnterBuilding?: (building: CampusBuildingId) => void;
}

export interface CourtyardBuildingTrigger {
  id: CampusBuildingId;
  x: number;
  z: number;
  radius: number;
}

export interface CourtyardWorldHandle extends SchoolWorldHandle {
  exitTrigger: { x: number; z: number; radius: number };
  buildingTriggers: CourtyardBuildingTrigger[];
  requestPost: { x: number; z: number; radius: number };
  streetSpawn: { x: number; z: number; yaw: number };
  isNearRequestPost: (x: number, z: number) => boolean;
  getTrafficLightState: () => CourtyardTrafficState;
  requestGreenLight: () => boolean;
  setViolationCount: (count: number) => void;
  applyDayTimeVisuals: (phase: DayTimePhase, dt: number, instant?: boolean) => void;
  resolveDynamicCollisions: (pos: THREE.Vector3, playerRadius: number) => void;
  stepCourtyard: (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: CourtyardStepCallbacks,
    isSeated?: boolean,
    showCrosswalkGuide?: boolean
  ) => void;
}

export const COURTYARD_STREET_SPAWN = {
  x: 0,
  z: 28.5,
  yaw: Math.PI,
};

export function getCourtyardSpawnForOrigin(origin: CampusBuildingId | 'street'): {
  x: number;
  z: number;
  yaw: number;
} {
  if (origin === 'street') {
    return { ...COURTYARD_STREET_SPAWN };
  }
  if (origin === 'gym') {
    return { x: -16.8, z: -10.5, yaw: Math.PI / 2 };
  }
  if (origin === 'library') {
    return { x: 17.0, z: -20.5, yaw: -Math.PI / 2 };
  }
  if (origin === 'cafeteria') {
    return { x: 17.0, z: -6.0, yaw: -Math.PI / 2 };
  }
  // 'school' (exited main school Floor 1 south door)
  return { x: 0, z: -21.0, yaw: 0 };
}

type CycleStep = 'ped_red' | 'to_green_yellow' | 'ped_green' | 'to_red_yellow';

const PHASE_DURATIONS: Record<CycleStep, number> = {
  ped_red: 10.0,
  to_green_yellow: 3.0,
  ped_green: 12.0,
  to_red_yellow: 3.0,
};

function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(22, 163, 74, 0.14)' : 'rgba(134, 239, 172, 0.14)';
    ctx.fillRect(0, i * 64, 512, 64);
  }
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(21, 128, 61, 0.22)' : 'rgba(187, 247, 208, 0.22)';
    ctx.fillRect(x, y, 3, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 0, 512, 512);

  const cell = 64;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const offset = (r % 2) * (cell / 2);
      const shade = ((r * 5 + c * 11) % 3) * 8 - 8;
      const v = 226 + shade;
      ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
      ctx.fillRect((c * cell + offset) % 512, r * cell, cell - 4, cell - 4);
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect((c * cell + offset) % 512, r * cell, cell - 4, cell - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 1600; i++) {
    const x = (i * 89) % 512;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(15, 23, 42, 0.26)' : 'rgba(148, 163, 184, 0.14)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRequestSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(10, 10, 236, 236);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(22, 22, 212, 212);

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(128, 72, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#0F172A';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 94);
  ctx.lineTo(124, 146);
  ctx.moveTo(126, 110);
  ctx.lineTo(96, 134);
  ctx.moveTo(126, 110);
  ctx.lineTo(158, 130);
  ctx.moveTo(124, 146);
  ctx.lineTo(100, 194);
  ctx.moveTo(124, 146);
  ctx.lineTo(154, 194);
  ctx.stroke();

  ctx.fillStyle = '#16A34A';
  ctx.font = '800 28px Outfit, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SVETOFOR', 128, 220);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPedestrianSignalTexture(
  kind: 'stop' | 'walk',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, 128, 128);

  const color = kind === 'stop' ? '#EF4444' : '#22C55E';
  const glow = kind === 'stop' ? 'rgba(239, 68, 68, 0.55)' : 'rgba(34, 197, 94, 0.55)';

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(64, 30, 10, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'stop') {
    // Standing pedestrian silhouette
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(64, 42);
    ctx.lineTo(64, 74);
    ctx.moveTo(64, 48);
    ctx.lineTo(44, 68);
    ctx.moveTo(64, 48);
    ctx.lineTo(84, 68);
    ctx.moveTo(56, 74);
    ctx.lineTo(54, 106);
    ctx.moveTo(72, 74);
    ctx.lineTo(74, 106);
    ctx.stroke();
  } else {
    // Striding green pedestrian silhouette
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(64, 42);
    ctx.lineTo(60, 72);
    ctx.moveTo(63, 49);
    ctx.lineTo(40, 62);
    ctx.moveTo(63, 49);
    ctx.lineTo(88, 62);
    ctx.moveTo(60, 72);
    ctx.lineTo(42, 104);
    ctx.moveTo(60, 72);
    ctx.lineTo(84, 102);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildCourtyardWorld(
  maxAnisotropy: number,
  castShadow: boolean,
  initialViolationCount = 0
): CourtyardWorldHandle {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const instancedMeshes: THREE.InstancedMesh[] = [];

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

  // Shared PBR Materials
  const grassTex = trackTex(createGrassTexture(maxAnisotropy));
  const grassMat = trackMat(
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 })
  );
  const paverTex = trackTex(createPaverTexture(maxAnisotropy));
  const paverMat = trackMat(
    new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.78, metalness: 0.04 })
  );
  const branchPaverTex = trackTex(createPaverTexture(maxAnisotropy));
  branchPaverTex.repeat.set(5, 2);
  const branchPaverMat = trackMat(
    new THREE.MeshStandardMaterial({ map: branchPaverTex, roughness: 0.78, metalness: 0.04 })
  );
  const concreteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.82, metalness: 0.04 })
  );
  const curbMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72, metalness: 0.06 })
  );
  const asphaltTex = trackTex(createAsphaltTexture(maxAnisotropy));
  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88, metalness: 0.04 })
  );
  const roadLineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.55,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const yellowLineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.5,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const schoolWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.76, metalness: 0.02 })
  );
  const schoolTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.62, metalness: 0.08 })
  );
  const schoolRoofMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.52, metalness: 0.14 })
  );
  const windowFrameMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4, metalness: 0.3 })
  );
  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      emissive: 0xfde68a,
      emissiveIntensity: 0.04,
      roughness: 0.1,
      metalness: 0.12,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  const darkMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.76 })
  );
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.8 })
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65, metalness: 0.04 })
  );
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88, metalness: 0.02 })
  );
  const foliageDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78, metalness: 0.02 })
  );
  const foliageLightMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.74, metalness: 0.02 })
  );
  const fenceBrickMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe7d3b4, roughness: 0.8, metalness: 0.02 })
  );
  const flowerPinkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.65, metalness: 0.02 })
  );
  const flowerGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6, metalness: 0.02 })
  );

  // =========================================================================
  // 1. CAMPUS GROUNDS, WALKWAYS, CENTRAL PLAZA, SIDEWALKS & 4-LANE AVENUE
  // =========================================================================
  const FENCE_FRONT_Z = 1.2;
  const ROAD_NORTH_EDGE = 9.7; // Doubled North sidewalk buffer (1.2 .. 9.7 = 8.5 units wide)
  const ROAD_WIDTH = 16.0;
  const ROAD_SOUTH_EDGE = ROAD_NORTH_EDGE + ROAD_WIDTH; // 25.7
  const ROAD_CENTER_Z = ROAD_NORTH_EDGE + ROAD_WIDTH * 0.5; // 17.7
  // 4 lanes (4.0 units wide each):
  //   0: North outer (West -X), 1: North inner (West -X)
  //   2: South inner (East +X), 3: South outer (East +X)
  const LANE_Z = [
    ROAD_CENTER_Z - 6.0, // 11.7
    ROAD_CENTER_Z - 2.0, // 15.7
    ROAD_CENTER_Z + 2.0, // 19.7
    ROAD_CENTER_Z + 6.0, // 23.7
  ] as const;
  const STOP_LINE_X = 4.6;

  const groundPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(168, 172)), grassMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.set(0, -0.02, 2);
  groundPlane.receiveShadow = true;
  group.add(groundPlane);

  // Main North-South Spine Walkway (from Main School door z = -26.3 to School Gate z = 1.3)
  const mainWalkway = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.06, 27.6)), paverMat);
  mainWalkway.position.set(0, 0.01, -12.5);
  mainWalkway.receiveShadow = true;
  group.add(mainWalkway);

  // Central Campus Plaza
  const centralPlaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 0.065, 10.5)), concreteMat);
  centralPlaza.position.set(0, 0.012, -10.5);
  centralPlaza.receiveShadow = true;
  group.add(centralPlaza);

  const plazaMedallionTex = trackTex(
    createHallMedallionTexture(maxAnisotropy, '#EFF6FF', '#2563EB', 'MAKTAB KAMPUSI')
  );
  const plazaMedallion = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(3.4, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: plazaMedallionTex,
        roughness: 0.72,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
  );
  plazaMedallion.rotation.x = -Math.PI / 2;
  plazaMedallion.position.set(0, 0.052, -10.5);
  plazaMedallion.receiveShadow = true;
  group.add(plazaMedallion);

  // West Branch Walkway -> Sport Zali (-22.0 .. -3.0 at z = -10.5)
  const gymWalkway = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(19.2, 0.06, 4.4)),
    branchPaverMat
  );
  gymWalkway.position.set(-12.6, 0.01, -10.5);
  gymWalkway.receiveShadow = true;
  group.add(gymWalkway);

  // East-North Branch Walkway -> Kutubxona (2.6 .. 22.4 at z = -20.5)
  const libraryWalkway = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(19.8, 0.06, 4.2)),
    branchPaverMat
  );
  libraryWalkway.position.set(12.5, 0.01, -20.5);
  libraryWalkway.receiveShadow = true;
  group.add(libraryWalkway);

  // East-South Branch Walkway -> Maktab Oshxonasi (2.6 .. 22.4 at z = -6.0)
  const cafeWalkway = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(19.8, 0.06, 4.2)),
    branchPaverMat
  );
  cafeWalkway.position.set(12.5, 0.01, -6.0);
  cafeWalkway.receiveShadow = true;
  group.add(cafeWalkway);

  // =========================================================================
  // 1B. RAISED CREAM-GRANITE WALKWAY & PLAZA CURBS (jump-over: playerY >= 0.26)
  // =========================================================================
  const curbColliders: ColliderBox[] = [];
  const walkwayCurbMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.64, metalness: 0.05 })
  );
  const CURB_WIDTH = 0.28;
  const CURB_HEIGHT = 0.36;

  const addWalkwayCurb = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) return;
    const isHorizX = Math.abs(dx) >= Math.abs(dz);
    const sx = isHorizX ? len + CURB_WIDTH : CURB_WIDTH;
    const sz = isHorizX ? CURB_WIDTH : len + CURB_WIDTH;
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;

    const curbMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(sx, CURB_HEIGHT, sz)),
      walkwayCurbMat
    );
    curbMesh.position.set(mx, CURB_HEIGHT * 0.5, mz);
    curbMesh.castShadow = castShadow;
    curbMesh.receiveShadow = true;
    group.add(curbMesh);

    curbColliders.push({
      minX: mx - sx * 0.5,
      maxX: mx + sx * 0.5,
      minZ: mz - sz * 0.5,
      maxZ: mz + sz * 0.5,
    });
  };

  // Stone bench alcove paving pads (shared between 3D meshes and onSchoolyardPavement check)
  const BENCH_PADS = [
    // Pad 1: West side of main spine walkway, facing East (+X)
    { minX: -4.75, maxX: -2.65, minZ: -4.75, maxZ: -1.55, useBranchMat: false },
    // Pad 2: East pocket between Central Plaza & Kutubxona walkway, facing West (-X)
    { minX: 2.65, maxX: 5.25, minZ: -18.55, maxZ: -15.6, useBranchMat: false },
    // Pad 3: North side of Sport Zali branch walkway, facing South (+Z)
    { minX: -13.2, maxX: -9.8, minZ: -14.35, maxZ: -12.55, useBranchMat: true },
    // Pad 4: South side of Oshxona branch walkway, facing North (-Z)
    { minX: 9.8, maxX: 13.2, minZ: -4.05, maxZ: -2.2, useBranchMat: true },
  ] as const;

  for (const pad of BENCH_PADS) {
    const pw = pad.maxX - pad.minX;
    const pd = pad.maxZ - pad.minZ;
    const padMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(pw, 0.06, pd)),
      pad.useBranchMat ? branchPaverMat : paverMat
    );
    padMesh.position.set((pad.minX + pad.maxX) * 0.5, 0.01, (pad.minZ + pad.maxZ) * 0.5);
    padMesh.receiveShadow = true;
    group.add(padMesh);
  }

  // Main spine walkway West & East edges (leaving gate at z=1.2, branch intersections & bench alcoves open)
  addWalkwayCurb(-2.8, -26.2, -2.8, -15.75);
  addWalkwayCurb(-2.8, -5.25, -2.8, -4.75);
  addWalkwayCurb(-2.8, -1.55, -2.8, 1.05);
  addWalkwayCurb(2.8, -26.2, 2.8, -22.6);
  addWalkwayCurb(2.8, -3.9, 2.8, 1.05);

  // Bench Pad 1 back & side curbs (open toward main walkway)
  addWalkwayCurb(-4.75, -4.75, -4.75, -1.55);
  addWalkwayCurb(-4.75, -4.75, -2.8, -4.75);
  addWalkwayCurb(-4.75, -1.55, -2.8, -1.55);

  // Central Plaza edges bordering grass lawns
  addWalkwayCurb(-5.25, -15.75, -2.8, -15.75);
  addWalkwayCurb(-5.25, -5.25, -2.8, -5.25);
  addWalkwayCurb(-5.25, -15.75, -5.25, -12.7);
  addWalkwayCurb(-5.25, -8.3, -5.25, -5.25);
  addWalkwayCurb(5.25, -18.4, 5.25, -8.1); // Continues along Bench Pad 2 East back edge

  // Sport Zali branch walkway curbs (leaves gym entrance at x=-21.9 & Bench Pad 3 open)
  addWalkwayCurb(-21.8, -12.7, -13.2, -12.7);
  addWalkwayCurb(-9.8, -12.7, -5.25, -12.7);
  addWalkwayCurb(-21.8, -8.3, -5.25, -8.3);

  // Bench Pad 3 back & side curbs (open toward Sport Zali walkway)
  addWalkwayCurb(-13.2, -14.35, -9.8, -14.35);
  addWalkwayCurb(-13.2, -14.35, -13.2, -12.7);
  addWalkwayCurb(-9.8, -14.35, -9.8, -12.7);

  // Kutubxona branch walkway curbs (leaves library entrance at x=21.7 & Bench Pad 2 open)
  addWalkwayCurb(2.8, -22.6, 21.6, -22.6);
  addWalkwayCurb(5.25, -18.4, 21.6, -18.4);

  // Oshxona branch walkway curbs (leaves cafeteria entrance at x=21.7 & Bench Pad 4 open)
  addWalkwayCurb(5.25, -8.1, 21.6, -8.1);
  addWalkwayCurb(2.8, -3.9, 9.8, -3.9);
  addWalkwayCurb(13.2, -3.9, 21.6, -3.9);

  // Bench Pad 4 back & side curbs (open toward Oshxona walkway)
  addWalkwayCurb(9.8, -2.2, 13.2, -2.2);
  addWalkwayCurb(9.8, -3.9, 9.8, -2.2);
  addWalkwayCurb(13.2, -3.9, 13.2, -2.2);

  // Wide North Sidewalk & Waiting Plaza (z = 1.2 .. 9.7 = 8.5 units) + South Sidewalk (z = 25.7 .. 30.9)
  const northSidewalkDepth = ROAD_NORTH_EDGE - FENCE_FRONT_Z;
  const northSidewalk = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(148, 0.1, northSidewalkDepth)),
    concreteMat
  );
  northSidewalk.position.set(0, 0.03, FENCE_FRONT_Z + northSidewalkDepth * 0.5);
  northSidewalk.receiveShadow = true;
  group.add(northSidewalk);

  const gatePadTex = trackTex(createPaverTexture(maxAnisotropy));
  gatePadTex.repeat.set(2, 2.5);
  const gatePadMat = trackMat(
    new THREE.MeshStandardMaterial({ map: gatePadTex, roughness: 0.78, metalness: 0.04 })
  );
  const gateApproachPad = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.8, 0.08, northSidewalkDepth + 0.12)),
    gatePadMat
  );
  gateApproachPad.position.set(0, 0.048, FENCE_FRONT_Z + northSidewalkDepth * 0.5 - 0.04);
  gateApproachPad.receiveShadow = true;
  group.add(gateApproachPad);

  const northCurb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(148, 0.12, 0.22)), curbMat);
  northCurb.position.set(0, 0.04, ROAD_NORTH_EDGE - 0.05);
  northCurb.receiveShadow = true;
  group.add(northCurb);

  const southSidewalkDepth = 5.2;
  const southSidewalk = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(148, 0.1, southSidewalkDepth)),
    concreteMat
  );
  southSidewalk.position.set(0, 0.03, ROAD_SOUTH_EDGE + southSidewalkDepth * 0.5);
  southSidewalk.receiveShadow = true;
  group.add(southSidewalk);

  const southCrosswalkPad = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.8, 0.08, southSidewalkDepth - 0.1)),
    paverMat
  );
  southCrosswalkPad.position.set(0, 0.048, ROAD_SOUTH_EDGE + southSidewalkDepth * 0.5);
  southCrosswalkPad.receiveShadow = true;
  group.add(southCrosswalkPad);

  const southCurb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(148, 0.12, 0.22)), curbMat);
  southCurb.position.set(0, 0.04, ROAD_SOUTH_EDGE + 0.05);
  southCurb.receiveShadow = true;
  group.add(southCurb);

  // East-West 4-Lane Asphalt Avenue (z = 5.2 .. 21.2, width = 16.0)
  const roadMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(152, ROAD_WIDTH)), asphaltMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.005, ROAD_CENTER_Z);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // Double Yellow Center Line along z = ROAD_CENTER_Z (broken across zebra crosswalk)
  const yellowStripGeo = trackGeo(new THREE.PlaneGeometry(66, 0.14));
  [-36.2, 36.2].forEach((cx) => {
    [-0.14, 0.14].forEach((dz) => {
      const yLine = new THREE.Mesh(yellowStripGeo, yellowLineMat);
      yLine.rotation.x = -Math.PI / 2;
      yLine.position.set(cx, 0.02, ROAD_CENTER_Z + dz);
      group.add(yLine);
    });
  });

  // Dashed White Lane Dividers between North 2 lanes (z = -4.0) and South 2 lanes (z = +4.0)
  const dashGeo = trackGeo(new THREE.PlaneGeometry(2.4, 0.16));
  for (let x = -64; x <= 64; x += 5.0) {
    if (Math.abs(x) < 4.2) continue;
    [-4.0, 4.0].forEach((laneOffset) => {
      const dash = new THREE.Mesh(dashGeo, roadLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, 0.02, ROAD_CENTER_Z + laneOffset);
      group.add(dash);
    });
  }

  // Zebra Crosswalk across all 4 lanes (centered at x = 0, length = 15.2)
  const zebraGeo = trackGeo(new THREE.PlaneGeometry(0.62, ROAD_WIDTH - 0.8));
  const zebraXs = [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0];
  zebraXs.forEach((zx) => {
    const stripe = new THREE.Mesh(zebraGeo, roadLineMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(zx, 0.022, ROAD_CENTER_Z);
    stripe.receiveShadow = true;
    group.add(stripe);
  });

  // White Vehicle Stop Lines spanning both lanes of each direction (at x = ±4.6)
  const stopLineGeo = trackGeo(new THREE.PlaneGeometry(0.4, 7.2));
  const stopEast = new THREE.Mesh(stopLineGeo, roadLineMat);
  stopEast.rotation.x = -Math.PI / 2;
  stopEast.position.set(-STOP_LINE_X, 0.022, ROAD_CENTER_Z + 4.0);
  group.add(stopEast);

  const stopWest = new THREE.Mesh(stopLineGeo, roadLineMat);
  stopWest.rotation.x = -Math.PI / 2;
  stopWest.position.set(STOP_LINE_X, 0.022, ROAD_CENTER_Z - 4.0);
  group.add(stopWest);

  // =========================================================================
  // 2. FOUR DISTINCT 3D CAMPUS BUILDINGS WITH ANIMATED ENTRANCE DOORS
  // =========================================================================
  interface CampusDoorPortal {
    id: CampusBuildingId;
    x: number;
    z: number;
    radius: number;
    doorLeft: THREE.Group;
    doorRight: THREE.Group;
    ring: THREE.Mesh;
    disc: THREE.Mesh;
  }

  const portals: CampusDoorPortal[] = [];

  const addPortalPadAndDoors = (
    parent: THREE.Group,
    doorLocalZ: number,
    worldTriggerX: number,
    worldTriggerZ: number,
    accentHex: string,
    accentHexNum: number,
    signTitle: string,
    signSub: string,
    iconKind: SignboardIconKind,
    signLocalY: number,
    id: CampusBuildingId
  ) => {
    // Portico step & canopy
    const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 0.14, 1.6)), curbMat);
    step.position.set(0, 0.07, doorLocalZ + 0.55);
    step.receiveShadow = true;
    parent.add(step);

    const canopy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 0.28, 2.0)),
      trackMat(new THREE.MeshStandardMaterial({ color: accentHexNum, roughness: 0.45 }))
    );
    canopy.position.set(0, 4.15, doorLocalZ + 0.65);
    canopy.castShadow = castShadow;
    parent.add(canopy);

    const signTex = trackTex(
      createSignboardTexture(signTitle, signSub, accentHex, maxAnisotropy, iconKind)
    );
    const signMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.8, 1.15, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.34, metalness: 0.06 }))
    );
    signMesh.position.set(0, signLocalY, doorLocalZ + 0.72);
    signMesh.castShadow = castShadow;
    parent.add(signMesh);

    const buildLeaf = (side: -1 | 1) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 1.65, 0.14, doorLocalZ + 0.04);
      const lx = -side * 0.8;
      const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 3.3, 0.1)), steelMat);
      frame.position.set(lx, 1.65, 0);
      pivot.add(frame);
      const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.24, 2.55, 0.13)), glassMat);
      pane.position.set(lx, 1.78, 0);
      pivot.add(pane);
      parent.add(pivot);
      return pivot;
    };

    const doorLeft = buildLeaf(-1);
    const doorRight = buildLeaf(1);

    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.65, 0.1, 12, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: accentHexNum,
          emissive: accentHexNum,
          emissiveIntensity: 0.55,
          roughness: 0.25,
          metalness: 0.35,
        })
      )
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(worldTriggerX, 0.085, worldTriggerZ);
    group.add(ring);

    const disc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.58, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: accentHexNum,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        })
      )
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(worldTriggerX, 0.04, worldTriggerZ);
    group.add(disc);

    portals.push({
      id,
      x: worldTriggerX,
      z: worldTriggerZ,
      radius: 2.3,
      doorLeft,
      doorRight,
      ring,
      disc,
    });
  };

  // --- BUILDING 1: ASOSIY MAKTAB BINOSI (Center-North, z = -29.8) ---
  const schoolBuilding = new THREE.Group();
  schoolBuilding.position.set(0, 0, -29.8);
  group.add(schoolBuilding);

  const mainSchoolBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(30, 9.2, 6.4)),
    schoolWallMat
  );
  mainSchoolBody.position.set(0, 4.6, 0);
  mainSchoolBody.castShadow = castShadow;
  mainSchoolBody.receiveShadow = true;
  schoolBuilding.add(mainSchoolBody);

  const mainSchoolPlinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(30.5, 0.85, 6.6)),
    schoolTrimMat
  );
  mainSchoolPlinth.position.set(0, 0.425, 0);
  schoolBuilding.add(mainSchoolPlinth);

  const mainSchoolRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(31.4, 0.72, 7.2)),
    schoolRoofMat
  );
  mainSchoolRoof.position.set(0, 9.56, 0.15);
  mainSchoolRoof.castShadow = castShadow;
  schoolBuilding.add(mainSchoolRoof);

  // Central pediment & school clock crest
  const schoolPediment = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(9.2, 2.2, 2.2)),
    schoolWallMat
  );
  schoolPediment.position.set(0, 10.6, 2.25);
  schoolPediment.castShadow = castShadow;
  schoolBuilding.add(schoolPediment);

  const schoolPedimentCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(9.8, 0.42, 2.5)),
    schoolRoofMat
  );
  schoolPedimentCap.position.set(0, 11.85, 2.25);
  schoolBuilding.add(schoolPedimentCap);

  const clockRim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 20)),
    schoolTrimMat
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0, 10.7, 3.36);
  schoolBuilding.add(clockRim);

  const clockFace = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.7, 0.7, 0.18, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }))
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 10.7, 3.38);
  schoolBuilding.add(clockFace);

  // 3 rows of classroom windows on Asosiy Maktab
  [-11.8, -7.8, -4.0, 4.0, 7.8, 11.8].forEach((wx) => {
    [2.35, 5.15, 7.75].forEach((wy) => {
      const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 1.55, 0.16)), windowFrameMat);
      frame.position.set(wx, wy, 3.22);
      schoolBuilding.add(frame);
      const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 1.25, 0.19)), glassMat);
      pane.position.set(wx, wy, 3.24);
      schoolBuilding.add(pane);
    });
  });

  [-2.35, 2.35].forEach((px) => {
    const col = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 4.1, 12)),
      schoolWallMat
    );
    col.position.set(px, 2.05, 4.05);
    col.castShadow = castShadow;
    schoolBuilding.add(col);
  });

  addPortalPadAndDoors(
    schoolBuilding,
    3.2,
    0,
    -24.4,
    '#2563EB',
    0x2563eb,
    'ASOSIY MAKTAB',
    'SINFLARGA KIRISH',
    'school',
    5.15,
    'school'
  );
  colliders.push({ minX: -15.4, maxX: 15.4, minZ: -33.2, maxZ: -26.3 });

  // --- BUILDING 2: SPORT ZALI BINOSI (West Wing, x = -26.5, z = -10.5) ---
  const gymBuilding = new THREE.Group();
  gymBuilding.position.set(-26.5, 0, -10.5);
  gymBuilding.rotation.y = Math.PI / 2;
  group.add(gymBuilding);

  const gymWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.64, metalness: 0.04 })
  );
  const gymBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.14 })
  );
  const gymAccentMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.46, metalness: 0.06 })
  );

  const gymBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.5, 6.4, 8.5)), gymWallMat);
  gymBody.position.set(0, 3.2, 0);
  gymBody.castShadow = castShadow;
  gymBody.receiveShadow = true;
  gymBuilding.add(gymBody);

  const gymPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.9, 0.85, 8.8)), gymBlueMat);
  gymPlinth.position.set(0, 0.425, 0);
  gymBuilding.add(gymPlinth);

  // Sporty barrel/curved roof crown
  const gymRoofCrown = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(4.4, 4.4, 14.8, 16, 1, false, 0, Math.PI)),
    gymBlueMat
  );
  gymRoofCrown.rotation.z = Math.PI / 2;
  gymRoofCrown.rotation.y = Math.PI / 2;
  gymRoofCrown.scale.set(1, 0.48, 1);
  gymRoofCrown.position.set(0, 6.4, 0);
  gymRoofCrown.castShadow = castShadow;
  gymBuilding.add(gymRoofCrown);

  // Sporty orange stripe & tall clerestory windows
  const gymStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.65, 0.34, 8.65)), gymAccentMat);
  gymStripe.position.set(0, 3.9, 0);
  gymBuilding.add(gymStripe);

  [-5.2, 5.2].forEach((wx) => {
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 2.2, 0.18)), gymBlueMat);
    frame.position.set(wx, 2.4, 4.26);
    gymBuilding.add(frame);
    const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.25, 1.85, 0.21)), glassMat);
    pane.position.set(wx, 2.4, 4.28);
    gymBuilding.add(pane);
  });

  // Decorative basketball emblem on roof gable
  const hoopBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.5, 1.0, 0.12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }))
  );
  hoopBoard.position.set(0, 7.25, 4.28);
  gymBuilding.add(hoopBoard);
  const hoopRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.05, 8, 18)), gymAccentMat);
  hoopRim.rotation.x = Math.PI / 2;
  hoopRim.position.set(0, 6.95, 4.55);
  gymBuilding.add(hoopRim);

  addPortalPadAndDoors(
    gymBuilding,
    4.25,
    -20.0,
    -10.5,
    '#0284C7',
    0x0284c7,
    'SPORT ZALI',
    'JISMONIY TARBIYA',
    'sport',
    5.15,
    'gym'
  );
  colliders.push({ minX: -31.0, maxX: -21.9, minZ: -18.0, maxZ: -3.0 });

  // --- BUILDING 3: KUTUBXONA BINOSI (East-North, x = 26.5, z = -20.5) ---
  const libraryBuilding = new THREE.Group();
  libraryBuilding.position.set(26.5, 0, -20.5);
  libraryBuilding.rotation.y = -Math.PI / 2;
  group.add(libraryBuilding);

  const libWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72, metalness: 0.02 })
  );
  const libBrickMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.62, metalness: 0.05 })
  );
  const libRoofMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.56, metalness: 0.08 })
  );
  const libWarmGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.38,
      roughness: 0.2,
    })
  );

  const libBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.5, 6.2, 8.0)), libWallMat);
  libBody.position.set(0, 3.1, 0);
  libBody.castShadow = castShadow;
  libBody.receiveShadow = true;
  libraryBuilding.add(libBody);

  const libPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.9, 0.8, 8.3)), libBrickMat);
  libPlinth.position.set(0, 0.4, 0);
  libraryBuilding.add(libPlinth);

  const libRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(8.6, 2.6, 4)), libRoofMat);
  libRoof.rotation.y = Math.PI / 4;
  libRoof.scale.set(1.25, 1, 0.85);
  libRoof.position.set(0, 7.5, 0);
  libRoof.castShadow = castShadow;
  libraryBuilding.add(libRoof);

  [-4.4, 4.4].forEach((wx) => {
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 2.8, 0.16)), libRoofMat);
    frame.position.set(wx, 2.85, 4.02);
    libraryBuilding.add(frame);
    const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.78, 2.45, 0.19)), libWarmGlassMat);
    pane.position.set(wx, 2.85, 4.04);
    libraryBuilding.add(pane);
  });

  [-2.2, 2.2].forEach((px) => {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.25, 4.0, 12)), libBrickMat);
    col.position.set(px, 2.0, 4.75);
    col.castShadow = castShadow;
    libraryBuilding.add(col);
  });

  addPortalPadAndDoors(
    libraryBuilding,
    4.0,
    20.2,
    -20.5,
    '#B45309',
    0xb45309,
    'KUTUBXONA',
    'KITOBLAR OLAMI',
    'library',
    5.15,
    'library'
  );
  colliders.push({ minX: 22.1, maxX: 30.8, minZ: -27.0, maxZ: -14.0 });

  // --- BUILDING 4: MAKTAB OSHXONASI BINOSI (East-South, x = 26.5, z = -6.0) ---
  const cafeBuilding = new THREE.Group();
  cafeBuilding.position.set(26.5, 0, -6.0);
  cafeBuilding.rotation.y = -Math.PI / 2;
  group.add(cafeBuilding);

  const cafeWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.72, metalness: 0.02 })
  );
  const cafeOrangeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.44, metalness: 0.08 })
  );
  const cafeRoofMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.54, metalness: 0.1 })
  );

  const cafeBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.0, 5.6, 8.0)), cafeWallMat);
  cafeBody.position.set(0, 2.8, 0);
  cafeBody.castShadow = castShadow;
  cafeBody.receiveShadow = true;
  cafeBuilding.add(cafeBody);

  const cafePlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.4, 0.78, 8.3)), cafeOrangeMat);
  cafePlinth.position.set(0, 0.39, 0);
  cafeBuilding.add(cafePlinth);

  const cafeRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.8, 0.58, 8.7)), cafeRoofMat);
  cafeRoof.position.set(0, 5.88, 0);
  cafeRoof.castShadow = castShadow;
  cafeBuilding.add(cafeRoof);

  // Striped cafe awning across the front facade windows
  const extAwningTex = trackTex(createAwningTexture(maxAnisotropy));
  const extAwningMat = trackMat(new THREE.MeshStandardMaterial({ map: extAwningTex, roughness: 0.52 }));
  [-4.1, 4.1].forEach((wx) => {
    const winFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 2.1, 0.16)), cafeRoofMat);
    winFrame.position.set(wx, 2.35, 4.02);
    cafeBuilding.add(winFrame);
    const winGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.08, 1.78, 0.19)), glassMat);
    winGlass.position.set(wx, 2.35, 4.04);
    cafeBuilding.add(winGlass);

    const sideAwning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 0.18, 1.1)), extAwningMat);
    sideAwning.position.set(wx, 3.55, 4.42);
    sideAwning.rotation.x = 0.28;
    cafeBuilding.add(sideAwning);
  });

  addPortalPadAndDoors(
    cafeBuilding,
    4.0,
    20.2,
    -6.0,
    '#EA580C',
    0xea580c,
    'MAKTAB OSHXONASI',
    'SOG‘LOM TAOMLAR',
    'cafeteria',
    5.0,
    'cafeteria'
  );
  colliders.push({ minX: 22.1, maxX: 30.8, minZ: -12.3, maxZ: 0.3 });

  const exitTrigger = { x: 0, z: -24.4, radius: 2.3 };
  const buildingTriggers: CourtyardBuildingTrigger[] = portals.map((p) => ({
    id: p.id,
    x: p.x,
    z: p.z,
    radius: p.radius,
  }));

  // =========================================================================
  // 3. COMPOSITE CAMPUS TREES, BENCHES, LAMP POSTS & PERIMETER FENCE
  // =========================================================================
  const addTree = (x: number, z: number, scale = 1, addCollider = true) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 2.2, 8)), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = castShadow;
    tree.add(trunk);

    const crownMain = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(1.45, 1)), foliageDarkMat);
    crownMain.position.set(0, 2.95, 0);
    crownMain.castShadow = castShadow;
    tree.add(crownMain);

    const crownTop = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(1.05, 1)), foliageLightMat);
    crownTop.position.set(0.35, 3.75, 0.2);
    crownTop.castShadow = castShadow;
    tree.add(crownTop);

    const crownSide = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.95, 1)), foliageLightMat);
    crownSide.position.set(-0.55, 2.75, -0.35);
    crownSide.castShadow = castShadow;
    tree.add(crownSide);

    group.add(tree);
    if (addCollider) {
      colliders.push({
        minX: x - 0.65 * scale,
        maxX: x + 0.65 * scale,
        minZ: z - 0.65 * scale,
        maxZ: z + 0.65 * scale,
      });
    }
  };

  // Campus trees neatly framing lawns & corners (inside enclosed perimeter, clear of walkways & buildings)
  addTree(-14.5, -22.5, 1.1);
  addTree(14.5, -26.5, 1.08);
  addTree(-14.8, -2.5, 1.1);
  addTree(-9.8, -1.6, 1.0);
  addTree(9.8, -1.6, 1.0);
  addTree(14.8, -13.2, 1.05);
  addTree(-28.5, -0.5, 0.95);
  addTree(-28.5, -24.5, 1.15);
  addTree(28.5, -29.8, 1.1);

  // Roadside South park backdrop trees
  [-28, -18, -8, 8, 18, 28].forEach((tx, idx) => {
    addTree(tx, ROAD_SOUTH_EDGE + 5.8 + (idx % 2) * 2.2, 1.15, false);
  });

  // Flower bushes near main school & inside front campus lawn
  [-9.5, -5.8, 5.8, 9.5].forEach((bx, i) => {
    const bush = new THREE.Group();
    bush.position.set(bx, 0, -24.8);
    const shrub = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.72, 1)), foliageLightMat);
    shrub.position.y = 0.52;
    shrub.castShadow = castShadow;
    bush.add(shrub);
    const bloomMat = i % 2 === 0 ? flowerPinkMat : flowerGoldMat;
    [
      [-0.28, 0.88, 0.32],
      [0.3, 0.82, 0.25],
      [0.05, 1.04, -0.15],
    ].forEach(([fx, fy, fz]) => {
      const fl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 8, 8)), bloomMat);
      fl.position.set(fx, fy, fz);
      bush.add(fl);
    });
    group.add(bush);
    colliders.push({ minX: bx - 0.78, maxX: bx + 0.78, minZ: -25.6, maxZ: -24.0 });
  });

  // Colorful Stylized 3D Flowers & Flowerbeds across campus grass lawns
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.035, 0.34, 6));
  const leafGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.03, 0.07));
  const tulipCupGeo = trackGeo(new THREE.CylinderGeometry(0.115, 0.055, 0.18, 6));
  const daisyCenterGeo = trackGeo(new THREE.SphereGeometry(0.065, 8, 6));
  const daisyPetalGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.14, 0.04, 7));
  const blossomHeadGeo = trackGeo(new THREE.DodecahedronGeometry(0.125, 0));
  const soilBedGeo = trackGeo(new THREE.CylinderGeometry(0.85, 0.96, 0.08, 10));

  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75, metalness: 0.02 })
  );
  const soilBedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.94, metalness: 0.0 })
  );
  const tulipRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.44, metalness: 0.02 })
  );
  const daisyWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.42, metalness: 0.02 })
  );
  const blossomPurpleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.46, metalness: 0.02 })
  );

  type FlowerKind = 'tulip' | 'daisy' | 'pink' | 'purple';

  const addFlower = (fx: number, fz: number, kind: FlowerKind, scale = 1) => {
    const fl = new THREE.Group();
    fl.position.set(fx, 0, fz);
    fl.scale.setScalar(scale);

    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = 0.17;
    stem.castShadow = castShadow;
    fl.add(stem);

    const leafL = new THREE.Mesh(leafGeo, stemMat);
    leafL.position.set(-0.07, 0.13, 0);
    leafL.rotation.z = 0.45;
    fl.add(leafL);

    const leafR = new THREE.Mesh(leafGeo, stemMat);
    leafR.position.set(0.07, 0.18, 0.02);
    leafR.rotation.z = -0.42;
    fl.add(leafR);

    if (kind === 'tulip') {
      const cup = new THREE.Mesh(tulipCupGeo, tulipRedMat);
      cup.position.y = 0.4;
      cup.castShadow = castShadow;
      fl.add(cup);
    } else if (kind === 'daisy') {
      const petals = new THREE.Mesh(daisyPetalGeo, daisyWhiteMat);
      petals.position.y = 0.35;
      petals.castShadow = castShadow;
      fl.add(petals);
      const core = new THREE.Mesh(daisyCenterGeo, flowerGoldMat);
      core.position.y = 0.38;
      fl.add(core);
    } else {
      const bloom = new THREE.Mesh(
        blossomHeadGeo,
        kind === 'pink' ? flowerPinkMat : blossomPurpleMat
      );
      bloom.position.y = 0.38;
      bloom.castShadow = castShadow;
      fl.add(bloom);
    }

    group.add(fl);
  };

  // Small raised soil flowerbeds anchoring clusters on main lawns
  [
    [-7.0, -3.9],
    [6.6, -2.2],
    [8.7, -11.0],
    [-7.0, -18.8],
    [12.8, -24.7],
    [-12.4, -5.7],
  ].forEach(([bx, bz]) => {
    const bed = new THREE.Mesh(soilBedGeo, soilBedMat);
    bed.position.set(bx, 0.03, bz);
    bed.receiveShadow = true;
    group.add(bed);
  });

  // Scatter 36 colorful 3D flowers across campus lawns
  const campusFlowers: [number, number, FlowerKind, number][] = [
    // South-West front lawn
    [-6.7, -3.6, 'tulip', 1.1],
    [-7.3, -4.1, 'daisy', 1.05],
    [-6.5, -4.3, 'pink', 1.0],
    [-7.4, -3.5, 'purple', 0.95],
    [-12.1, -5.4, 'tulip', 1.1],
    [-12.8, -5.9, 'pink', 1.05],
    [-11.9, -6.1, 'daisy', 1.0],
    [-17.8, -1.6, 'purple', 1.1],
    [-18.5, -2.2, 'daisy', 1.05],
    [-8.2, -0.5, 'tulip', 1.0],
    // South-East front lawn
    [6.3, -1.9, 'tulip', 1.1],
    [7.0, -2.4, 'pink', 1.05],
    [6.1, -2.6, 'daisy', 1.0],
    [6.9, -1.8, 'purple', 0.95],
    [15.2, -1.8, 'daisy', 1.1],
    [16.0, -1.3, 'tulip', 1.05],
    [14.7, -2.4, 'pink', 1.0],
    [18.2, -2.1, 'purple', 1.05],
    // East-Mid lawn (between Library & Cafeteria walkways)
    [8.4, -10.7, 'tulip', 1.1],
    [9.1, -11.3, 'daisy', 1.05],
    [8.3, -11.5, 'purple', 1.0],
    [8.1, -15.6, 'pink', 1.05],
    [8.9, -16.2, 'tulip', 1.1],
    [18.0, -10.8, 'daisy', 1.05],
    [18.6, -15.4, 'pink', 1.05],
    // North-West lawn
    [-6.6, -18.5, 'pink', 1.1],
    [-7.3, -19.1, 'tulip', 1.05],
    [-6.8, -19.3, 'daisy', 1.0],
    [-11.5, -17.2, 'purple', 1.1],
    [-12.2, -16.6, 'daisy', 1.05],
    [-18.0, -21.0, 'tulip', 1.05],
    // North-East lawn
    [12.5, -24.4, 'tulip', 1.1],
    [13.2, -25.0, 'pink', 1.05],
    [12.4, -25.1, 'daisy', 1.0],
    [7.6, -23.9, 'purple', 1.05],
    [18.0, -24.9, 'daisy', 1.1],
  ];
  campusFlowers.forEach(([fx, fz, kind, sc]) => addFlower(fx, fz, kind, sc));

  // Campus benches along main & branch walkways (with real SeatAnchor definitions)
  const seats: SeatAnchor[] = [];
  const addBench = (bx: number, bz: number, rotY: number) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, bz);
    bench.rotation.y = rotY;

    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.14, 0.72)), woodMat);
    seat.position.y = 0.56;
    seat.castShadow = castShadow;
    bench.add(seat);

    const backrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.52, 0.12)), woodMat);
    backrest.position.set(0, 0.92, -0.3);
    backrest.rotation.x = -0.14;
    backrest.castShadow = castShadow;
    bench.add(backrest);

    [-1.0, 1.0].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.56, 0.66)), darkMetalMat);
      leg.position.set(lx, 0.28, 0);
      bench.add(leg);
    });
    group.add(bench);
    const halfX = Math.abs(Math.sin(rotY)) > 0.5 ? 0.55 : 1.35;
    const halfZ = Math.abs(Math.sin(rotY)) > 0.5 ? 1.35 : 0.55;
    colliders.push({ minX: bx - halfX, maxX: bx + halfX, minZ: bz - halfZ, maxZ: bz + halfZ });

    const sinY = Math.sin(rotY);
    const cosY = Math.cos(rotY);
    const seatLocalZ = 0.08;
    const standLocalZ = 1.15;
    const idx = seats.length + 1;
    seats.push({
      id: `courtyard_bench_${idx}`,
      kind: 'bench',
      label: 'Skameyka',
      x: bx + seatLocalZ * sinY,
      z: bz + seatLocalZ * cosY,
      seatTopY: 0.63,
      facingYaw: rotY,
      standX: bx + standLocalZ * sinY,
      standZ: bz + standLocalZ * cosY,
      radius: 2.05,
    });
  };

  addBench(-4.0, -3.15, Math.PI / 2);
  addBench(4.45, -17.075, -Math.PI / 2);
  addBench(-11.5, -13.65, 0);
  addBench(11.5, -2.95, Math.PI);

  // Shared additive warm halo texture & material for walkway lamp posts & gate lanterns
  const createRadialGlowTexture = (innerHex: string, midHex: string): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, innerHex);
      grad.addColorStop(0.38, midHex);
      grad.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return trackTex(tex);
  };

  const lampHaloTex = createRadialGlowTexture(
    'rgba(255, 247, 194, 0.95)',
    'rgba(251, 191, 36, 0.42)'
  );
  const lampHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: lampHaloTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    })
  );

  // Decorative campus lamp posts flanking the main walkway & plaza corners
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 0.08,
      roughness: 0.2,
    })
  );
  [
    [-3.6, -1.2],
    [3.6, -1.2],
    [-5.6, -5.8],
    [5.6, -5.8],
    [-5.6, -15.4],
    [5.6, -15.4],
  ].forEach(([lx, lz]) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 3.8, 10)), darkMetalMat);
    post.position.y = 1.9;
    post.castShadow = castShadow;
    lamp.add(post);
    const globe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), lampBulbMat);
    globe.position.y = 3.95;
    lamp.add(globe);
    const halo = new THREE.Sprite(lampHaloMat);
    halo.position.y = 3.95;
    halo.scale.set(2.4, 2.4, 1);
    lamp.add(halo);
    group.add(lamp);
    colliders.push({ minX: lx - 0.24, maxX: lx + 0.24, minZ: lz - 0.24, maxZ: lz + 0.24 });
  });

  // =========================================================================
  // 3B. FULL 4-SIDED ENCLOSED PERIMETER FENCE & GRAND SCHOOL GATE (z = FENCE_FRONT_Z)
  // =========================================================================
  const FENCE_BACK_Z = -34.6;
  const FENCE_SIDE_X = 33.6;
  const GATE_PIER_X = 3.45;
  const GATE_HINGE_X = 3.05;

  const fenceCapMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.66, metalness: 0.08 })
  );
  const fenceEmeraldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.24 })
  );
  const fenceGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34, metalness: 0.55 })
  );

  const pillarShaftGeo = trackGeo(new THREE.BoxGeometry(0.48, 1.78, 0.48));
  const pillarCapGeo = trackGeo(new THREE.BoxGeometry(0.6, 0.14, 0.6));
  const pillarPositions: [number, number][] = [];
  const picketMatrices: THREE.Matrix4[] = [];
  const _picketDummy = new THREE.Object3D();

  const addFencePillarAt = (px: number, pz: number) => {
    pillarPositions.push([px, pz]);
  };

  const addFenceRun = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;

    const midX = (x1 + x2) * 0.5;
    const midZ = (z1 + z2) * 0.5;
    const isHorizontalX = Math.abs(dx) >= Math.abs(dz);

    // Low brick/stone base wall + stone coping ledge
    const baseWall = new THREE.Mesh(
      trackGeo(
        new THREE.BoxGeometry(isHorizontalX ? len : 0.34, 0.56, isHorizontalX ? 0.34 : len)
      ),
      fenceBrickMat
    );
    baseWall.position.set(midX, 0.28, midZ);
    baseWall.castShadow = castShadow;
    baseWall.receiveShadow = true;
    group.add(baseWall);

    const coping = new THREE.Mesh(
      trackGeo(
        new THREE.BoxGeometry(isHorizontalX ? len + 0.06 : 0.42, 0.1, isHorizontalX ? 0.42 : len + 0.06)
      ),
      fenceCapMat
    );
    coping.position.set(midX, 0.6, midZ);
    group.add(coping);

    // Top, emerald-accent, and bottom metal rails
    const railLow = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isHorizontalX ? len : 0.09, 0.08, isHorizontalX ? 0.09 : len)),
      darkMetalMat
    );
    railLow.position.set(midX, 0.82, midZ);
    group.add(railLow);

    const railAccent = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isHorizontalX ? len : 0.11, 0.09, isHorizontalX ? 0.11 : len)),
      fenceEmeraldMat
    );
    railAccent.position.set(midX, 1.46, midZ);
    group.add(railAccent);

    const railTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isHorizontalX ? len : 0.09, 0.08, isHorizontalX ? 0.09 : len)),
      darkMetalMat
    );
    railTop.position.set(midX, 1.62, midZ);
    group.add(railTop);

    // Periodic brick/stone pillars (~4.2m apart)
    const spanCount = Math.max(1, Math.round(len / 4.2));
    for (let i = 0; i <= spanCount; i++) {
      const t = i / spanCount;
      addFencePillarAt(x1 + dx * t, z1 + dz * t);
    }

    // Vertical wrought-iron pickets along the run
    const ux = dx / len;
    const uz = dz / len;
    const step = 0.38;
    for (let d = 0.42; d <= len - 0.42; d += step) {
      _picketDummy.position.set(x1 + ux * d, 1.15, z1 + uz * d);
      _picketDummy.rotation.set(0, 0, 0);
      _picketDummy.scale.set(1, 1, 1);
      _picketDummy.updateMatrix();
      picketMatrices.push(_picketDummy.matrix.clone());
    }
  };

  // Build all 4 enclosed perimeter sides (leaving central opening at Front Gate x = -3.45 .. +3.45)
  addFenceRun(-FENCE_SIDE_X, FENCE_FRONT_Z, -GATE_PIER_X, FENCE_FRONT_Z);
  addFenceRun(GATE_PIER_X, FENCE_FRONT_Z, FENCE_SIDE_X, FENCE_FRONT_Z);
  addFenceRun(-FENCE_SIDE_X, FENCE_BACK_Z, -FENCE_SIDE_X, FENCE_FRONT_Z);
  addFenceRun(FENCE_SIDE_X, FENCE_BACK_Z, FENCE_SIDE_X, FENCE_FRONT_Z);
  addFenceRun(-FENCE_SIDE_X, FENCE_BACK_Z, FENCE_SIDE_X, FENCE_BACK_Z);

  // Deduplicate corner/shared fence pillars and render cleanly via InstancedMesh
  const uniquePillars: [number, number][] = [];
  for (let i = 0; i < pillarPositions.length; i++) {
    const [px, pz] = pillarPositions[i];
    if (Math.abs(pz - FENCE_FRONT_Z) < 0.05 && Math.abs(Math.abs(px) - GATE_PIER_X) < 0.05) {
      continue;
    }
    const already = uniquePillars.some(
      ([ux, uz]) => Math.hypot(ux - px, uz - pz) < 0.25
    );
    if (!already) uniquePillars.push([px, pz]);
  }

  if (uniquePillars.length > 0) {
    const pillarInst = new THREE.InstancedMesh(pillarShaftGeo, fenceBrickMat, uniquePillars.length);
    const capInst = new THREE.InstancedMesh(pillarCapGeo, schoolTrimMat, uniquePillars.length);
    pillarInst.castShadow = castShadow;
    pillarInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < uniquePillars.length; i++) {
      const [px, pz] = uniquePillars[i];
      dummy.position.set(px, 0.89, pz);
      dummy.updateMatrix();
      pillarInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(px, 1.84, pz);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    }
    pillarInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    pillarInst.computeBoundingSphere();
    capInst.computeBoundingSphere();
    group.add(pillarInst);
    group.add(capInst);
    instancedMeshes.push(pillarInst, capInst);
  }

  if (picketMatrices.length > 0) {
    const picketGeo = trackGeo(new THREE.BoxGeometry(0.055, 1.0, 0.055));
    const picketInst = new THREE.InstancedMesh(picketGeo, darkMetalMat, picketMatrices.length);
    for (let i = 0; i < picketMatrices.length; i++) {
      picketInst.setMatrixAt(i, picketMatrices[i]);
    }
    picketInst.instanceMatrix.needsUpdate = true;
    picketInst.computeBoundingSphere();
    group.add(picketInst);
    instancedMeshes.push(picketInst);
  }

  // Continuous Fence Colliders along all 4 perimeter sides (leaving central front gate wide open!)
  colliders.push(
    { minX: -FENCE_SIDE_X - 0.35, maxX: -GATE_HINGE_X, minZ: FENCE_FRONT_Z - 0.3, maxZ: FENCE_FRONT_Z + 0.3 },
    { minX: GATE_HINGE_X, maxX: FENCE_SIDE_X + 0.35, minZ: FENCE_FRONT_Z - 0.3, maxZ: FENCE_FRONT_Z + 0.3 },
    { minX: -FENCE_SIDE_X - 0.35, maxX: -FENCE_SIDE_X + 0.35, minZ: FENCE_BACK_Z - 0.35, maxZ: FENCE_FRONT_Z + 0.35 },
    { minX: FENCE_SIDE_X - 0.35, maxX: FENCE_SIDE_X + 0.35, minZ: FENCE_BACK_Z - 0.35, maxZ: FENCE_FRONT_Z + 0.35 },
    { minX: -FENCE_SIDE_X - 0.35, maxX: FENCE_SIDE_X + 0.35, minZ: FENCE_BACK_Z - 0.35, maxZ: FENCE_BACK_Z + 0.35 }
  );

  // =========================================================================
  // 3C. GRAND WELCOME SCHOOL GATE ("MAKTAB DARVOZASI") at x = 0, z = 1.8
  // =========================================================================
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, FENCE_FRONT_Z);
  group.add(gateGroup);

  // Two tall brick & stone gate pillars with warm top lanterns
  [-GATE_PIER_X, GATE_PIER_X].forEach((gx) => {
    const basePlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 0.46, 1.16)), fenceCapMat);
    basePlinth.position.set(gx, 0.23, 0);
    basePlinth.castShadow = castShadow;
    basePlinth.receiveShadow = true;
    gateGroup.add(basePlinth);

    const shaft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 3.35, 0.88)), fenceBrickMat);
    shaft.position.set(gx, 2.13, 0);
    shaft.castShadow = castShadow;
    shaft.receiveShadow = true;
    gateGroup.add(shaft);

    const trimBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 0.22, 0.98)), fenceEmeraldMat);
    trimBand.position.set(gx, 3.35, 0);
    gateGroup.add(trimBand);

    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.24, 1.18)), schoolTrimMat);
    cap.position.set(gx, 3.92, 0);
    cap.castShadow = castShadow;
    gateGroup.add(cap);

    const lanternStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 0.36, 10)), darkMetalMat);
    lanternStem.position.set(gx, 4.22, 0);
    gateGroup.add(lanternStem);

    const lanternGlobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), lampBulbMat);
    lanternGlobe.position.set(gx, 4.54, 0);
    gateGroup.add(lanternGlobe);

    const lanternHalo = new THREE.Sprite(lampHaloMat);
    lanternHalo.position.set(gx, 4.54, 0);
    lanternHalo.scale.set(2.3, 2.3, 1);
    gateGroup.add(lanternHalo);

    const lanternHat = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.2, 8)), darkMetalMat);
    lanternHat.position.set(gx, 4.78, 0);
    gateGroup.add(lanternHat);

    colliders.push({
      minX: gx - 0.56,
      maxX: gx + 0.56,
      minZ: FENCE_FRONT_Z - 0.56,
      maxZ: FENCE_FRONT_Z + 0.56,
    });
  });

  // Overhead arch beam & double-sided crisp Signboard ("3D BILIMLAR MAKTABI")
  const archSpanWidth = GATE_PIER_X * 2 + 0.4;
  const archLowerBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(archSpanWidth, 0.18, 0.34)),
    fenceEmeraldMat
  );
  archLowerBeam.position.set(0, 4.02, 0);
  archLowerBeam.castShadow = castShadow;
  gateGroup.add(archLowerBeam);

  const archUpperBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(archSpanWidth, 0.16, 0.3)),
    darkMetalMat
  );
  archUpperBeam.position.set(0, 5.26, 0);
  gateGroup.add(archUpperBeam);

  const gateSignHousing = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.85, 1.18, 0.24)),
    darkMetalMat
  );
  gateSignHousing.position.set(0, 4.64, 0);
  gateSignHousing.castShadow = castShadow;
  gateGroup.add(gateSignHousing);

  const gateSignTex = trackTex(
    createSignboardTexture(
      '3D BILIMLAR MAKTABI',
      'MAKTAB HOVLISI · XUSH KELIBSIZ!',
      '#16A34A',
      maxAnisotropy,
      'school'
    )
  );
  const gateSignMat = trackMat(
    new THREE.MeshStandardMaterial({ map: gateSignTex, roughness: 0.32, metalness: 0.06 })
  );
  const gateSignPlaneGeo = trackGeo(new THREE.PlaneGeometry(5.55, 1.04));

  const gateSignFront = new THREE.Mesh(gateSignPlaneGeo, gateSignMat);
  gateSignFront.position.set(0, 4.64, 0.13);
  gateGroup.add(gateSignFront);

  const gateSignBack = new THREE.Mesh(gateSignPlaneGeo, gateSignMat);
  gateSignBack.position.set(0, 4.64, -0.13);
  gateSignBack.rotation.y = Math.PI;
  gateGroup.add(gateSignBack);

  const archCrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.28, 0.26)), fenceGoldMat);
  archCrest.position.set(0, 5.46, 0);
  gateGroup.add(archCrest);

  // Two decorative wrought-iron gate wings swung wide open inward (5.6m clear central walkway!)
  const gateWingWidth = 2.45;
  ([-1, 1] as const).forEach((side) => {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * GATE_HINGE_X, 0, 0);
    // Swing cleanly inward (-Z) at 84 degrees so the central spine walkway stays completely open
    wingPivot.rotation.y = -side * (Math.PI * 0.467);
    gateGroup.add(wingPivot);

    const dir = -side; // points from hinge toward center before rotation
    const wingCenterX = dir * (gateWingWidth * 0.5);

    const kickPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(gateWingWidth, 0.62, 0.08)),
      fenceEmeraldMat
    );
    kickPlate.position.set(wingCenterX, 0.42, 0);
    kickPlate.castShadow = castShadow;
    wingPivot.add(kickPlate);

    const topBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(gateWingWidth, 0.09, 0.09)),
      darkMetalMat
    );
    topBar.position.set(wingCenterX, 1.92, 0);
    wingPivot.add(topBar);

    const midBar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(gateWingWidth, 0.07, 0.08)),
      darkMetalMat
    );
    midBar.position.set(wingCenterX, 1.24, 0);
    wingPivot.add(midBar);

    const hingeStile = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.09, 1.96, 0.09)),
      darkMetalMat
    );
    hingeStile.position.set(dir * 0.045, 1.04, 0);
    wingPivot.add(hingeStile);

    const latchStile = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.09, 1.84, 0.09)),
      darkMetalMat
    );
    latchStile.position.set(dir * (gateWingWidth - 0.045), 0.98, 0);
    wingPivot.add(latchStile);

    for (let px = 0.35; px <= gateWingWidth - 0.3; px += 0.34) {
      const bar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.045, 1.32, 0.045)),
        darkMetalMat
      );
      bar.position.set(dir * px, 1.35, 0);
      wingPivot.add(bar);

      const spear = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.14, 6)), fenceGoldMat);
      spear.position.set(dir * px, 2.08, 0);
      wingPivot.add(spear);
    }

    // Collider along the swung-open gate leaf (leaves x = -2.8 .. +2.8 completely clear!)
    const wxMin = side === -1 ? -GATE_HINGE_X - 0.16 : GATE_HINGE_X - 0.32;
    const wxMax = side === -1 ? -GATE_HINGE_X + 0.32 : GATE_HINGE_X + 0.16;
    colliders.push({
      minX: wxMin,
      maxX: wxMax,
      minZ: FENCE_FRONT_Z - gateWingWidth - 0.12,
      maxZ: FENCE_FRONT_Z + 0.12,
    });
  });

  // =========================================================================
  // 4. DEDICATED PEDESTRIAN & TALL CAR GANTRY TRAFFIC LIGHTS ("SVETOFOR")
  // =========================================================================
  const bulbRedOnMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  const bulbYellowOnMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xfacc15,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  const bulbGreenOnMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  const bulbOffMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.2 })
  );

  const pedRedIconTex = trackTex(createPedestrianSignalTexture('stop', maxAnisotropy));
  const pedGreenIconTex = trackTex(createPedestrianSignalTexture('walk', maxAnisotropy));
  const pedRedOnMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pedRedIconTex,
      emissiveMap: pedRedIconTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.15,
      roughness: 0.25,
    })
  );
  const pedGreenOnMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pedGreenIconTex,
      emissiveMap: pedGreenIconTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.15,
      roughness: 0.25,
    })
  );
  const pedIconOffMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.15 })
  );

  const countdownCanvas = document.createElement('canvas');
  countdownCanvas.width = 256;
  countdownCanvas.height = 192;
  const countdownCtx = countdownCanvas.getContext('2d')!;
  const countdownTex = trackTex(new THREE.CanvasTexture(countdownCanvas));
  countdownTex.colorSpace = THREE.SRGBColorSpace;
  countdownTex.anisotropy = maxAnisotropy;
  const countdownMat = trackMat(new THREE.MeshBasicMaterial({ map: countdownTex }));

  let lastCountdownSec = -1;
  let lastCountdownPhase: TrafficLightPhase | null = null;
  const updateCountdownDisplay = (secRaw: number, phase: TrafficLightPhase) => {
    const sec = Math.max(1, secRaw);
    if (sec === lastCountdownSec && phase === lastCountdownPhase) return;
    lastCountdownSec = sec;
    lastCountdownPhase = phase;

    const w = countdownCanvas.width;
    const h = countdownCanvas.height;
    countdownCtx.fillStyle = '#090D16';
    countdownCtx.fillRect(0, 0, w, h);

    const color =
      phase === 'green' ? '#22C55E' : phase === 'yellow' ? '#FACC15' : '#EF4444';
    const glow =
      phase === 'green'
        ? 'rgba(34, 197, 94, 0.5)'
        : phase === 'yellow'
          ? 'rgba(250, 204, 21, 0.5)'
          : 'rgba(239, 68, 68, 0.5)';

    countdownCtx.strokeStyle = color;
    countdownCtx.lineWidth = 6;
    countdownCtx.strokeRect(8, 8, w - 16, h - 16);

    countdownCtx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let gx = 20; gx < w - 16; gx += 14) {
      for (let gy = 20; gy < h - 16; gy += 14) {
        countdownCtx.fillRect(gx, gy, 4, 4);
      }
    }

    countdownCtx.save();
    countdownCtx.fillStyle = color;
    countdownCtx.shadowColor = glow;
    countdownCtx.shadowBlur = 18;
    countdownCtx.font = '900 122px "JetBrains Mono", ui-monospace, monospace';
    countdownCtx.textAlign = 'center';
    countdownCtx.textBaseline = 'middle';
    countdownCtx.fillText(String(sec), w / 2, h / 2 + 4);
    countdownCtx.restore();

    countdownTex.needsUpdate = true;
  };

  interface CarSignalUnit {
    carRed: THREE.Mesh;
    carYellow: THREE.Mesh;
    carGreen: THREE.Mesh;
  }

  interface PedSignalUnit {
    pedRedFront: THREE.Mesh;
    pedRedBack: THREE.Mesh;
    pedGreenFront: THREE.Mesh;
    pedGreenBack: THREE.Mesh;
  }

  const carSignalUnits: CarSignalUnit[] = [];
  const pedSignalUnits: PedSignalUnit[] = [];

  // Dedicated Pedestrian Traffic Lights at zebra corners (y = 2.25, double-sided +Z / -Z so sidewalks always see clearly)
  const addPedestrianSvetofor = (x: number, z: number) => {
    const unit = new THREE.Group();
    unit.position.set(x, 0, z);

    const base = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.3, 12)),
      darkMetalMat
    );
    base.position.y = 0.15;
    unit.add(base);

    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 3.1, 12)), steelMat);
    pole.position.y = 1.55;
    pole.castShadow = castShadow;
    unit.add(pole);

    const pedHead = new THREE.Group();
    pedHead.position.set(0, 2.25, 0);

    const pedBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.96, 0.34)), darkMetalMat);
    pedBox.castShadow = castShadow;
    pedHead.add(pedBox);

    const pedLensGeo = trackGeo(new THREE.PlaneGeometry(0.38, 0.38));

    const pedRedFront = new THREE.Mesh(pedLensGeo, pedRedOnMat);
    pedRedFront.position.set(0, 0.22, 0.176);
    pedHead.add(pedRedFront);

    const pedRedBack = new THREE.Mesh(pedLensGeo, pedRedOnMat);
    pedRedBack.position.set(0, 0.22, -0.176);
    pedRedBack.rotation.y = Math.PI;
    pedHead.add(pedRedBack);

    const pedGreenFront = new THREE.Mesh(pedLensGeo, pedIconOffMat);
    pedGreenFront.position.set(0, -0.22, 0.176);
    pedHead.add(pedGreenFront);

    const pedGreenBack = new THREE.Mesh(pedLensGeo, pedIconOffMat);
    pedGreenBack.position.set(0, -0.22, -0.176);
    pedGreenBack.rotation.y = Math.PI;
    pedHead.add(pedGreenBack);

    // Top glowing LED countdown screen housing
    const ledHousing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.48, 0.32)), darkMetalMat);
    ledHousing.position.set(0, 0.76, 0);
    ledHousing.castShadow = castShadow;
    pedHead.add(ledHousing);

    const ledPlaneGeo = trackGeo(new THREE.PlaneGeometry(0.52, 0.38));
    const ledFront = new THREE.Mesh(ledPlaneGeo, countdownMat);
    ledFront.position.set(0, 0.76, 0.166);
    pedHead.add(ledFront);

    const ledBack = new THREE.Mesh(ledPlaneGeo, countdownMat);
    ledBack.position.set(0, 0.76, -0.166);
    ledBack.rotation.y = Math.PI;
    pedHead.add(ledBack);

    unit.add(pedHead);
    group.add(unit);

    colliders.push({ minX: x - 0.32, maxX: x + 0.32, minZ: z - 0.32, maxZ: z + 0.32 });
    pedSignalUnits.push({ pedRedFront, pedRedBack, pedGreenFront, pedGreenBack });
  };

  // Dedicated Tall Car Traffic Light Gantry Poles extending cleanly across both lanes of each direction (y = 5.75)
  const addCarGantrySvetofor = (
    x: number,
    z: number,
    laneCenterAZ: number,
    laneCenterBZ: number,
    carFaceYaw: number
  ) => {
    const unit = new THREE.Group();
    unit.position.set(x, 0, z);

    const base = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.3, 0.38, 0.46, 12)),
      darkMetalMat
    );
    base.position.y = 0.23;
    unit.add(base);

    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.19, 6.1, 12)), steelMat);
    pole.position.y = 3.05;
    pole.castShadow = castShadow;
    unit.add(pole);

    const zOffsetA = laneCenterAZ - z;
    const zOffsetB = laneCenterBZ - z;
    const farOffset = Math.abs(zOffsetA) >= Math.abs(zOffsetB) ? zOffsetA : zOffsetB;
    const armLen = Math.abs(farOffset) + 0.55;
    const armDir = Math.sign(farOffset) || 1;
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.18, armLen)), darkMetalMat);
    arm.position.set(0, 6.02, armDir * (armLen * 0.5 - 0.15));
    arm.castShadow = castShadow;
    unit.add(arm);

    const visorGeo = trackGeo(new THREE.BoxGeometry(0.38, 0.08, 0.22));
    const lensGeo = trackGeo(new THREE.SphereGeometry(0.15, 12, 12));
    const carBoxGeo = trackGeo(new THREE.BoxGeometry(0.54, 1.48, 0.46));
    const dropStemGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 8));

    [zOffsetA, zOffsetB].forEach((laneZOff) => {
      const dropStem = new THREE.Mesh(dropStemGeo, darkMetalMat);
      dropStem.position.set(0, 5.88, laneZOff);
      unit.add(dropStem);

      const carHead = new THREE.Group();
      carHead.position.set(0, 5.72, laneZOff);
      carHead.rotation.y = carFaceYaw;

      const carBox = new THREE.Mesh(carBoxGeo, darkMetalMat);
      carBox.castShadow = castShadow;
      carHead.add(carBox);

      const carRed = new THREE.Mesh(lensGeo, bulbOffMat);
      carRed.position.set(0, 0.44, 0.2);
      carHead.add(carRed);
      const visorR = new THREE.Mesh(visorGeo, darkMetalMat);
      visorR.position.set(0, 0.62, 0.28);
      carHead.add(visorR);

      const carYellow = new THREE.Mesh(lensGeo, bulbOffMat);
      carYellow.position.set(0, 0, 0.2);
      carHead.add(carYellow);
      const visorY = new THREE.Mesh(visorGeo, darkMetalMat);
      visorY.position.set(0, 0.18, 0.28);
      carHead.add(visorY);

      const carGreen = new THREE.Mesh(lensGeo, bulbGreenOnMat);
      carGreen.position.set(0, -0.44, 0.2);
      carHead.add(carGreen);
      const visorG = new THREE.Mesh(visorGeo, darkMetalMat);
      visorG.position.set(0, -0.26, 0.28);
      carHead.add(visorG);

      unit.add(carHead);
      carSignalUnits.push({ carRed, carYellow, carGreen });
    });

    group.add(unit);
    colliders.push({ minX: x - 0.38, maxX: x + 0.38, minZ: z - 0.38, maxZ: z + 0.38 });
  };

  // Pedestrian lights right at the zebra corners, zero blocking from car gantries
  addPedestrianSvetofor(-2.85, ROAD_NORTH_EDGE - 0.55);
  addPedestrianSvetofor(2.85, ROAD_SOUTH_EDGE + 0.55);

  // Tall Dual-Lane Car Gantries at stop lines (x = -4.6 & +4.6) overhanging both lanes per direction
  addCarGantrySvetofor(-STOP_LINE_X, ROAD_SOUTH_EDGE + 0.65, LANE_Z[3], LANE_Z[2], -Math.PI / 2);
  addCarGantrySvetofor(STOP_LINE_X, ROAD_NORTH_EDGE - 0.65, LANE_Z[0], LANE_Z[1], Math.PI / 2);

  const requestPost = { x: -3.85, z: ROAD_NORTH_EDGE - 1.75, radius: 2.45 };
  const requestPostSouth = { x: -3.65, z: ROAD_SOUTH_EDGE + 1.05, radius: 2.55 };
  const isNearRequestPost = (px: number, pz: number) =>
    Math.hypot(px - requestPost.x, pz - requestPost.z) <= requestPost.radius ||
    Math.hypot(px - requestPostSouth.x, pz - requestPostSouth.z) <= requestPostSouth.radius;

  const reqButtonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    })
  );
  const reqSignTex = trackTex(createRequestSignTexture(maxAnisotropy));
  const reqSignMat = trackMat(new THREE.MeshStandardMaterial({ map: reqSignTex, roughness: 0.35 }));
  const reqRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const reqRings: THREE.Mesh[] = [];

  const addRequestPost = (px: number, pz: number) => {
    const reqGroup = new THREE.Group();
    reqGroup.position.set(px, 0, pz);

    const reqPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 1.55, 12)), steelMat);
    reqPole.position.y = 0.775;
    reqPole.castShadow = castShadow;
    reqGroup.add(reqPole);

    const reqBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.44, 0.24)), flowerGoldMat);
    reqBox.position.set(0, 1.12, 0.06);
    reqGroup.add(reqBox);

    const reqButton = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12)), reqButtonMat);
    reqButton.rotation.x = Math.PI / 2;
    reqButton.position.set(0, 1.12, 0.19);
    reqGroup.add(reqButton);

    const reqSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.56, 0.08)), reqSignMat);
    reqSign.position.set(0, 1.65, 0);
    reqGroup.add(reqSign);

    const reqRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.75, 0.95, 24)), reqRingMat);
    reqRing.rotation.x = -Math.PI / 2;
    reqRing.position.y = 0.04;
    reqGroup.add(reqRing);
    reqRings.push(reqRing);

    group.add(reqGroup);
    colliders.push({
      minX: px - 0.3,
      maxX: px + 0.3,
      minZ: pz - 0.3,
      maxZ: pz + 0.3,
    });
  };

  addRequestPost(requestPost.x, requestPost.z);
  addRequestPost(requestPostSouth.x, requestPostSouth.z);

  // =========================================================================
  // 5. COMPOSITE 3D VEHICLES (SCHOOL BUS, AMBULANCE, YHX PATROL & CARS)
  // =========================================================================
  const tireMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05 })
  );
  const hubMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.72 })
  );
  const carGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.28 })
  );
  const headlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    })
  );
  const taillightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    })
  );

  type LaneIndex = 0 | 1 | 2 | 3;

  interface RoadVehicle {
    root: THREE.Group;
    wheels: THREE.Mesh[];
    laneIndex: LaneIndex;
    laneDir: 1 | -1;
    scale: number;
    x: number;
    z: number;
    halfLen: number;
    halfWidth: number;
    maxSpeed: number;
    speed: number;
  }

  const getLaneDirection = (laneIndex: LaneIndex): 1 | -1 => (laneIndex < 2 ? -1 : 1);

  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14));
  wheelGeo.rotateX(Math.PI / 2);
  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 8));
  hubGeo.rotateX(Math.PI / 2);
  const spokeGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.055, 0.27));

  const createWheelPair = (xPos: number, zHalf: number, wheelsOut: THREE.Mesh[], parent: THREE.Group) => {
    [-zHalf, zHalf].forEach((wz) => {
      const tire = new THREE.Mesh(wheelGeo, tireMat);
      tire.position.set(xPos, 0.36, wz);
      tire.castShadow = castShadow;
      const hub = new THREE.Mesh(hubGeo, hubMat);
      const spoke = new THREE.Mesh(spokeGeo, darkMetalMat);
      tire.add(hub);
      tire.add(spoke);
      parent.add(tire);
      wheelsOut.push(tire);
    });
  };

  const SEDAN_SCALE = 1.9;
  const SUV_SCALE = 1.88;
  const PATROL_SCALE = 1.88;
  const AMBULANCE_SCALE = 1.82;
  const BUS_SCALE = 1.76;

  const buildCarModel = (
    bodyColor: number,
    isSuv: boolean,
    laneIndex: LaneIndex,
    initX: number,
    maxSpeed: number
  ): RoadVehicle => {
    const laneDir = getLaneDirection(laneIndex);
    const scale = isSuv ? SUV_SCALE : SEDAN_SCALE;
    const root = new THREE.Group();
    const z = LANE_Z[laneIndex];
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;
    root.scale.setScalar(scale);

    const paintMat = trackMat(
      new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.32, metalness: 0.32 })
    );
    const wheels: THREE.Mesh[] = [];

    const lowerBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.5, isSuv ? 0.72 : 0.62, 1.68)),
      paintMat
    );
    lowerBody.position.set(0, isSuv ? 0.66 : 0.6, 0);
    lowerBody.castShadow = castShadow;
    root.add(lowerBody);

    const cabin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isSuv ? 2.25 : 1.85, isSuv ? 0.68 : 0.56, 1.46)),
      paintMat
    );
    cabin.position.set(isSuv ? -0.22 : -0.15, isSuv ? 1.32 : 1.16, 0);
    cabin.castShadow = castShadow;
    root.add(cabin);

    const windshield = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isSuv ? 2.3 : 1.9, isSuv ? 0.48 : 0.4, 1.48)),
      carGlassMat
    );
    windshield.position.set(isSuv ? -0.22 : -0.15, isSuv ? 1.31 : 1.15, 0);
    root.add(windshield);

    const frontBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.24, 1.72)), darkMetalMat);
    frontBumper.position.set(1.76, 0.42, 0);
    root.add(frontBumper);
    const rearBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.24, 1.72)), darkMetalMat);
    rearBumper.position.set(-1.76, 0.42, 0);
    root.add(rearBumper);

    [-0.56, 0.56].forEach((lz) => {
      const hl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.18, 0.28)), headlightMat);
      hl.position.set(1.74, 0.66, lz);
      root.add(hl);
      const tl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.18, 0.28)), taillightMat);
      tl.position.set(-1.74, 0.66, lz);
      root.add(tl);
    });

    createWheelPair(-1.05, 0.82, wheels, root);
    createWheelPair(1.05, 0.82, wheels, root);

    group.add(root);
    return {
      root,
      wheels,
      laneIndex,
      laneDir,
      scale,
      x: initX,
      z,
      halfLen: 1.9 * scale,
      halfWidth: 0.88 * scale,
      maxSpeed,
      speed: maxSpeed,
    };
  };

  const buildSchoolBusModel = (
    laneIndex: LaneIndex,
    initX: number,
    maxSpeed: number
  ): RoadVehicle => {
    const laneDir = getLaneDirection(laneIndex);
    const scale = BUS_SCALE;
    const root = new THREE.Group();
    const z = LANE_Z[laneIndex];
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;
    root.scale.setScalar(scale);

    const busYellowMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.18 })
    );
    const stripeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.2 })
    );
    const wheels: THREE.Mesh[] = [];

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 1.85, 2.02)), busYellowMat);
    body.position.set(0, 1.32, 0);
    body.castShadow = castShadow;
    root.add(body);

    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.3, 0.18, 1.88)), steelMat);
    roof.position.set(0, 2.28, 0);
    root.add(roof);

    const sideStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.64, 0.16, 2.04)), stripeMat);
    sideStripe.position.set(0, 1.02, 0);
    root.add(sideStripe);

    const frontWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.68, 1.72)), carGlassMat);
    frontWin.position.set(2.77, 1.7, 0);
    root.add(frontWin);

    for (let wx = -1.9; wx <= 1.8; wx += 1.2) {
      const sideWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.56, 2.06)), carGlassMat);
      sideWin.position.set(wx, 1.66, 0);
      root.add(sideWin);
    }

    [-0.7, 0.7].forEach((lz) => {
      const hl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.22, 0.3)), headlightMat);
      hl.position.set(2.8, 0.72, lz);
      root.add(hl);
      const tl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.22, 0.3)), taillightMat);
      tl.position.set(-2.8, 0.72, lz);
      root.add(tl);
    });

    createWheelPair(-1.75, 0.98, wheels, root);
    createWheelPair(1.75, 0.98, wheels, root);

    group.add(root);
    return {
      root,
      wheels,
      laneIndex,
      laneDir,
      scale,
      x: initX,
      z,
      halfLen: 2.9 * scale,
      halfWidth: 1.04 * scale,
      maxSpeed,
      speed: maxSpeed,
    };
  };

  const sirenRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    })
  );
  const sirenBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.4,
      roughness: 0.2,
    })
  );
  const emergencyWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.16 })
  );
  const ambulanceRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.12 })
  );
  const yhxBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.32, metalness: 0.28 })
  );

  const buildAmbulanceModel = (
    laneIndex: LaneIndex,
    initX: number,
    maxSpeed: number
  ): RoadVehicle => {
    const laneDir = getLaneDirection(laneIndex);
    const scale = AMBULANCE_SCALE;
    const root = new THREE.Group();
    const z = LANE_Z[laneIndex];
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;
    root.scale.setScalar(scale);
    const wheels: THREE.Mesh[] = [];

    const cargoBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.05, 1.48, 1.82)), emergencyWhiteMat);
    cargoBox.position.set(-0.62, 1.12, 0);
    cargoBox.castShadow = castShadow;
    root.add(cargoBox);

    const cab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 1.16, 1.74)), emergencyWhiteMat);
    cab.position.set(1.48, 0.96, 0);
    cab.castShadow = castShadow;
    root.add(cab);

    const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.56, 1.56)), carGlassMat);
    windshield.position.set(2.08, 1.18, 0);
    root.add(windshield);

    const cabWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.48, 1.78)), carGlassMat);
    cabWin.position.set(1.36, 1.18, 0);
    root.add(cabWin);

    const redStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.28, 0.2, 1.86)), ambulanceRedMat);
    redStripe.position.set(0.02, 0.78, 0);
    root.add(redStripe);

    const crossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.16, 1.88)), ambulanceRedMat);
    crossH.position.set(-0.6, 1.36, 0);
    root.add(crossH);
    const crossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.56, 1.88)), ambulanceRedMat);
    crossV.position.set(-0.6, 1.36, 0);
    root.add(crossV);

    const barBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.12, 1.1)), darkMetalMat);
    barBase.position.set(1.15, 1.9, 0);
    root.add(barBase);
    const beaconRed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.16, 0.44)), sirenRedMat);
    beaconRed.position.set(1.15, 1.96, -0.3);
    root.add(beaconRed);
    const beaconBlue = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.16, 0.44)), sirenBlueMat);
    beaconBlue.position.set(1.15, 1.96, 0.3);
    root.add(beaconBlue);

    const frontBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.24, 1.8)), darkMetalMat);
    frontBumper.position.set(2.18, 0.44, 0);
    root.add(frontBumper);
    const rearBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.24, 1.84)), darkMetalMat);
    rearBumper.position.set(-2.18, 0.44, 0);
    root.add(rearBumper);

    [-0.62, 0.62].forEach((lz) => {
      const hl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.18, 0.28)), headlightMat);
      hl.position.set(2.14, 0.66, lz);
      root.add(hl);
      const tl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.22, 0.26)), taillightMat);
      tl.position.set(-2.15, 0.72, lz);
      root.add(tl);
    });

    createWheelPair(-1.3, 0.9, wheels, root);
    createWheelPair(1.38, 0.9, wheels, root);

    group.add(root);
    return {
      root,
      wheels,
      laneIndex,
      laneDir,
      scale,
      x: initX,
      z,
      halfLen: 2.25 * scale,
      halfWidth: 0.94 * scale,
      maxSpeed,
      speed: maxSpeed,
    };
  };

  const buildPolicePatrolModel = (
    laneIndex: LaneIndex,
    initX: number,
    maxSpeed: number
  ): RoadVehicle => {
    const laneDir = getLaneDirection(laneIndex);
    const scale = PATROL_SCALE;
    const root = new THREE.Group();
    const z = LANE_Z[laneIndex];
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;
    root.scale.setScalar(scale);
    const wheels: THREE.Mesh[] = [];

    const lowerBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.62, 1.68)), emergencyWhiteMat);
    lowerBody.position.set(0, 0.6, 0);
    lowerBody.castShadow = castShadow;
    root.add(lowerBody);

    const blueHood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.05, 0.12, 1.66)), yhxBlueMat);
    blueHood.position.set(1.22, 0.91, 0);
    root.add(blueHood);

    const blueStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.64, 0.16, 1.71)), yhxBlueMat);
    blueStripe.position.set(0, 0.6, 0);
    root.add(blueStripe);

    const yellowAccent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.07, 1.72)), flowerGoldMat);
    yellowAccent.position.set(0, 0.72, 0);
    root.add(yellowAccent);

    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.88, 0.56, 1.46)), emergencyWhiteMat);
    cabin.position.set(-0.15, 1.16, 0);
    cabin.castShadow = castShadow;
    root.add(cabin);

    const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.93, 0.4, 1.48)), carGlassMat);
    windshield.position.set(-0.15, 1.15, 0);
    root.add(windshield);

    const barCenter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.12, 1.02)), darkMetalMat);
    barCenter.position.set(-0.1, 1.48, 0);
    root.add(barCenter);
    const barBlue = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.15, 0.42)), sirenBlueMat);
    barBlue.position.set(-0.1, 1.51, -0.28);
    root.add(barBlue);
    const barRed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.15, 0.42)), sirenRedMat);
    barRed.position.set(-0.1, 1.51, 0.28);
    root.add(barRed);

    const frontBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.24, 1.72)), darkMetalMat);
    frontBumper.position.set(1.81, 0.42, 0);
    root.add(frontBumper);
    const rearBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.24, 1.72)), darkMetalMat);
    rearBumper.position.set(-1.81, 0.42, 0);
    root.add(rearBumper);

    [-0.56, 0.56].forEach((lz) => {
      const hl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.18, 0.28)), headlightMat);
      hl.position.set(1.79, 0.66, lz);
      root.add(hl);
      const tl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.18, 0.28)), taillightMat);
      tl.position.set(-1.79, 0.66, lz);
      root.add(tl);
    });

    createWheelPair(-1.08, 0.82, wheels, root);
    createWheelPair(1.08, 0.82, wheels, root);

    group.add(root);
    return {
      root,
      wheels,
      laneIndex,
      laneDir,
      scale,
      x: initX,
      z,
      halfLen: 1.95 * scale,
      halfWidth: 0.88 * scale,
      maxSpeed,
      speed: maxSpeed,
    };
  };

  // 6 vehicles distributed cleanly across all 4 lanes (0, 1 Westbound; 2, 3 Eastbound)
  const vehicles: RoadVehicle[] = [
    buildCarModel(0x10b981, true, 0, -22, 6.5),
    buildCarModel(0xf43f5e, false, 0, 24, 7.4),
    buildAmbulanceModel(1, 18, 7.2),
    buildPolicePatrolModel(2, -16, 7.3),
    buildCarModel(0x38bdf8, false, 2, 24, 7.1),
    buildSchoolBusModel(3, -28, 5.8),
  ];

  // =========================================================================
  // 6. TRAFFIC LIGHT & CROSSWALK RULE STATE MACHINE
  // =========================================================================
  let cycleStep: CycleStep = 'ped_red';
  let stepTimer = PHASE_DURATIONS.ped_red;
  let lastBroadcastPhase: TrafficLightPhase = 'red';
  let lastBroadcastSec = Math.ceil(stepTimer);
  let lastBroadcastCanReq = true;
  let walkStartSide: 'north' | 'south' | null = null;
  let wasLegallyCrossingInZebra = false;
  let hadViolationThisCrossing = false;
  let violationCount = Math.max(0, Math.floor(initialViolationCount));
  const setViolationCount = (count: number) => {
    violationCount = Math.max(0, Math.floor(count));
  };
  let penaltyCooldown = 0;
  let lawnPenaltyCooldown = 0;
  let emergencyHornCooldown = 0;
  let requestFlashTimer = 0;
  let beepTimer = 0;
  let lastPedGreenBlinkOn = true;

  const getPedPhase = (step: CycleStep): TrafficLightPhase => {
    if (step === 'ped_red') return 'red';
    if (step === 'ped_green') return 'green';
    return 'yellow';
  };

  const applySvetoforVisuals = (step: CycleStep) => {
    const pedPhase = getPedPhase(step);
    const carsHaveRed = step === 'ped_green' || step === 'to_red_yellow';
    const carsHaveYellow = step === 'to_green_yellow';
    const carsHaveGreen = step === 'ped_red';

    for (let i = 0; i < carSignalUnits.length; i++) {
      const u = carSignalUnits[i];
      u.carRed.material = carsHaveRed ? bulbRedOnMat : bulbOffMat;
      u.carYellow.material = carsHaveYellow ? bulbYellowOnMat : bulbOffMat;
      u.carGreen.material = carsHaveGreen ? bulbGreenOnMat : bulbOffMat;
    }

    const pedRedMat = pedPhase === 'green' ? pedIconOffMat : pedRedOnMat;
    const pedGreenMat = pedPhase === 'green' ? pedGreenOnMat : pedIconOffMat;
    for (let i = 0; i < pedSignalUnits.length; i++) {
      const u = pedSignalUnits[i];
      u.pedRedFront.material = pedRedMat;
      u.pedRedBack.material = pedRedMat;
      u.pedGreenFront.material = pedGreenMat;
      u.pedGreenBack.material = pedGreenMat;
    }
  };
  applySvetoforVisuals(cycleStep);
  updateCountdownDisplay(Math.ceil(stepTimer), getPedPhase(cycleStep));

  const getTrafficLightState = (): CourtyardTrafficState => {
    const pedPhase = getPedPhase(cycleStep);
    return {
      pedPhase,
      remainingSec: Math.max(0, Math.ceil(stepTimer)),
      canRequestGreen: cycleStep === 'ped_red' && stepTimer > 1.5,
      nearRequestPost: false,
    };
  };

  const requestGreenLight = (): boolean => {
    if (cycleStep !== 'ped_red' || stepTimer <= 1.5) return false;
    stepTimer = 1.5;
    requestFlashTimer = 0.8;
    soundEngine.playEquip();
    return true;
  };

  const ROAD_HALF_SPAN = 52;
  const ZEBRA_HALF_X = 2.7;

  // Lightweight floating golden/emerald crosswalk guidance arrow (zero PointLights, depthWrite: false)
  const crosswalkGuideGroup = new THREE.Group();
  crosswalkGuideGroup.visible = false;
  const guideEmeraldMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  const guideGoldMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    })
  );
  const guideShaft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.14, 0.72)),
    guideEmeraldMat
  );
  guideShaft.position.z = -0.22;
  guideShaft.renderOrder = 10;
  crosswalkGuideGroup.add(guideShaft);

  const guideHead = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.38, 0.62, 4)),
    guideGoldMat
  );
  guideHead.rotation.x = Math.PI / 2;
  guideHead.rotation.y = Math.PI / 4;
  guideHead.position.z = 0.4;
  guideHead.renderOrder = 10;
  crosswalkGuideGroup.add(guideHead);

  const guideRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.56, 0.055, 8, 24)),
    guideGoldMat
  );
  guideRing.rotation.x = Math.PI / 2;
  guideRing.position.set(0, -0.24, 0.05);
  guideRing.renderOrder = 9;
  crosswalkGuideGroup.add(guideRing);

  group.add(crosswalkGuideGroup);

  const stepCourtyard = (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: CourtyardStepCallbacks,
    isSeated = false,
    showCrosswalkGuide = false
  ) => {
    const safeDt = Math.min(0.05, dt);

    // Update gentle floating guidance arrow toward Asosiy Maktab (x: 0, z: -24) on first morning crossing
    if (showCrosswalkGuide && !isSeated) {
      const targetX = 0;
      const targetZ = -24;
      const dx = targetX - playerPos.x;
      const dz = targetZ - playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 2.8) {
        const inv = 1 / dist;
        const ahead = Math.min(2.45, dist * 0.45);
        crosswalkGuideGroup.visible = true;
        crosswalkGuideGroup.position.set(
          playerPos.x + dx * inv * ahead,
          2.65 + Math.sin(elapsed * 3.6) * 0.16,
          playerPos.z + dz * inv * ahead
        );
        crosswalkGuideGroup.rotation.y = Math.atan2(dx, dz);
        const pulse = 1 + Math.sin(elapsed * 3.2) * 0.08;
        guideRing.scale.set(pulse, pulse, 1);
      } else {
        crosswalkGuideGroup.visible = false;
      }
    } else {
      crosswalkGuideGroup.visible = false;
    }

    // Animate all 4 Campus building double doors, trigger rings & floor glow discs
    const ringPulse = 1 + Math.sin(elapsed * 3.4) * 0.06;
    const discOpacity = 0.16 + Math.sin(elapsed * 3.4) * 0.06;
    for (let i = 0; i < portals.length; i++) {
      const p = portals[i];
      p.ring.rotation.z = elapsed * 0.75;
      p.ring.scale.set(ringPulse, ringPulse, 1);
      (p.disc.material as THREE.MeshBasicMaterial).opacity = discOpacity;

      const distToPortal = Math.hypot(playerPos.x - p.x, playerPos.z - p.z);
      const targetDoorOpen =
        distToPortal < 4.5 ? THREE.MathUtils.clamp((4.5 - distToPortal) / 2.2, 0, 0.85) : 0;
      const swing = targetDoorOpen * (Math.PI * 0.44);
      p.doorLeft.rotation.y = THREE.MathUtils.lerp(
        p.doorLeft.rotation.y,
        -swing,
        Math.min(1, safeDt * 6.5)
      );
      p.doorRight.rotation.y = THREE.MathUtils.lerp(
        p.doorRight.rotation.y,
        swing,
        Math.min(1, safeDt * 6.5)
      );

      if (distToPortal <= p.radius) {
        callbacks.onEnterBuilding?.(p.id);
      }
    }

    // Request post subtle highlight
    if (requestFlashTimer > 0) {
      requestFlashTimer = Math.max(0, requestFlashTimer - safeDt);
      reqButtonMat.emissiveIntensity = 1.8;
    } else {
      reqButtonMat.emissiveIntensity = cycleStep === 'ped_red' ? 0.95 : 0.25;
    }
    const reqPulse = 1 + Math.sin(elapsed * 3.2) * 0.06;
    for (let i = 0; i < reqRings.length; i++) {
      reqRings[i].scale.set(reqPulse, reqPulse, 1);
    }

    // Advance traffic cycle
    stepTimer -= safeDt;
    if (stepTimer <= 0) {
      if (cycleStep === 'ped_red') cycleStep = 'to_green_yellow';
      else if (cycleStep === 'to_green_yellow') cycleStep = 'ped_green';
      else if (cycleStep === 'ped_green') cycleStep = 'to_red_yellow';
      else cycleStep = 'ped_red';
      stepTimer = PHASE_DURATIONS[cycleStep];
      beepTimer = 0;
      lastPedGreenBlinkOn = true;
      applySvetoforVisuals(cycleStep);
    }

    // Pedestrian Green: accelerating Uzbekistan-style crosswalk beep + final 3s blinking lamp
    if (cycleStep === 'ped_green') {
      let beepInterval = 0.85;
      let urgency = 0.0;
      if (stepTimer <= 1.0) {
        beepInterval = 0.15;
        urgency = 1.0;
      } else if (stepTimer <= 3.0) {
        beepInterval = 0.22;
        urgency = 0.78;
      } else if (stepTimer <= 6.0) {
        beepInterval = 0.48;
        urgency = 0.45;
      }

      beepTimer -= safeDt;
      if (beepTimer <= 0) {
        soundEngine.playCrosswalkBeep(urgency);
        beepTimer = beepInterval;
      }

      const blinkOn = stepTimer > 3.0 || Math.floor(stepTimer * 4) % 2 === 0;
      if (blinkOn !== lastPedGreenBlinkOn) {
        lastPedGreenBlinkOn = blinkOn;
        const blinkMat = blinkOn ? pedGreenOnMat : pedIconOffMat;
        for (let i = 0; i < pedSignalUnits.length; i++) {
          pedSignalUnits[i].pedGreenFront.material = blinkMat;
          pedSignalUnits[i].pedGreenBack.material = blinkMat;
        }
      }
    }

    // Alternate roof emergency/patrol beacons gently
    const sirenRedPhase = Math.floor(elapsed * 5) % 2 === 0;
    sirenRedMat.emissiveIntensity = sirenRedPhase ? 1.8 : 0.25;
    sirenBlueMat.emissiveIntensity = sirenRedPhase ? 0.25 : 1.8;

    const pedPhase = getPedPhase(cycleStep);
    const remainingSec = Math.max(0, Math.ceil(stepTimer));
    const canRequestGreen = cycleStep === 'ped_red' && stepTimer > 1.5;
    const nearRequestPost = isNearRequestPost(playerPos.x, playerPos.z);

    updateCountdownDisplay(remainingSec, pedPhase);

    if (
      pedPhase !== lastBroadcastPhase ||
      remainingSec !== lastBroadcastSec ||
      canRequestGreen !== lastBroadcastCanReq
    ) {
      lastBroadcastPhase = pedPhase;
      lastBroadcastSec = remainingSec;
      lastBroadcastCanReq = canRequestGreen;
      callbacks.onTrafficChange?.({
        pedPhase,
        remainingSec,
        canRequestGreen,
        nearRequestPost,
      });
    }

    if (penaltyCooldown > 0) {
      penaltyCooldown = Math.max(0, penaltyCooldown - safeDt);
    }
    if (lawnPenaltyCooldown > 0) {
      lawnPenaltyCooldown = Math.max(0, lawnPenaltyCooldown - safeDt);
    }
    if (emergencyHornCooldown > 0) {
      emergencyHornCooldown = Math.max(0, emergencyHornCooldown - safeDt);
    }

    const onNorthSidewalk = playerPos.z < ROAD_NORTH_EDGE - 0.15;
    const onSouthSidewalk = playerPos.z > ROAD_SOUTH_EDGE + 0.15;
    const onAsphalt =
      playerPos.z >= ROAD_NORTH_EDGE - 0.15 && playerPos.z <= ROAD_SOUTH_EDGE + 0.15;
    const insideZebraX = Math.abs(playerPos.x) <= ZEBRA_HALF_X;

    // Update Vehicles per lane with stop-line braking, following distance, & emergency student braking + horn
    const carsMustStop = cycleStep !== 'ped_red';

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      let targetSpeed = v.maxSpeed;
      let hardBlockedByAhead = false;
      let emergencyBraking = false;

      const frontBumper = v.laneDir === 1 ? v.x + v.halfLen : v.x - v.halfLen;

      if (carsMustStop) {
        if (v.laneDir === 1) {
          if (frontBumper <= -STOP_LINE_X) {
            const distToStop = Math.max(0, -STOP_LINE_X - 0.35 - frontBumper);
            if (distToStop < 11.5) {
              targetSpeed = Math.min(targetSpeed, distToStop < 0.25 ? 0 : distToStop * 1.15);
            }
          }
        } else {
          if (frontBumper >= STOP_LINE_X) {
            const distToStop = Math.max(0, frontBumper - (STOP_LINE_X + 0.35));
            if (distToStop < 11.5) {
              targetSpeed = Math.min(targetSpeed, distToStop < 0.25 ? 0 : distToStop * 1.15);
            }
          }
        }
      }

      // Emergency student proximity braking & horn whenever student enters vehicle's lane within 9.5 units
      if (onAsphalt && Math.abs(playerPos.z - v.z) <= v.halfWidth + 0.85) {
        const aheadDist =
          v.laneDir === 1 ? playerPos.x - frontBumper : frontBumper - playerPos.x;
        if (aheadDist >= -0.8 && aheadDist <= 9.5) {
          targetSpeed = 0;
          emergencyBraking = true;
          if (aheadDist <= 2.4) {
            hardBlockedByAhead = true;
          }
          const shouldHorn = v.speed > 0.35 || !carsMustStop || !insideZebraX;
          if (shouldHorn && emergencyHornCooldown <= 0) {
            emergencyHornCooldown = 1.5;
            soundEngine.playCarHorn();
          }
        }
      }

      const roadLoopSpan = ROAD_HALF_SPAN * 2;
      for (let j = 0; j < vehicles.length; j++) {
        if (i === j || vehicles[j].laneIndex !== v.laneIndex) continue;
        const other = vehicles[j];
        const rawDelta = v.laneDir === 1 ? other.x - v.x : v.x - other.x;
        const forwardGap = ((rawDelta % roadLoopSpan) + roadLoopSpan) % roadLoopSpan;
        const minSafeGap = v.halfLen + other.halfLen + 3.4;
        if (forwardGap <= v.halfLen + other.halfLen + 1.6) {
          targetSpeed = 0;
          hardBlockedByAhead = true;
        } else if (forwardGap < minSafeGap + 6.5) {
          const extra = Math.max(0, forwardGap - minSafeGap);
          targetSpeed = Math.min(targetSpeed, extra < 0.2 ? 0 : extra * 1.2);
        }
      }

      if (hardBlockedByAhead) {
        v.speed = 0;
      } else {
        const accel = emergencyBraking ? 22.0 : targetSpeed < v.speed ? 12.0 : 6.5;
        v.speed = THREE.MathUtils.lerp(v.speed, targetSpeed, Math.min(1, safeDt * accel));
        if (targetSpeed === 0 && v.speed < 0.04) {
          v.speed = 0;
        }
      }

      v.x += v.laneDir * v.speed * safeDt;
      if (v.laneDir === 1 && v.x > ROAD_HALF_SPAN) v.x = -ROAD_HALF_SPAN;
      if (v.laneDir === -1 && v.x < -ROAD_HALF_SPAN) v.x = ROAD_HALF_SPAN;
      v.root.position.x = v.x;

      if (v.speed > 0) {
        const wheelRot = (v.speed * safeDt) / (0.36 * v.scale);
        for (let w = 0; w < v.wheels.length; w++) {
          v.wheels[w].rotation.z -= wheelRot;
        }
      }
    }

    // Crosswalk Safety, Free Movement & 7-Second Escalating Penalty Rules (No Teleportation)
    if (cycleStep === 'ped_red') {
      wasLegallyCrossingInZebra = false;
    }

    const canRewardNow =
      pedPhase === 'green' || (cycleStep === 'to_red_yellow' && wasLegallyCrossingInZebra);

    if (onNorthSidewalk) {
      if (canRewardNow && walkStartSide === 'south' && insideZebraX && !hadViolationThisCrossing) {
        callbacks.onCrosswalkReward?.();
      }
      wasLegallyCrossingInZebra = false;
      hadViolationThisCrossing = false;
      walkStartSide = Math.abs(playerPos.x) <= 3.6 ? 'north' : null;
    } else if (onSouthSidewalk) {
      if (canRewardNow && walkStartSide === 'north' && insideZebraX && !hadViolationThisCrossing) {
        callbacks.onCrosswalkReward?.();
      }
      wasLegallyCrossingInZebra = false;
      hadViolationThisCrossing = false;
      walkStartSide = Math.abs(playerPos.x) <= 3.6 ? 'south' : null;
    } else if (onAsphalt) {
      const isJaywalking = !insideZebraX;
      const isLegalGreen = pedPhase === 'green';
      const isGraceYellow = cycleStep === 'to_red_yellow' && wasLegallyCrossingInZebra;
      const isViolationNow = isJaywalking || (!isLegalGreen && !isGraceYellow);

      if (isViolationNow) {
        wasLegallyCrossingInZebra = false;
        hadViolationThisCrossing = true;
        if (penaltyCooldown <= 0) {
          violationCount += 1;
          penaltyCooldown = 7.0;
          const amount = violationCount <= 5 ? 5 : 10;
          if (emergencyHornCooldown <= 0) {
            emergencyHornCooldown = 1.5;
            soundEngine.playCarHorn();
          }
          callbacks.onCrosswalkPenalty?.(
            isJaywalking ? 'jaywalking' : 'red_light',
            amount,
            violationCount
          );
        }
      } else if (isLegalGreen) {
        wasLegallyCrossingInZebra = true;
      }
    }

    // Lawn & Flower Trampling Penalty inside the enclosed schoolyard (excluding paved walkways, plaza & entrance steps)
    const insideSchoolyard =
      playerPos.z < FENCE_FRONT_Z - 0.12 &&
      playerPos.z > FENCE_BACK_Z + 0.25 &&
      Math.abs(playerPos.x) < FENCE_SIDE_X - 0.25;

    const onBenchPad = BENCH_PADS.some(
      (p) =>
        playerPos.x >= p.minX &&
        playerPos.x <= p.maxX &&
        playerPos.z >= p.minZ &&
        playerPos.z <= p.maxZ
    );

    const onSchoolyardPavement =
      onBenchPad ||
      (playerPos.x >= -2.95 && playerPos.x <= 2.95 && playerPos.z >= -26.9 && playerPos.z <= 1.3) ||
      (playerPos.x >= -5.35 && playerPos.x <= 5.35 && playerPos.z >= -15.85 && playerPos.z <= -5.15) ||
      (playerPos.x >= -22.5 && playerPos.x <= -2.8 && playerPos.z >= -12.8 && playerPos.z <= -8.2) ||
      (playerPos.x >= -22.5 && playerPos.x <= -20.8 && playerPos.z >= -13.3 && playerPos.z <= -7.7) ||
      (playerPos.x >= 2.5 && playerPos.x <= 23.4 && playerPos.z >= -23.3 && playerPos.z <= -17.7) ||
      (playerPos.x >= 2.5 && playerPos.x <= 23.4 && playerPos.z >= -8.8 && playerPos.z <= -3.2);

    if (!isSeated && insideSchoolyard && !onSchoolyardPavement && playerPos.y < 0.15) {
      if (lawnPenaltyCooldown <= 0) {
        lawnPenaltyCooldown = 4.5;
        soundEngine.playGreetingWarning();
        callbacks.onLawnPenalty?.();
      }
    }
  };

  const resolveDynamicCollisions = (pos: THREE.Vector3, playerRadius: number) => {
    const r = Math.max(0.45, playerRadius);

    // Raised stone walkway curbs: block normal walking (pos.y < 0.26), skip when jumping (pos.y >= 0.26)
    if (pos.y < 0.26) {
      for (let i = 0; i < curbColliders.length; i++) {
        const c = curbColliders[i];
        const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = r - dist;
            pos.x += (dx / dist) * overlap;
            pos.z += (dz / dist) * overlap;
          } else {
            const pushLeft = pos.x - c.minX;
            const pushRight = c.maxX - pos.x;
            const pushNorth = pos.z - c.minZ;
            const pushSouth = c.maxZ - pos.z;
            const minPush = Math.min(pushLeft, pushRight, pushNorth, pushSouth);
            if (minPush === pushNorth) pos.z = c.minZ - r;
            else if (minPush === pushSouth) pos.z = c.maxZ + r;
            else if (minPush === pushLeft) pos.x = c.minX - r;
            else pos.x = c.maxX + r;
          }
        }
      }
    }

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      const minX = v.x - v.halfLen;
      const maxX = v.x + v.halfLen;
      const minZ = v.z - v.halfWidth;
      const maxZ = v.z + v.halfWidth;
      const closestX = THREE.MathUtils.clamp(pos.x, minX, maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, minZ, maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = r - dist;
          pos.x += (dx / dist) * overlap;
          pos.z += (dz / dist) * overlap;
        } else {
          const pushLeft = pos.x - minX;
          const pushRight = maxX - pos.x;
          const pushNorth = pos.z - minZ;
          const pushSouth = maxZ - pos.z;
          const minPush = Math.min(pushLeft, pushRight, pushNorth, pushSouth);
          if (minPush === pushNorth) pos.z = minZ - r;
          else if (minPush === pushSouth) pos.z = maxZ + r;
          else if (minPush === pushLeft) pos.x = minX - r;
          else pos.x = maxX + r;
        }
      }
    }
  };

  // =========================================================================
  // 7. DYNAMIC TIME-OF-DAY SKY DOME, ARCING SUN, STARS & EMISSIVE GLOWS
  // =========================================================================
  const skyUniforms = {
    uTopColor: { value: new THREE.Color(OUTDOOR_LIGHTING.day.domeTop) },
    uMidColor: { value: new THREE.Color(OUTDOOR_LIGHTING.day.domeMid) },
    uHorizonColor: { value: new THREE.Color(OUTDOOR_LIGHTING.day.domeHorizon) },
  };
  const skyDomeMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      vertexShader: `
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        varying vec3 vLocalPos;
        void main() {
          float h = clamp(normalize(vLocalPos).y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
          col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(122, 24, 16)), skyDomeMat);
  skyDome.position.set(0, -2, -2);
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  group.add(skyDome);

  // Arcing 3D Sun Disc + soft additive halo
  const sunDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(OUTDOOR_LIGHTING.day.sunDiscColor),
      fog: false,
      depthWrite: false,
      toneMapped: false,
    })
  );
  const sunGroup = new THREE.Group();
  sunGroup.position.set(
    OUTDOOR_LIGHTING.day.sunDiscPos[0],
    OUTDOOR_LIGHTING.day.sunDiscPos[1],
    OUTDOOR_LIGHTING.day.sunDiscPos[2]
  );
  const sunDisc = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(4.4, 16, 12)), sunDiscMat);
  sunDisc.renderOrder = -9;
  sunGroup.add(sunDisc);

  const sunHaloTex = createRadialGlowTexture(
    'rgba(255, 250, 214, 0.88)',
    'rgba(255, 198, 112, 0.34)'
  );
  const sunHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: sunHaloTex,
      color: new THREE.Color(OUTDOOR_LIGHTING.day.sunDiscColor),
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    })
  );
  const sunHalo = new THREE.Sprite(sunHaloMat);
  sunHalo.scale.set(28, 28, 1);
  sunHalo.renderOrder = -9;
  sunGroup.add(sunHalo);
  group.add(sunGroup);

  // Lightweight Twilight Starfield (72 subtle dots in upper sky hemisphere)
  const STAR_COUNT = 72;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    // Deterministic Fibonacci-style scatter for clean, balanced sky distribution
    const t = (i + 0.5) / STAR_COUNT;
    const elev = 0.22 + (1 - Math.sqrt(t)) * 0.68; // 0.22 .. 0.90 rad-ish factor
    const phi = Math.PI * 0.5 * elev;
    const theta = i * 2.3999632; // golden angle
    const radius = 108;
    const rHoriz = Math.cos(phi) * radius;
    starPositions[i * 3] = Math.cos(theta) * rHoriz;
    starPositions[i * 3 + 1] = Math.sin(phi) * radius + 4;
    starPositions[i * 3 + 2] = Math.sin(theta) * rHoriz;
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xfefce8,
      size: 1.55,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    })
  );
  const stars = new THREE.Points(starGeo, starMat);
  stars.renderOrder = -8;
  stars.frustumCulled = false;
  group.add(stars);

  // Pre-allocated scratch helpers (zero per-frame allocations)
  const _dtTop = new THREE.Color();
  const _dtMid = new THREE.Color();
  const _dtHori = new THREE.Color();
  const _dtSunColor = new THREE.Color();
  const _dtSunPos = new THREE.Vector3();

  const applyDayTimeVisuals = (phase: DayTimePhase, dt: number, instant = false) => {
    const preset = OUTDOOR_LIGHTING[phase];
    const alpha = instant ? 1 : Math.min(1, dt * 1.6);

    _dtTop.set(preset.domeTop);
    _dtMid.set(preset.domeMid);
    _dtHori.set(preset.domeHorizon);
    _dtSunColor.set(preset.sunDiscColor);
    _dtSunPos.set(preset.sunDiscPos[0], preset.sunDiscPos[1], preset.sunDiscPos[2]);

    if (instant) {
      skyUniforms.uTopColor.value.copy(_dtTop);
      skyUniforms.uMidColor.value.copy(_dtMid);
      skyUniforms.uHorizonColor.value.copy(_dtHori);
      sunDiscMat.color.copy(_dtSunColor);
      sunHaloMat.color.copy(_dtSunColor);
      sunGroup.position.copy(_dtSunPos);
      starMat.opacity = preset.starOpacity;
      lampBulbMat.emissiveIntensity = preset.lampEmissive;
      lampHaloMat.opacity = preset.lampHaloOpacity;
      headlightMat.emissiveIntensity = preset.headlightEmissive;
      glassMat.emissiveIntensity = preset.windowGlow;
      libWarmGlassMat.emissiveIntensity = Math.max(preset.windowGlow * 1.1, 0.25);
    } else {
      skyUniforms.uTopColor.value.lerp(_dtTop, alpha);
      skyUniforms.uMidColor.value.lerp(_dtMid, alpha);
      skyUniforms.uHorizonColor.value.lerp(_dtHori, alpha);
      sunDiscMat.color.lerp(_dtSunColor, alpha);
      sunHaloMat.color.lerp(_dtSunColor, alpha);
      sunGroup.position.lerp(_dtSunPos, alpha);
      starMat.opacity = THREE.MathUtils.lerp(starMat.opacity, preset.starOpacity, alpha);
      lampBulbMat.emissiveIntensity = THREE.MathUtils.lerp(
        lampBulbMat.emissiveIntensity,
        preset.lampEmissive,
        alpha
      );
      lampHaloMat.opacity = THREE.MathUtils.lerp(lampHaloMat.opacity, preset.lampHaloOpacity, alpha);
      headlightMat.emissiveIntensity = THREE.MathUtils.lerp(
        headlightMat.emissiveIntensity,
        preset.headlightEmissive,
        alpha
      );
      glassMat.emissiveIntensity = THREE.MathUtils.lerp(
        glassMat.emissiveIntensity,
        preset.windowGlow,
        alpha
      );
      libWarmGlassMat.emissiveIntensity = THREE.MathUtils.lerp(
        libWarmGlassMat.emissiveIntensity,
        Math.max(preset.windowGlow * 1.1, 0.25),
        alpha
      );
    }
    stars.visible = starMat.opacity > 0.01;
  };

  const updateWorld = (
    _dt: number,
    _elapsed: number,
    _activeSubject: SubjectId,
    _playerPos: THREE.Vector3
  ) => {
    // Campus updates run via stepCourtyard()
  };

  const dispose = () => {
    instancedMeshes.forEach((im) => im.dispose());
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    floor: 1,
    group,
    bounds: {
      minX: -34.0,
      maxX: 34.0,
      minZ: -34.2,
      maxZ: ROAD_SOUTH_EDGE + 4.2,
    },
    colliders,
    trashBins: [],
    posters: [],
    seats,
    exitTrigger,
    buildingTriggers,
    requestPost,
    streetSpawn: { ...COURTYARD_STREET_SPAWN },
    isNearRequestPost,
    getTrafficLightState,
    requestGreenLight,
    setViolationCount,
    applyDayTimeVisuals,
    resolveDynamicCollisions,
    stepCourtyard,
    getActiveTrash: () => null,
    spawnRandomTrash: () => ({
      id: 'courtyard_none',
      kind: 'paper',
      label: '',
      x: 0,
      z: 0,
      lifetimeRemaining: 0,
      totalLifetime: 0,
    }),
    clearActiveTrash: () => {},
    startBookHunt: () => [],
    getActiveBooks: () => [],
    collectBook: () => false,
    clearBookHunt: () => {},
    updateLeaderboardBoard: () => {},
    updateWorld,
    dispose,
  };
}
