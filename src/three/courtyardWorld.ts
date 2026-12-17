import * as THREE from 'three';
import {
  CampusBuildingId,
  CourtyardTrafficState,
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

export type CrosswalkPenaltyReason = 'red_light' | 'jaywalking';

export interface CourtyardStepCallbacks {
  onTrafficChange?: (state: CourtyardTrafficState) => void;
  onCrosswalkReward?: () => void;
  onCrosswalkPenalty?: (reason: CrosswalkPenaltyReason) => void;
  onResetPlayerPos?: (x: number, z: number) => void;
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
  isNearRequestPost: (x: number, z: number) => boolean;
  getTrafficLightState: () => CourtyardTrafficState;
  requestGreenLight: () => boolean;
  resolveDynamicCollisions: (pos: THREE.Vector3, playerRadius: number) => void;
  stepCourtyard: (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: CourtyardStepCallbacks
  ) => void;
}

export function getCourtyardSpawnForOrigin(origin: CampusBuildingId | 'street'): {
  x: number;
  z: number;
  yaw: number;
} {
  if (origin === 'street') {
    return { x: 0, z: 15.5, yaw: Math.PI };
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
  tex.repeat.set(20, 1);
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

export function buildCourtyardWorld(
  maxAnisotropy: number,
  castShadow: boolean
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
  // 1. CAMPUS GROUNDS, WALKWAYS, CENTRAL PLAZA, SIDEWALKS & ASPHALT ROAD
  // =========================================================================
  const groundPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(160, 145)), grassMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.set(0, -0.02, -6);
  groundPlane.receiveShadow = true;
  group.add(groundPlane);

  // Main North-South Spine Walkway (from Main School door z = -26.3 to School Gate z = 1.9)
  const mainWalkway = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.06, 28.2)), paverMat);
  mainWalkway.position.set(0, 0.01, -12.2);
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

  // Wide North Sidewalk & Waiting Plaza (z = 1.8 .. 6.0) + South Sidewalk flanking the road
  const northSidewalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(136, 0.1, 4.2)), concreteMat);
  northSidewalk.position.set(0, 0.03, 3.9);
  northSidewalk.receiveShadow = true;
  group.add(northSidewalk);

  const gateApproachPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.08, 4.1)), paverMat);
  gateApproachPad.position.set(0, 0.048, 3.85);
  gateApproachPad.receiveShadow = true;
  group.add(gateApproachPad);

  const northCurb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(136, 0.12, 0.22)), curbMat);
  northCurb.position.set(0, 0.04, 5.95);
  northCurb.receiveShadow = true;
  group.add(northCurb);

  const southSidewalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(136, 0.1, 4.6)), concreteMat);
  southSidewalk.position.set(0, 0.03, 14.3);
  southSidewalk.receiveShadow = true;
  group.add(southSidewalk);

  const southCurb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(136, 0.12, 0.22)), curbMat);
  southCurb.position.set(0, 0.04, 12.05);
  southCurb.receiveShadow = true;
  group.add(southCurb);

  // East-West Asphalt Road (z = 6.0 .. 12.0)
  const roadMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(140, 6.0)), asphaltMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.005, 9.0);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // White dashed center lane divider
  const dashGeo = trackGeo(new THREE.PlaneGeometry(2.2, 0.16));
  for (let x = -56; x <= 56; x += 4.6) {
    if (Math.abs(x) < 3.6) continue;
    const dash = new THREE.Mesh(dashGeo, roadLineMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.02, 9.0);
    group.add(dash);
  }

  // Zebra Crosswalk (centered at x = 0, z = 6.2..11.8)
  const zebraGeo = trackGeo(new THREE.PlaneGeometry(0.62, 5.3));
  const zebraXs = [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0];
  zebraXs.forEach((zx) => {
    const stripe = new THREE.Mesh(zebraGeo, roadLineMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(zx, 0.022, 9.0);
    stripe.receiveShadow = true;
    group.add(stripe);
  });

  // White Vehicle Stop Lines before the crosswalk
  const stopLineGeo = trackGeo(new THREE.PlaneGeometry(0.32, 2.55));
  const stopEast = new THREE.Mesh(stopLineGeo, roadLineMat);
  stopEast.rotation.x = -Math.PI / 2;
  stopEast.position.set(-4.2, 0.022, 10.5);
  group.add(stopEast);

  const stopWest = new THREE.Mesh(stopLineGeo, roadLineMat);
  stopWest.rotation.x = -Math.PI / 2;
  stopWest.position.set(4.2, 0.022, 7.5);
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
    addTree(tx, 17.8 + (idx % 2) * 2.2, 1.15, false);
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

  // Campus benches along main & branch walkways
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
  };

  addBench(-4.2, -2.8, Math.PI / 2);
  addBench(4.2, -16.0, -Math.PI / 2);
  addBench(-11.5, -13.6, 0);
  addBench(11.5, -2.6, Math.PI);

  // Decorative campus lamp posts flanking the main walkway & plaza corners
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 0.75,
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
    group.add(lamp);
    colliders.push({ minX: lx - 0.24, maxX: lx + 0.24, minZ: lz - 0.24, maxZ: lz + 0.24 });
  });

  // =========================================================================
  // 3B. FULL 4-SIDED ENCLOSED PERIMETER FENCE & GRAND SCHOOL GATE (z = 1.8)
  // =========================================================================
  const FENCE_FRONT_Z = 1.8;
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
  // 4. 3D TRAFFIC LIGHTS ("SVETOFOR") & PEDESTRIAN REQUEST POSTS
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

  interface SvetoforUnit {
    carRed: THREE.Mesh;
    carYellow: THREE.Mesh;
    carGreen: THREE.Mesh;
    pedRed: THREE.Mesh;
    pedGreen: THREE.Mesh;
  }

  const svetoforUnits: SvetoforUnit[] = [];

  const addSvetoforPole = (x: number, z: number, armDirZ: number, carFaceYaw: number) => {
    const unit = new THREE.Group();
    unit.position.set(x, 0, z);

    const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.28, 0.36, 12)), darkMetalMat);
    base.position.y = 0.18;
    unit.add(base);

    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 4.6, 12)), steelMat);
    pole.position.y = 2.3;
    pole.castShadow = castShadow;
    unit.add(pole);

    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.14, 1.35)), darkMetalMat);
    arm.position.set(0, 4.45, armDirZ * 0.62);
    unit.add(arm);

    const carHead = new THREE.Group();
    carHead.position.set(0, 4.1, armDirZ * 1.15);
    carHead.rotation.y = carFaceYaw;
    const carBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 1.28, 0.42)), darkMetalMat);
    carBox.castShadow = castShadow;
    carHead.add(carBox);

    const lensGeo = trackGeo(new THREE.SphereGeometry(0.13, 12, 12));
    const carRed = new THREE.Mesh(lensGeo, bulbOffMat);
    carRed.position.set(0, 0.36, 0.18);
    carHead.add(carRed);
    const carYellow = new THREE.Mesh(lensGeo, bulbOffMat);
    carYellow.position.set(0, 0, 0.18);
    carHead.add(carYellow);
    const carGreen = new THREE.Mesh(lensGeo, bulbGreenOnMat);
    carGreen.position.set(0, -0.36, 0.18);
    carHead.add(carGreen);
    unit.add(carHead);

    const pedHead = new THREE.Group();
    pedHead.position.set(0, 2.7, 0);
    pedHead.rotation.y = armDirZ > 0 ? 0 : Math.PI;
    const pedBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.76, 0.36)), darkMetalMat);
    pedHead.add(pedBox);
    const pedRed = new THREE.Mesh(lensGeo, bulbRedOnMat);
    pedRed.position.set(0, 0.18, 0.16);
    pedHead.add(pedRed);
    const pedGreen = new THREE.Mesh(lensGeo, bulbOffMat);
    pedGreen.position.set(0, -0.18, 0.16);
    pedHead.add(pedGreen);

    const ledHousing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.44, 0.24)), darkMetalMat);
    ledHousing.position.set(0, 0.64, 0);
    pedHead.add(ledHousing);

    const ledScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.46, 0.34)), countdownMat);
    ledScreen.position.set(0, 0.64, 0.125);
    pedHead.add(ledScreen);

    unit.add(pedHead);

    group.add(unit);
    colliders.push({ minX: x - 0.35, maxX: x + 0.35, minZ: z - 0.35, maxZ: z + 0.35 });
    svetoforUnits.push({ carRed, carYellow, carGreen, pedRed, pedGreen });
  };

  addSvetoforPole(-3.15, 5.45, 1, -Math.PI / 2);
  addSvetoforPole(3.15, 12.55, -1, Math.PI / 2);

  const requestPost = { x: -3.2, z: 4.35, radius: 2.35 };
  const requestPostSouth = { x: -3.2, z: 13.05, radius: 2.45 };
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

  interface RoadVehicle {
    root: THREE.Group;
    wheels: THREE.Mesh[];
    laneDir: 1 | -1;
    x: number;
    z: number;
    halfLen: number;
    halfWidth: number;
    maxSpeed: number;
    speed: number;
  }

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

  const buildCarModel = (
    bodyColor: number,
    isSuv: boolean,
    laneDir: 1 | -1,
    initX: number,
    maxSpeed: number
  ): RoadVehicle => {
    const root = new THREE.Group();
    const z = laneDir === 1 ? 10.5 : 7.5;
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;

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
    return { root, wheels, laneDir, x: initX, z, halfLen: 1.9, halfWidth: 0.88, maxSpeed, speed: maxSpeed };
  };

  const buildSchoolBusModel = (laneDir: 1 | -1, initX: number, maxSpeed: number): RoadVehicle => {
    const root = new THREE.Group();
    const z = laneDir === 1 ? 10.5 : 7.5;
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;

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
    return { root, wheels, laneDir, x: initX, z, halfLen: 2.9, halfWidth: 1.04, maxSpeed, speed: maxSpeed };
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

  const buildAmbulanceModel = (laneDir: 1 | -1, initX: number, maxSpeed: number): RoadVehicle => {
    const root = new THREE.Group();
    const z = laneDir === 1 ? 10.5 : 7.5;
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;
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
    return { root, wheels, laneDir, x: initX, z, halfLen: 2.25, halfWidth: 0.94, maxSpeed, speed: maxSpeed };
  };

  const buildPolicePatrolModel = (laneDir: 1 | -1, initX: number, maxSpeed: number): RoadVehicle => {
    const root = new THREE.Group();
    const z = laneDir === 1 ? 10.5 : 7.5;
    root.position.set(initX, 0, z);
    root.rotation.y = laneDir === 1 ? 0 : Math.PI;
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
    return { root, wheels, laneDir, x: initX, z, halfLen: 1.95, halfWidth: 0.88, maxSpeed, speed: maxSpeed };
  };

  const vehicles: RoadVehicle[] = [
    buildSchoolBusModel(1, -32, 6.0),
    buildPolicePatrolModel(1, -11, 7.1),
    buildCarModel(0x38bdf8, false, 1, 14, 7.2),
    buildAmbulanceModel(-1, 28, 6.8),
    buildCarModel(0xf43f5e, false, -1, 8, 7.3),
    buildCarModel(0x10b981, true, -1, -18, 6.6),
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
  let penaltyCooldown = 0;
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

    for (let i = 0; i < svetoforUnits.length; i++) {
      const u = svetoforUnits[i];
      u.carRed.material = carsHaveRed ? bulbRedOnMat : bulbOffMat;
      u.carYellow.material = carsHaveYellow ? bulbYellowOnMat : bulbOffMat;
      u.carGreen.material = carsHaveGreen ? bulbGreenOnMat : bulbOffMat;

      u.pedRed.material = pedPhase === 'green' ? bulbOffMat : bulbRedOnMat;
      u.pedGreen.material = pedPhase === 'green' ? bulbGreenOnMat : bulbOffMat;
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

  const ROAD_HALF_SPAN = 46;
  const STOP_LINE_X = 4.2;
  const ZEBRA_HALF_X = 2.7;

  const stepCourtyard = (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: CourtyardStepCallbacks
  ) => {
    const safeDt = Math.min(0.05, dt);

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
        for (let i = 0; i < svetoforUnits.length; i++) {
          svetoforUnits[i].pedGreen.material = blinkOn ? bulbGreenOnMat : bulbOffMat;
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

    // Update Vehicles per lane with stop-line braking, zebra clearance, & following distance
    const carsMustStop = cycleStep !== 'ped_red';

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      let targetSpeed = v.maxSpeed;
      let hardBlockedByAhead = false;

      if (carsMustStop) {
        if (v.laneDir === 1) {
          const frontBumper = v.x + v.halfLen;
          if (frontBumper <= -STOP_LINE_X) {
            const distToStop = Math.max(0, -STOP_LINE_X - 0.3 - frontBumper);
            if (distToStop < 11) {
              targetSpeed = Math.min(targetSpeed, distToStop < 0.25 ? 0 : distToStop * 1.15);
            }
          }
        } else {
          const frontBumper = v.x - v.halfLen;
          if (frontBumper >= STOP_LINE_X) {
            const distToStop = Math.max(0, frontBumper - (STOP_LINE_X + 0.3));
            if (distToStop < 11) {
              targetSpeed = Math.min(targetSpeed, distToStop < 0.25 ? 0 : distToStop * 1.15);
            }
          }
        }
      }

      for (let j = 0; j < vehicles.length; j++) {
        if (i === j || vehicles[j].laneDir !== v.laneDir) continue;
        const other = vehicles[j];
        const forwardGap =
          v.laneDir === 1
            ? (other.x - v.x + ROAD_HALF_SPAN * 2) % (ROAD_HALF_SPAN * 2)
            : (v.x - other.x + ROAD_HALF_SPAN * 2) % (ROAD_HALF_SPAN * 2);
        const minSafeGap = v.halfLen + other.halfLen + 3.2;
        if (forwardGap <= v.halfLen + other.halfLen + 1.4) {
          targetSpeed = 0;
          hardBlockedByAhead = true;
        } else if (forwardGap < minSafeGap + 6.0) {
          const extra = Math.max(0, forwardGap - minSafeGap);
          targetSpeed = Math.min(targetSpeed, extra < 0.2 ? 0 : extra * 1.2);
        }
      }

      if (hardBlockedByAhead) {
        v.speed = 0;
      } else {
        const accel = targetSpeed < v.speed ? 12.0 : 6.5;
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
        const wheelRot = (v.speed * safeDt) / 0.36;
        for (let w = 0; w < v.wheels.length; w++) {
          v.wheels[w].rotation.z -= wheelRot;
        }
      }
    }

    // Crosswalk Safety & Reward Rules
    if (penaltyCooldown > 0) {
      penaltyCooldown = Math.max(0, penaltyCooldown - safeDt);
    }

    const onNorthSidewalk = playerPos.z < 5.8;
    const onSouthSidewalk = playerPos.z > 12.2;
    const onAsphalt = playerPos.z >= 5.8 && playerPos.z <= 12.2;
    const insideZebraX = Math.abs(playerPos.x) <= ZEBRA_HALF_X;

    if (cycleStep === 'ped_red' || !onAsphalt) {
      if (cycleStep === 'ped_red') {
        wasLegallyCrossingInZebra = false;
      }
    }

    const canRewardNow =
      pedPhase === 'green' || (cycleStep === 'to_red_yellow' && wasLegallyCrossingInZebra);

    if (onNorthSidewalk) {
      if (canRewardNow && walkStartSide === 'south' && insideZebraX) {
        callbacks.onCrosswalkReward?.();
      }
      wasLegallyCrossingInZebra = false;
      walkStartSide = Math.abs(playerPos.x) <= 3.6 ? 'north' : null;
    } else if (onSouthSidewalk) {
      if (canRewardNow && walkStartSide === 'north' && insideZebraX) {
        callbacks.onCrosswalkReward?.();
      }
      wasLegallyCrossingInZebra = false;
      walkStartSide = Math.abs(playerPos.x) <= 3.6 ? 'south' : null;
    } else if (onAsphalt) {
      if (!insideZebraX) {
        wasLegallyCrossingInZebra = false;
        if (penaltyCooldown <= 0) {
          penaltyCooldown = 1.8;
          soundEngine.playCarHorn();
          callbacks.onCrosswalkPenalty?.('jaywalking');
          const returnToSouth = walkStartSide === 'south' || playerPos.z > 9.0;
          const safeX = THREE.MathUtils.clamp(playerPos.x, -32.0, 32.0);
          const safeZ = returnToSouth ? 12.8 : 4.8;
          walkStartSide =
            returnToSouth && Math.abs(safeX) <= 3.6
              ? 'south'
              : !returnToSouth && Math.abs(safeX) <= 3.6
                ? 'north'
                : null;
          callbacks.onResetPlayerPos?.(safeX, safeZ);
        }
      } else if (pedPhase === 'green') {
        wasLegallyCrossingInZebra = true;
      } else if (cycleStep === 'to_red_yellow' && wasLegallyCrossingInZebra) {
        // Mid-crossing grace period
      } else if (penaltyCooldown <= 0) {
        wasLegallyCrossingInZebra = false;
        penaltyCooldown = 1.8;
        soundEngine.playCarHorn();
        callbacks.onCrosswalkPenalty?.('red_light');
        const returnToSouth = walkStartSide === 'south' || playerPos.z > 9.0;
        const safeX = THREE.MathUtils.clamp(playerPos.x, -3.4, 3.4);
        const safeZ = returnToSouth ? 12.8 : 4.8;
        walkStartSide = returnToSouth ? 'south' : 'north';
        callbacks.onResetPlayerPos?.(safeX, safeZ);
      }
    }
  };

  const resolveDynamicCollisions = (pos: THREE.Vector3, playerRadius: number) => {
    const r = Math.max(0.45, playerRadius);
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
      maxZ: 16.2,
    },
    colliders,
    trashBins: [],
    posters: [],
    exitTrigger,
    buildingTriggers,
    requestPost,
    isNearRequestPost,
    getTrafficLightState,
    requestGreenLight,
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
