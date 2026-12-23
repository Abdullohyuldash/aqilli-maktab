import * as THREE from 'three';
import { FloorNumber, LibraryPromptState, SeatAnchor, SubjectId } from '../types';
import { ColliderBox, SchoolWorldHandle } from './schoolWorld';
import { createSignboardTexture } from './textures';

export interface LibraryStepCallbacks {
  onPromptChange?: (prompt: LibraryPromptState) => void;
  onOpenBookReader?: () => void;
  onMiniQuestComplete?: () => void;
  onQuietViolation?: (isPenalty: boolean) => void;
}

export interface LibraryWorldHandle extends SchoolWorldHandle {
  exitTrigger: { x: number; z: number; radius: number };
  stepLibrary: (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: LibraryStepCallbacks
  ) => void;
  handleAction: (callbacks: LibraryStepCallbacks) => boolean;
  notifyPlayerJump: (callbacks: LibraryStepCallbacks) => void;
}

interface MisplacedBookItem {
  id: string;
  title: string;
  x: number;
  z: number;
  baseY: number;
  mesh: THREE.Group;
  ring: THREE.Mesh;
  picked: boolean;
  shelved: boolean;
}

interface StudyTableTarget {
  id: string;
  x: number;
  z: number;
  ring: THREE.Mesh;
  disc: THREE.Mesh;
}

const LIB_W = 28;
const LIB_D = 22;
const WALL_H = 5.4;

const RETURN_SHELF_POS = { x: 8.6, z: -8.35 };
const EXIT_TRIGGER = { x: 0, z: 9.2, radius: 2.3 };

function createOakFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C88D55';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  const tones = ['#C68952', '#BA7E48', '#CE945C', '#B47640'];
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      ctx.fillStyle = tones[(row + col + 4) % tones.length];
      ctx.fillRect(x, y, 254, plankH - 2);

      // Subtle wood grain lines
      ctx.strokeStyle = 'rgba(92, 52, 22, 0.14)';
      ctx.lineWidth = 2;
      for (let g = 1; g <= 3; g++) {
        ctx.beginPath();
        ctx.moveTo(x + 8, y + g * 15);
        ctx.lineTo(x + 244, y + g * 15 + (g % 2 === 0 ? 2 : -2));
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(72, 39, 14, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 254, plankH - 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 6);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createLibraryPlaqueTexture(
  title: string,
  subtitle: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#78350F';
  ctx.fillRect(0, 0, 768, 256);

  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(18, 18, 732, 220);

  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, 712, 200);

  ctx.fillStyle = '#78350F';
  ctx.font = '800 50px Outfit, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 384, 102, 660);

  ctx.fillStyle = '#B45309';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subtitle, 384, 174, 660);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function buildLibraryWorld(
  maxAnisotropy = 1,
  castShadow = true
): LibraryWorldHandle {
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

  // Cozy warm ambient & reading lights
  const warmHemi = new THREE.HemisphereLight(0xfffbeb, 0xd6b88e, 0.45);
  group.add(warmHemi);

  const centerWarmLight = new THREE.PointLight(0xffedd5, 22, 24, 1.5);
  centerWarmLight.position.set(0, 4.4, -2.2);
  group.add(centerWarmLight);

  const shelfWarmLight = new THREE.PointLight(0xfef3c7, 16, 18, 1.6);
  shelfWarmLight.position.set(8.6, 3.8, -7.5);
  group.add(shelfWarmLight);

  // =========================================================================
  // FLOOR & WOVEN LIBRARY RUG
  // =========================================================================
  const floorTex = trackTex(createOakFloorTexture(maxAnisotropy));
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.04 })
  );
  const floorMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(LIB_W, LIB_D)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Center warm burgundy rug with gold border
  const rugBorder = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(17.4, 11.4)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.92 }))
  );
  rugBorder.rotation.x = -Math.PI / 2;
  rugBorder.position.set(0, 0.012, -1.8);
  rugBorder.receiveShadow = true;
  group.add(rugBorder);

  const rugInner = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(16.6, 10.6)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.95 }))
  );
  rugInner.rotation.x = -Math.PI / 2;
  rugInner.position.set(0, 0.018, -1.8);
  rugInner.receiveShadow = true;
  group.add(rugInner);

  // =========================================================================
  // CREAM & WOOD-PANELED WALLS (LOW SOUTH PARAPET FOR CLEAR CAMERA)
  // =========================================================================
  const creamWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfdf6e3, roughness: 0.85, metalness: 0.02 })
  );
  const wainscotMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65, metalness: 0.06 })
  );
  const woodTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55, metalness: 0.08 })
  );

  // North wall
  const northUpper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(LIB_W, WALL_H, 0.5)), creamWallMat);
  northUpper.position.set(0, WALL_H / 2, -LIB_D / 2 - 0.25);
  northUpper.receiveShadow = true;
  group.add(northUpper);

  const northWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(LIB_W, 1.35, 0.56)), wainscotMat);
  northWainscot.position.set(0, 0.675, -LIB_D / 2 - 0.22);
  group.add(northWainscot);

  // West & East walls
  [-1, 1].forEach((side) => {
    const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, WALL_H, LIB_D)), creamWallMat);
    wall.position.set(side * (LIB_W / 2 + 0.25), WALL_H / 2, 0);
    wall.receiveShadow = true;
    group.add(wall);

    const wain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 1.35, LIB_D)), wainscotMat);
    wain.position.set(side * (LIB_W / 2 + 0.22), 0.675, 0);
    group.add(wain);
  });

  // Low South parapet wings leaving center doorway open
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 1.45, 0.45)), wainscotMat);
    wing.position.set(side * 8.2, 0.725, LIB_D / 2 + 0.22);
    group.add(wing);

    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.14, 0.55)), woodTrimMat);
    cap.position.set(side * 8.2, 1.48, LIB_D / 2 + 0.22);
    group.add(cap);
  });

  // Inspirational wall plaque at center North wall
  const plaqueTex = trackTex(
    createLibraryPlaqueTexture('KITOB — BILIM MANBAI', 'Kutubxonada tinchlik saqlang', maxAnisotropy)
  );
  const plaqueMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 1.32, 0.12)),
    trackMat(new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.4 }))
  );
  plaqueMesh.position.set(0, 3.05, -LIB_D / 2 + 0.08);
  group.add(plaqueMesh);

  // =========================================================================
  // SOUTH EXIT DOOR ("MAKTABGA QAYTISH")
  // =========================================================================
  const exitGroup = new THREE.Group();
  exitGroup.position.set(0, 0, LIB_D / 2);
  exitGroup.rotation.y = Math.PI;
  group.add(exitGroup);

  const exitFrameMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.15 })
  );
  const exitGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.45,
      roughness: 0.1,
      depthWrite: false,
    })
  );
  const doorWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.48, metalness: 0.05 })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.86 })
  );

  const exitPostL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 3.8, 0.56)), wainscotMat);
  exitPostL.position.set(-1.75, 1.9, -0.1);
  exitGroup.add(exitPostL);

  const exitPostR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 3.8, 0.56)), wainscotMat);
  exitPostR.position.set(1.75, 1.9, -0.1);
  exitGroup.add(exitPostR);

  const exitTransom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.9, 0.42, 0.62)), exitFrameMat);
  exitTransom.position.set(0, 3.82, -0.1);
  exitGroup.add(exitTransom);

  const exitLeftPivot = new THREE.Group();
  exitLeftPivot.position.set(-1.5, 0, -0.1);
  exitGroup.add(exitLeftPivot);

  const exitRightPivot = new THREE.Group();
  exitRightPivot.position.set(1.5, 0, -0.1);
  exitGroup.add(exitRightPivot);

  (
    [
      { pivot: exitLeftPivot, offsetX: 0.72, handleX: 1.24 },
      { pivot: exitRightPivot, offsetX: -0.72, handleX: -1.24 },
    ] as const
  ).forEach(({ pivot, offsetX, handleX }) => {
    const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 3.55, 0.14)), doorWoodMat);
    leaf.position.set(offsetX, 1.78, 0);
    pivot.add(leaf);

    const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 1.55, 0.18)), exitGlassMat);
    glass.position.set(offsetX, 2.35, 0);
    pivot.add(glass);

    const knob = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 10)), brassMat);
    knob.position.set(handleX, 1.58, 0.12);
    pivot.add(knob);
  });

  const exitSignTex = trackTex(
    createSignboardTexture('MAKTABGA QAYTISH', '', '#0EA5E9', maxAnisotropy, 'exit')
  );
  const exitSign = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.3, 1.0, 0.2)),
    trackMat(new THREE.MeshStandardMaterial({ map: exitSignTex, roughness: 0.35 }))
  );
  exitSign.position.set(0, 4.55, 0.02);
  exitGroup.add(exitSign);

  const exitRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.65, 0.11, 12, 42)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0ea5e9,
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
        color: 0x38bdf8,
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
  // BOOKSHELVES ALONG NORTH, WEST, AND EAST WALLS
  // =========================================================================
  const shelfWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.58, metalness: 0.06 })
  );
  const shelfBackMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78 })
  );
  const bookColorHexes = [
    0xdc2626, 0x2563eb, 0x16a34a, 0xd97706, 0x7c3aed, 0x0d9488, 0xe11d48, 0x0284c7, 0xb45309,
  ];
  const bookMats = bookColorHexes.map((c) =>
    trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.05 }))
  );

  const addBookShelf = (
    x: number,
    z: number,
    rotY: number,
    seed: number,
    isReturnShelf = false
  ) => {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(x, 0, z);
    shelfGroup.rotation.y = rotY;
    group.add(shelfGroup);

    const shelfW = 3.8;
    const shelfH = 3.45;
    const shelfD = 0.72;

    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(shelfW, shelfH, 0.08)), shelfBackMat);
    back.position.set(0, shelfH / 2, -shelfD / 2 + 0.04);
    back.castShadow = castShadow;
    shelfGroup.add(back);

    [-shelfW / 2 + 0.07, shelfW / 2 - 0.07].forEach((sx) => {
      const sidePanel = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.14, shelfH, shelfD)),
        shelfWoodMat
      );
      sidePanel.position.set(sx, shelfH / 2, 0);
      sidePanel.castShadow = castShadow;
      shelfGroup.add(sidePanel);
    });

    const plankYs = [0.08, 0.92, 1.76, 2.6, 3.38];
    plankYs.forEach((py, rowIdx) => {
      const plank = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(shelfW, 0.1, shelfD)),
        shelfWoodMat
      );
      plank.position.set(0, py, 0);
      plank.castShadow = castShadow;
      shelfGroup.add(plank);

      if (rowIdx < 4) {
        const leaveGap = isReturnShelf && rowIdx === 1;
        const count = leaveGap ? 10 : 15;
        for (let b = 0; b < count; b++) {
          const idx = (seed * 7 + rowIdx * 13 + b * 3) % bookMats.length;
          const bh = 0.5 + ((b + rowIdx + seed) % 4) * 0.06;
          const bw = 0.14 + ((b + seed) % 3) * 0.03;
          const book = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(bw, bh, 0.44)),
            bookMats[idx]
          );
          const bx = -shelfW / 2 + 0.28 + b * 0.22;
          book.position.set(bx, py + 0.05 + bh / 2, 0.04);
          if (!leaveGap && b === count - 1) {
            book.rotation.z = -0.16;
            book.position.x += 0.05;
          }
          shelfGroup.add(book);
        }
      }
    });

    if (isReturnShelf) {
      const shelfSignTex = trackTex(
        createSignboardTexture('KITOB JAVONI', '', '#D97706', maxAnisotropy, 'library')
      );
      const signMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.8, 0.68, 0.14)),
        trackMat(new THREE.MeshStandardMaterial({ map: shelfSignTex, roughness: 0.35 }))
      );
      signMesh.position.set(0, 3.85, 0.05);
      shelfGroup.add(signMesh);
    }

    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    const halfX = (rotated ? shelfD : shelfW) / 2 + 0.12;
    const halfZ = (rotated ? shelfW : shelfD) / 2 + 0.12;
    colliders.push({
      minX: x - halfX,
      maxX: x + halfX,
      minZ: z - halfZ,
      maxZ: z + halfZ,
    });
  };

  // North wall bookshelves (Rightmost is dedicated Return Shelf!)
  addBookShelf(-8.6, -LIB_D / 2 + 0.42, 0, 1);
  addBookShelf(-4.1, -LIB_D / 2 + 0.42, 0, 2);
  addBookShelf(4.1, -LIB_D / 2 + 0.42, 0, 3);
  addBookShelf(8.6, -LIB_D / 2 + 0.42, 0, 4, true);

  // West wall bookshelves
  addBookShelf(-LIB_W / 2 + 0.42, -5.6, Math.PI / 2, 5);
  addBookShelf(-LIB_W / 2 + 0.42, 0.2, Math.PI / 2, 6);
  addBookShelf(-LIB_W / 2 + 0.42, 6.0, Math.PI / 2, 7);

  // East wall bookshelves
  addBookShelf(LIB_W / 2 - 0.42, -5.6, -Math.PI / 2, 8);
  addBookShelf(LIB_W / 2 - 0.42, 0.2, -Math.PI / 2, 9);
  addBookShelf(LIB_W / 2 - 0.42, 6.0, -Math.PI / 2, 10);

  // Glowing return ring in front of KITOB JAVONI
  const returnRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );
  const returnRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.5, 0.1, 12, 36)),
    returnRingMat
  );
  returnRing.rotation.x = Math.PI / 2;
  returnRing.position.set(RETURN_SHELF_POS.x, 0.08, RETURN_SHELF_POS.z);
  group.add(returnRing);

  const returnDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })
  );
  const returnDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.44, 32)),
    returnDiscMat
  );
  returnDisc.rotation.x = -Math.PI / 2;
  returnDisc.position.set(RETURN_SHELF_POS.x, 0.03, RETURN_SHELF_POS.z);
  group.add(returnDisc);

  // =========================================================================
  // 3 STUDY TABLES WITH CHAIRS & CLASSIC GREEN BANKER LAMPS
  // =========================================================================
  const tableTopMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.46, metalness: 0.06 })
  );
  const chairCushionMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.72 })
  );
  const lampShadeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x15803d,
      emissive: 0x16a34a,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.1,
    })
  );
  const lampBulbMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );

  const studyTables: StudyTableTarget[] = [];
  const seats: SeatAnchor[] = [];
  const tableCoords = [
    { id: 'table_west', x: -6.0, z: -1.6 },
    { id: 'table_center', x: 0, z: -4.2 },
    { id: 'table_east', x: 6.0, z: -1.6 },
  ];

  tableCoords.forEach((tc, idx) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tc.x, 0, tc.z);
    group.add(tGroup);

    // Oak tabletop
    const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 0.12, 1.5)), tableTopMat);
    top.position.y = 0.88;
    top.castShadow = castShadow;
    top.receiveShadow = true;
    tGroup.add(top);

    // 4 table legs
    [
      [-1.16, -0.58],
      [1.16, -0.58],
      [-1.16, 0.58],
      [1.16, 0.58],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.86, 0.12)), wainscotMat);
      leg.position.set(lx, 0.43, lz);
      leg.castShadow = castShadow;
      tGroup.add(leg);
    });

    // Two cushioned reading chairs on South & North sides (with real SeatAnchors)
    [-1, 1].forEach((side) => {
      const cGroup = new THREE.Group();
      cGroup.position.set(side * 0.45, 0, side * 1.05);
      cGroup.rotation.y = side > 0 ? Math.PI : 0;
      tGroup.add(cGroup);

      const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.08, 0.56)), chairCushionMat);
      seat.position.y = 0.48;
      cGroup.add(seat);

      const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.54, 0.08)), wainscotMat);
      back.position.set(0, 0.78, -0.24);
      cGroup.add(back);

      [-0.22, 0.22].forEach((cx) => {
        [-0.22, 0.22].forEach((cz) => {
          const cLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.46, 0.06)), wainscotMat);
          cLeg.position.set(cx, 0.23, cz);
          cGroup.add(cLeg);
        });
      });

      seats.push({
        id: `library_${tc.id}_${side < 0 ? 'north' : 'south'}`,
        kind: 'library',
        label: 'Kutubxona stuli',
        x: tc.x + side * 0.45,
        z: tc.z + side * 1.05,
        seatTopY: 0.52,
        facingYaw: side > 0 ? Math.PI : 0,
        standX: tc.x + side * 0.45,
        standZ: tc.z + side * 1.75,
        radius: 2.05,
      });
    });

    // Classic green Banker Lamp in center-north of tabletop
    const lampBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.07, 14)),
      brassMat
    );
    lampBase.position.set(0, 0.97, -0.2);
    tGroup.add(lampBase);

    const lampStem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.035, 0.04, 0.48, 10)),
      brassMat
    );
    lampStem.position.set(0, 1.22, -0.2);
    tGroup.add(lampStem);

    const lampShade = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 0.16, 12, 1, false)),
      lampShadeMat
    );
    lampShade.rotation.z = Math.PI / 2;
    lampShade.position.set(0, 1.46, -0.1);
    tGroup.add(lampShade);

    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), lampBulbMat);
    bulb.position.set(0, 1.4, -0.1);
    tGroup.add(bulb);

    // Open book resting neatly on the desk
    const openLeft = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.03, 0.44)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.75 }))
    );
    openLeft.position.set(-0.55, 0.96, 0.22);
    openLeft.rotation.z = 0.06;
    tGroup.add(openLeft);

    const openRight = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.03, 0.44)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 }))
    );
    openRight.position.set(-0.23, 0.96, 0.22);
    openRight.rotation.z = -0.06;
    tGroup.add(openRight);

    const bookCover = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.02, 0.48)),
      bookMats[(idx * 2) % bookMats.length]
    );
    bookCover.position.set(-0.39, 0.945, 0.22);
    tGroup.add(bookCover);

    // Warm interactive floor pad around study table
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.15, 0.07, 10, 42)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd97706,
          emissive: 0xd97706,
          emissiveIntensity: 0.25,
          roughness: 0.35,
        })
      )
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(tc.x, 0.05, tc.z);
    group.add(ring);

    const disc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(2.1, 36)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.08,
          depthWrite: false,
        })
      )
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(tc.x, 0.025, tc.z);
    group.add(disc);

    studyTables.push({ id: tc.id, x: tc.x, z: tc.z, ring, disc });

    colliders.push({
      minX: tc.x - 1.48,
      maxX: tc.x + 1.48,
      minZ: tc.z - 1.15,
      maxZ: tc.z + 1.15,
    });
  });

  // =========================================================================
  // LIBRARIAN RECEPTION DESK & FRIENDLY LIBRARIAN NPC
  // =========================================================================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(8.8, 0, 5.4);
  group.add(deskGroup);

  const deskBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 1.08, 3.2)), wainscotMat);
  deskBody.position.set(0, 0.54, 0);
  deskBody.castShadow = castShadow;
  deskGroup.add(deskBody);

  const deskCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.35, 0.1, 3.4)), tableTopMat);
  deskCounter.position.set(-0.05, 1.12, 0);
  deskGroup.add(deskCounter);

  const deskCardBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.26, 0.6)), brassMat);
  deskCardBox.position.set(-0.25, 1.3, -0.75);
  deskGroup.add(deskCardBox);

  // Stacked books on reception counter
  [0, 1, 2].forEach((b) => {
    const sb = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.11, 0.56)),
      bookMats[(b + 4) % bookMats.length]
    );
    sb.position.set(-0.15, 1.22 + b * 0.11, 0.72);
    sb.rotation.y = b * 0.14;
    deskGroup.add(sb);
  });

  colliders.push({
    minX: 8.1,
    maxX: 11.1,
    minZ: 3.65,
    maxZ: 7.15,
  });

  // Friendly Librarian NPC behind desk
  const librarianGroup = new THREE.Group();
  librarianGroup.position.set(10.05, 0, 5.4);
  librarianGroup.rotation.y = -Math.PI / 2;
  group.add(librarianGroup);

  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.7 }));
  const cardiganMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 }));
  const trouserMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 }));
  const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.8 }));

  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.76, 0.2)), trouserMat);
    leg.position.set(lx, 0.38, 0);
    librarianGroup.add(leg);
  });
  const libTorso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.74, 0.3)), cardiganMat);
  libTorso.position.set(0, 1.12, 0);
  librarianGroup.add(libTorso);

  const libHead = new THREE.Group();
  libHead.position.set(0, 1.72, 0);
  librarianGroup.add(libHead);

  const headSphere = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.42, 0.42)), skinMat);
  libHead.add(headSphere);

  const hairCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.18, 0.46)), hairMat);
  hairCap.position.set(0, 0.18, -0.02);
  libHead.add(hairCap);

  // Reading glasses on librarian
  [-0.1, 0.1].forEach((gx) => {
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.065, 0.014, 8, 16)), brassMat);
    rim.position.set(gx, 0.02, 0.22);
    libHead.add(rim);
  });

  const libArmL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.62, 0.16)), cardiganMat);
  libArmL.position.set(-0.37, 1.14, 0);
  librarianGroup.add(libArmL);

  const libArmR = new THREE.Group();
  libArmR.position.set(0.37, 1.4, 0);
  librarianGroup.add(libArmR);
  const libArmRMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.15, 0.62, 0.16)),
    cardiganMat
  );
  libArmRMesh.position.set(0, -0.26, 0);
  libArmR.add(libArmRMesh);

  // =========================================================================
  // MISPLACED BOOKS MINI-QUEST (3 BOOKS ON SIDE BENCHES / STOOLS)
  // =========================================================================
  const pedestalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.52 })
  );
  const goldRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );
  const pagePaperMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.78 })
  );

  const misplacedConfigs = [
    { id: 'book_1', title: 'Alifbo va Ertaklar', x: -9.8, z: -6.4, colorIdx: 0 },
    { id: 'book_2', title: "Matematika Mo'jizalari", x: -9.2, z: 6.2, colorIdx: 1 },
    { id: 'book_3', title: "O'zbekiston Tarixi", x: 9.8, z: 0.4, colorIdx: 2 },
  ];

  const misplacedBooks: MisplacedBookItem[] = misplacedConfigs.map((cfg) => {
    // Low wooden reading bench/stool holding the misplaced book cleanly off the floor
    const stool = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.92, 0.56, 0.78)),
      pedestalMat
    );
    stool.position.set(cfg.x, 0.28, cfg.z);
    stool.castShadow = castShadow;
    group.add(stool);
    colliders.push({
      minX: cfg.x - 0.55,
      maxX: cfg.x + 0.55,
      minZ: cfg.z - 0.48,
      maxZ: cfg.z + 0.48,
    });

    const bookGroup = new THREE.Group();
    const baseY = 0.88;
    bookGroup.position.set(cfg.x, baseY, cfg.z);
    group.add(bookGroup);

    const cover = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.11, 0.58)),
      bookMats[cfg.colorIdx]
    );
    bookGroup.add(cover);

    const pages = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.41, 0.085, 0.53)),
      pagePaperMat
    );
    pages.position.x = 0.02;
    bookGroup.add(pages);

    const spineTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.12, 0.58)),
      brassMat
    );
    spineTrim.position.x = -0.21;
    bookGroup.add(spineTrim);

    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.88, 0.06, 10, 28)),
      goldRingMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cfg.x, 0.06, cfg.z);
    group.add(ring);

    return {
      id: cfg.id,
      title: cfg.title,
      x: cfg.x,
      z: cfg.z,
      baseY,
      mesh: bookGroup,
      ring,
      picked: false,
      shelved: false,
    };
  });

  // Floating carried book indicator above player while holding a misplaced book
  const carriedBookIndicator = new THREE.Group();
  carriedBookIndicator.visible = false;
  group.add(carriedBookIndicator);
  const carriedCover = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.44, 0.1, 0.56)),
    bookMats[3]
  );
  carriedBookIndicator.add(carriedCover);
  const carriedPages = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.39, 0.08, 0.51)),
    pagePaperMat
  );
  carriedPages.position.x = 0.02;
  carriedBookIndicator.add(carriedPages);

  // =========================================================================
  // RUNTIME STATE (ZERO ALLOCATIONS IN STEP LOOP)
  // =========================================================================
  let holdingBook: MisplacedBookItem | null = null;
  let shelvedCount = 0;
  let doorOpenAmount = 0;
  let currentElapsed = 0;
  let lastJumpElapsed = -999;

  let activeActionKind: LibraryPromptState['kind'] = null;
  let activeTargetBook: MisplacedBookItem | null = null;
  let lastPromptKey = '';

  const emitPrompt = (callbacks: LibraryStepCallbacks, prompt: LibraryPromptState) => {
    const key = `${prompt.kind ?? 'none'}|${prompt.bookTitle ?? ''}|${prompt.shelvedCount}|${prompt.carryingBook}`;
    if (key !== lastPromptKey) {
      lastPromptKey = key;
      callbacks.onPromptChange?.(prompt);
    }
  };

  const stepLibrary = (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    callbacks: LibraryStepCallbacks
  ) => {
    currentElapsed = elapsed;

    // Gentle librarian idle animation
    libHead.rotation.y = Math.sin(elapsed * 1.1) * 0.22;
    libArmR.rotation.z = Math.sin(elapsed * 2.4) * 0.14 + 0.18;

    // Exit door swing when approaching South exit
    const exitDist = Math.hypot(playerPos.x - EXIT_TRIGGER.x, playerPos.z - EXIT_TRIGGER.z);
    const targetOpen =
      exitDist < 4.2 ? THREE.MathUtils.clamp((4.2 - exitDist) / 2.2, 0, 0.85) : 0;
    doorOpenAmount = THREE.MathUtils.lerp(doorOpenAmount, targetOpen, Math.min(1, dt * 6.5));
    const swing = doorOpenAmount * (Math.PI * 0.45);
    exitLeftPivot.rotation.y = -swing;
    exitRightPivot.rotation.y = swing;
    exitRing.rotation.z = elapsed * 0.7;

    // Animate unpicked misplaced books
    let nearestBook: MisplacedBookItem | null = null;
    let nearestBookDist = Infinity;

    for (let i = 0; i < misplacedBooks.length; i++) {
      const b = misplacedBooks[i];
      if (!b.picked && !b.shelved) {
        b.mesh.visible = true;
        b.ring.visible = true;
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 3.1 + i * 1.3) * 0.09;
        b.mesh.rotation.y = elapsed * 1.4 + i;
        b.ring.rotation.z = -elapsed * 0.9;

        const d = Math.hypot(playerPos.x - b.x, playerPos.z - b.z);
        if (d < 2.25 && d < nearestBookDist) {
          nearestBookDist = d;
          nearestBook = b;
        }
      } else {
        b.mesh.visible = false;
        b.ring.visible = false;
      }
    }

    // Floating carried book indicator above player
    if (holdingBook) {
      carriedBookIndicator.visible = true;
      carriedBookIndicator.position.set(
        playerPos.x,
        playerPos.y + 2.72 + Math.sin(elapsed * 4.5) * 0.08,
        playerPos.z
      );
      carriedBookIndicator.rotation.y = elapsed * 2.2;
      returnRingMat.emissiveIntensity = 0.85 + Math.sin(elapsed * 5.2) * 0.35;
      returnDiscMat.opacity = 0.28 + Math.sin(elapsed * 5.2) * 0.1;
      const rPulse = 1 + Math.sin(elapsed * 4.5) * 0.08;
      returnRing.scale.set(rPulse, rPulse, 1);
    } else {
      carriedBookIndicator.visible = false;
      returnRingMat.emissiveIntensity = 0.22;
      returnDiscMat.opacity = 0.1;
      returnRing.scale.set(0.95, 0.95, 1);
    }
    returnRing.rotation.z = elapsed * 0.8;

    // Check study tables proximity
    let nearStudyTable = false;
    for (let i = 0; i < studyTables.length; i++) {
      const t = studyTables[i];
      const dist = Math.hypot(playerPos.x - t.x, playerPos.z - t.z);
      const active = dist <= 2.75;
      if (active) nearStudyTable = true;
      const rMat = t.ring.material as THREE.MeshStandardMaterial;
      const dMat = t.disc.material as THREE.MeshBasicMaterial;
      rMat.emissiveIntensity = active ? 0.85 + Math.sin(elapsed * 4.2) * 0.25 : 0.22;
      dMat.opacity = active ? 0.2 + Math.sin(elapsed * 4.2) * 0.05 : 0.07;
    }

    // Determine highest-priority contextual E prompt
    const distToShelf = Math.hypot(
      playerPos.x - RETURN_SHELF_POS.x,
      playerPos.z - RETURN_SHELF_POS.z
    );

    if (holdingBook && distToShelf <= 2.35) {
      activeActionKind = 'return_shelf';
      activeTargetBook = holdingBook;
      emitPrompt(callbacks, {
        kind: 'return_shelf',
        bookTitle: holdingBook.title,
        shelvedCount,
        totalBooks: misplacedBooks.length,
        carryingBook: true,
      });
    } else if (!holdingBook && nearestBook) {
      activeActionKind = 'pickup_book';
      activeTargetBook = nearestBook;
      emitPrompt(callbacks, {
        kind: 'pickup_book',
        bookTitle: nearestBook.title,
        shelvedCount,
        totalBooks: misplacedBooks.length,
        carryingBook: false,
      });
    } else if (nearStudyTable) {
      activeActionKind = 'study_table';
      activeTargetBook = null;
      emitPrompt(callbacks, {
        kind: 'study_table',
        shelvedCount,
        totalBooks: misplacedBooks.length,
        carryingBook: Boolean(holdingBook),
      });
    } else {
      activeActionKind = null;
      activeTargetBook = null;
      emitPrompt(callbacks, {
        kind: null,
        bookTitle: holdingBook?.title,
        shelvedCount,
        totalBooks: misplacedBooks.length,
        carryingBook: Boolean(holdingBook),
      });
    }
  };

  const handleAction = (callbacks: LibraryStepCallbacks): boolean => {
    if (activeActionKind === 'return_shelf' && holdingBook) {
      holdingBook.shelved = true;
      holdingBook = null;
      shelvedCount += 1;
      activeActionKind = null;
      activeTargetBook = null;

      emitPrompt(callbacks, {
        kind: null,
        shelvedCount,
        totalBooks: misplacedBooks.length,
        carryingBook: false,
      });

      if (shelvedCount >= misplacedBooks.length) {
        callbacks.onMiniQuestComplete?.();
      }
      return true;
    }

    if (activeActionKind === 'pickup_book' && activeTargetBook && !holdingBook) {
      activeTargetBook.picked = true;
      holdingBook = activeTargetBook;
      activeActionKind = null;
      emitPrompt(callbacks, {
        kind: null,
        bookTitle: holdingBook.title,
        shelvedCount,
        totalBooks: misplacedBooks.length,
        carryingBook: true,
      });
      return true;
    }

    if (activeActionKind === 'study_table') {
      callbacks.onOpenBookReader?.();
      return true;
    }

    return false;
  };

  const notifyPlayerJump = (callbacks: LibraryStepCallbacks) => {
    if (currentElapsed - lastJumpElapsed < 1.1) return;
    const isRepeat = lastJumpElapsed >= 0 && currentElapsed - lastJumpElapsed <= 10.0;
    lastJumpElapsed = currentElapsed;
    callbacks.onQuietViolation?.(isRepeat);
  };

  const updateWorld = (
    _dt: number,
    _elapsed: number,
    _activeSubject: SubjectId,
    _playerPos: THREE.Vector3
  ) => {
    // Handled by stepLibrary inside SchoolCanvas3D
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
    stepLibrary,
    handleAction,
    notifyPlayerJump,
    updateWorld,
    dispose,
  };
}
