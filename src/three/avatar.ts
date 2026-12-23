import * as THREE from 'three';
import { AvatarEmote, EquippedAccessories, PlayerGender, ShopItemId, TrashKind } from '../types';
import { createContactShadowTexture } from './textures';


// =========================================================================
// SHARED MODULE-LEVEL AVATAR PROCEDURAL TEXTURE CACHE (never disposed per-avatar)
// =========================================================================
const sharedAvatarTextures: Record<string, THREE.CanvasTexture | undefined> = {};

function getSharedAvatarTexture(key: string, factory: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const cached = sharedAvatarTextures[key];
  if (cached) return cached;
  const created = factory();
  sharedAvatarTextures[key] = created;
  return created;
}

  function createSharedXonAtlasTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(0, 0, 256, 256);

      const cols = 4;
      const rows = 4;
      const colW = 256 / cols;
      const rowH = 256 / rows;
      const palette = ['#FACC15', '#16A34A', '#06B6D4', '#F97316'];
      for (let c = 0; c < cols; c++) {
        const cx = c * colW + colW / 2;
        for (let row = 0; row < rows; row++) {
          const color = palette[(c + row) % palette.length];
          const cy = row * rowH + rowH / 2;
          // Crisp crimson-gold feathered border + vivid jewel-toned ikat lozenge
          ctx.fillStyle = '#991B1B';
          ctx.beginPath();
          ctx.moveTo(cx, cy - 28);
          ctx.lineTo(cx + colW * 0.4, cy);
          ctx.lineTo(cx, cy + 28);
          ctx.lineTo(cx - colW * 0.4, cy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 22);
          ctx.lineTo(cx + colW * 0.31, cy);
          ctx.lineTo(cx, cy + 22);
          ctx.lineTo(cx - colW * 0.31, cy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(cx, cy - 8);
          ctx.lineTo(cx + 5, cy);
          ctx.lineTo(cx, cy + 8);
          ctx.lineTo(cx - 5, cy);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.4, 1.4);
    tex.needsUpdate = true;
    return tex;
  }
  function createSharedAdrasTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(0, 0, 256, 256);

      const cols = 4;
      const colW = 256 / cols;
      for (let c = 0; c < cols; c++) {
        const x = c * colW;
        ctx.fillStyle = c % 2 === 0 ? '#0284C7' : '#0369A1';
        ctx.fillRect(x, 0, colW, 256);
        const cx = x + colW / 2;
        for (let r = 0; r < 5; r++) {
          const cy = r * 52 + ((c % 2) * 26);
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.moveTo(cx, cy - 21);
          ctx.lineTo(cx + colW * 0.36, cy);
          ctx.lineTo(cx, cy + 21);
          ctx.lineTo(cx - colW * 0.36, cy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(cx, cy - 12);
          ctx.lineTo(cx + colW * 0.2, cy);
          ctx.lineTo(cx, cy + 12);
          ctx.lineTo(cx - colW * 0.2, cy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#FDE047';
          ctx.fillRect(cx - 3, cy - 3, 6, 6);
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.25, 1.25);
    tex.needsUpdate = true;
    return tex;
  }
  function createSharedBeqasamTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const stripes = [
        { w: 18, color: '#059669' },
        { w: 7, color: '#FBBF24' },
        { w: 12, color: '#0F766E' },
        { w: 8, color: '#1E3A8A' },
        { w: 16, color: '#059669' },
        { w: 6, color: '#F8FAFC' },
        { w: 14, color: '#047857' },
        { w: 8, color: '#1E3A8A' },
      ];
      let x = 0;
      let idx = 0;
      while (x < 256) {
        const s = stripes[idx % stripes.length];
        ctx.fillStyle = s.color;
        ctx.fillRect(x, 0, s.w, 256);
        x += s.w;
        idx++;
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 1);
    tex.needsUpdate = true;
    return tex;
  }
  function createSharedPlaidSkirtTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#881337';
      ctx.fillRect(0, 0, 256, 256);
      // Bold navy check bands
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      for (let i = 0; i < 256; i += 85) {
        ctx.fillRect(i, 0, 22, 256);
        ctx.fillRect(0, i, 256, 20);
      }
      // Crisp white & gold check grid lines matching Shop SVG
      for (let i = 44; i < 256; i += 85) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(i, 0, 5, 256);
        ctx.fillRect(0, i, 256, 5);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(i + 12, 0, 3, 256);
        ctx.fillRect(0, i + 12, 256, 3);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.35, 1.35);
    tex.needsUpdate = true;
    return tex;
  }
    function createSharedMargilonAtlasTexture(): THREE.CanvasTexture {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#DB2777';
        ctx.fillRect(0, 0, 256, 256);
        const cols = 4;
        const rows = 4;
        const colW = 256 / cols;
        const rowH = 256 / rows;
        const colors = ['#FACC15', '#06B6D4', '#F8FAFC', '#10B981'];
        for (let c = 0; c < cols; c++) {
          const cx = c * colW + colW / 2;
          for (let r = 0; r < rows; r++) {
            const col = colors[(c + r) % colors.length];
            const cy = r * rowH + rowH / 2;
            ctx.fillStyle = '#BE185D';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 26);
            ctx.lineTo(cx + colW * 0.38, cy);
            ctx.lineTo(cx, cy + 26);
            ctx.lineTo(cx - colW * 0.38, cy);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 20);
            ctx.lineTo(cx + colW * 0.29, cy);
            ctx.lineTo(cx, cy + 20);
            ctx.lineTo(cx - colW * 0.29, cy);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(cx - 3.5, cy - 5, 7, 10);
          }
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1.5, 1.5);
      tex.needsUpdate = true;
      return tex;
    }
    function createSharedMathCubeTexture(): THREE.CanvasTexture {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#312E81';
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.45)';
        ctx.lineWidth = 2;
        for (let i = 0; i <= 256; i += 32) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 256);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(256, i);
          ctx.stroke();
        }
        // Colorful geometric math shapes & symbols
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(28, 30, 44, 44);
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.moveTo(192, 26);
        ctx.lineTo(226, 74);
        ctx.lineTo(158, 74);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.arc(64, 190, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F43F5E';
        ctx.font = 'bold 44px monospace';
        ctx.fillText('π', 168, 150);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText('+ − × ÷', 42, 134);
        ctx.fillStyle = '#FDE047';
        ctx.font = 'bold 32px monospace';
        ctx.fillText('123', 148, 210);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    }
    function createSharedCosmosStarTexture(): THREE.CanvasTexture {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 256, 256);
        grad.addColorStop(0, '#1E1B4B');
        grad.addColorStop(0.5, '#5B21B6');
        grad.addColorStop(1, '#312E81');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);

        const stars = [
          [32, 34, 4], [88, 28, 3], [146, 52, 5], [212, 36, 3],
          [48, 102, 3], [120, 92, 4], [198, 118, 5], [76, 168, 5],
          [148, 162, 3], [220, 186, 4], [42, 224, 4], [116, 228, 3],
          [184, 232, 4],
        ];
        for (const [sx, sy, sr] of stars) {
          ctx.fillStyle = sr >= 5 ? '#FDE047' : '#F8FAFC';
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(32, 34);
        ctx.lineTo(88, 28);
        ctx.lineTo(146, 52);
        ctx.lineTo(198, 118);
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    }
    function createSharedChessboardTexture(): THREE.CanvasTexture {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const size = 256 / 4;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? '#F8FAFC' : '#0F172A';
            ctx.fillRect(c * size, r * size, size + 1, size + 1);
          }
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1.5, 0.75);
      tex.needsUpdate = true;
      return tex;
    }
    function createSharedRainbowHoloTexture(): THREE.CanvasTexture {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 256, 256);
        grad.addColorStop(0.0, '#EC4899');
        grad.addColorStop(0.2, '#F59E0B');
        grad.addColorStop(0.4, '#10B981');
        grad.addColorStop(0.6, '#06B6D4');
        grad.addColorStop(0.8, '#6366F1');
        grad.addColorStop(1.0, '#A855F7');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);

        // Diagonal prism light streaks
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        for (let i = -256; i < 512; i += 64) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + 18, 0);
          ctx.lineTo(i - 120, 256);
          ctx.lineTo(i - 138, 256);
          ctx.closePath();
          ctx.fill();
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.needsUpdate = true;
      return tex;
    }
  function createSharedGoldGradientTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0.0, '#FFF3B0');
      grad.addColorStop(0.28, '#FACC15');
      grad.addColorStop(0.56, '#F59E0B');
      grad.addColorStop(0.82, '#B45309');
      grad.addColorStop(1.0, '#FFF3B0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Subtle diagonal specular shimmer bands
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(40, 0);
      ctx.lineTo(86, 0);
      ctx.lineTo(20, 256);
      ctx.lineTo(-26, 256);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 248, 200, 0.22)';
      ctx.beginPath();
      ctx.moveTo(175, 0);
      ctx.lineTo(208, 0);
      ctx.lineTo(142, 256);
      ctx.lineTo(109, 256);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

function createSharedCarryBadgeTexture(): THREE.CanvasTexture {
    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 512;
    badgeCanvas.height = 112;
    const bctx = badgeCanvas.getContext('2d');
    if (bctx) {
      bctx.clearRect(0, 0, 512, 112);
      const r = 42;
      bctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
      bctx.beginPath();
      bctx.roundRect(12, 14, 488, 84, r);
      bctx.fill();
      bctx.lineWidth = 4;
      bctx.strokeStyle = '#34D399';
      bctx.stroke();

      // Vector trash-bin icon on left
      bctx.fillStyle = '#34D399';
      bctx.fillRect(46, 42, 24, 30);
      bctx.fillRect(42, 36, 32, 6);
      bctx.fillRect(52, 30, 12, 6);
      bctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
      bctx.fillRect(52, 48, 4, 18);
      bctx.fillRect(60, 48, 4, 18);

      bctx.font = 'bold 28px "Plus Jakarta Sans", system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
      bctx.fillStyle = '#ECFDF5';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillText('Axlat qutisiga olib boring', 280, 57);
    }
    const badgeTex = new THREE.CanvasTexture(badgeCanvas);
    badgeTex.colorSpace = THREE.SRGBColorSpace;
    return badgeTex;
}

export interface RobloxAvatarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  shadowDisc: THREE.Mesh;
  shirtMaterials: THREE.MeshStandardMaterial[];
  accessories: {
    whiteShirtTie: THREE.Group;
    schoolVest: THREE.Group;
    formalBlazer: THREE.Group;
    boyBeqasamYaktak: THREE.Group;
    boyAdrasVest: THREE.Group;
    boyZardoziKamzul: THREE.Group;
    boyClassicCardigan: THREE.Group;
    boyBordoAcademy: THREE.Group;
    boyGreenAcademy: THREE.Group;
    boyNavruzRoyal: THREE.Group;
    boyLabCoat: THREE.Group;
    girlBlouseSkirt: THREE.Group;
    girlVestSkirt: THREE.Group;
    girlApronUniform: THREE.Group;
    girlXonAtlas: THREE.Group;
    girlAdrasVest: THREE.Group;
    girlZardoziKamzul: THREE.Group;
    girlClassicCardigan: THREE.Group;
    girlNavruzRoyal: THREE.Group;
    girlBordoAcademy: THREE.Group;
    girlSpringSarafan: THREE.Group;
    girlLabCoat: THREE.Group;
    sportUniform: THREE.Group;
    ceremonialUniform: THREE.Group;
    chustDoppi: THREE.Group;
    girlWhiteBows: THREE.Group;
    iroqiDoppi: THREE.Group;
    scholarCap: THREE.Group;
    margilonAtlasDoppi: THREE.Group;
    zardoziBukharaDoppi: THREE.Group;
    poshshoDoppi: THREE.Group;
    girlAtlasBows: THREE.Group;
    schoolSportCap: THREE.Group;
    classicBeret: THREE.Group;
    winterKnitHat: THREE.Group;
    olympiadCrown: THREE.Group;
    royalChampionCrown: THREE.Group;
    techVisorHeadband: THREE.Group;
    basicBackpack: THREE.Group;
    classicSatchel: THREE.Group;
    goldBackpack: THREE.Group;
    ecoGreenBackpack: THREE.Group;
    floralPinkBackpack: THREE.Group;
    sportGymBag: THREE.Group;
    xonAtlasBackpack: THREE.Group;
    adrasBlueBackpack: THREE.Group;
    mathCubeBackpack: THREE.Group;
    cosmosStarBackpack: THREE.Group;
    chessLogicSatchel: THREE.Group;
    velvetZardoziBag: THREE.Group;
    emeraldGemBag: THREE.Group;
    rainbowHoloBag: THREE.Group;
    shimmeringGoldGradientBag: THREE.Group;
    schoolWatch: THREE.Group;
    digitalSportWatch: THREE.Group;
    silverNationalWatch: THREE.Group;
    goldAcademicWatch: THREE.Group;
    smartStudentWatch: THREE.Group;
    honorMedal: THREE.Group;
    bronzeEffortMedal: THREE.Group;
    silverOlympiadMedal: THREE.Group;
    diamondHonorOrder: THREE.Group;
    scholarBook: THREE.Group;
    encyclopediaBook: THREE.Group;
    navoiyLiteratureBook: THREE.Group;
    englishDictionaryBook: THREE.Group;
    mathDrawingFolder: THREE.Group;
    studentTablet: THREE.Group;
    championGoldTrophy: THREE.Group;
    juniorSilverTrophy: THREE.Group;
    scholarGlasses: THREE.Group;
  };
  setShirtColor: (hex: string) => void;
  setHairColor: (hex: string) => void;
  setAccentColor: (hex: string) => void;
  setGender: (gender: PlayerGender) => void;
  applyAccessories: (equipped: EquippedAccessories) => void;
  setHeldTrash: (kind: TrashKind | null) => void;
  setGymWear: (enabled: boolean) => void;
  triggerEmote: (emote: AvatarEmote, durationSec?: number) => void;
  clearEmote: () => void;
  isEmoteActive: () => boolean;
  getActiveEmote: () => AvatarEmote | null;
  setSeated: (seated: boolean, seatTopY?: number, isTableSeat?: boolean) => void;
  isSeated: () => boolean;
  updateAnimation: (dt: number, speedRatio: number, isAirborne: boolean, yHeight: number) => void;
  dispose: () => void;
}

export interface AvatarStyleOptions {
  gender?: PlayerGender;
  variant?: 'student' | 'teacher';
  hairColor?: string;
  ribbonColor?: string;
  coachTracksuit?: boolean;
}

export function createRobloxAvatar(
  initialShirtColor: string,
  initialEquipped: EquippedAccessories,
  castShadow = true,
  options: AvatarStyleOptions = {}
): RobloxAvatarRig {
  let currentGender: PlayerGender = options.gender ?? 'boy';
  const variant = options.variant ?? 'student';
  const isTeacher = variant === 'teacher';
  const isCoach = Boolean(options.coachTracksuit);

  let baseShirtHex = initialShirtColor;
  let baseAccentHex = options.ribbonColor ?? '#FDE047';
  let currentEquipped: EquippedAccessories = { ...initialEquipped };

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Teacher stands taller than students for clear visual hierarchy
  if (isTeacher) {
    if (currentGender === 'girl') {
      root.scale.set(1.06, 1.15, 1.06);
    } else {
      root.scale.set(1.14, 1.18, 1.14);
    }
  }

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

  // Shared PBR Materials with varied roughness/metalness for tactile Roblox brick feel
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfcd2a2, roughness: 0.55, metalness: 0.02 })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(options.hairColor ?? (currentGender === 'girl' ? '#3B2314' : '#2C221E')),
      roughness: 0.78,
      metalness: 0.05,
    })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({ color: new THREE.Color(initialShirtColor), roughness: 0.48, metalness: 0.06 })
  );
  const sleeveMat = trackMat(
    new THREE.MeshStandardMaterial({ color: new THREE.Color(initialShirtColor), roughness: 0.52, metalness: 0.04 })
  );
  const collarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.04 })
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isTeacher ? 0x0f172a : currentGender === 'girl' ? 0xf8fafc : 0x1e3a5f,
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  const skirtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialShirtColor).lerp(new THREE.Color('#0F172A'), 0.14),
      roughness: 0.56,
      metalness: 0.04,
    })
  );
  const skirtPleatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialShirtColor).lerp(new THREE.Color('#0F172A'), 0.3),
      roughness: 0.62,
      metalness: 0.04,
    })
  );
  const skirtHemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialShirtColor).lerp(new THREE.Color('#0F172A'), 0.24),
      roughness: 0.52,
      metalness: 0.06,
    })
  );
  const waistTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(options.ribbonColor ?? '#FDE047'),
      roughness: 0.4,
      metalness: 0.08,
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: currentGender === 'girl' ? 0x334155 : 0x1e293b,
      roughness: 0.4,
      metalness: 0.1,
    })
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6, metalness: 0.02 })
  );
  const eyeWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.05 })
  );
  const darkFeatureMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.1 })
  );
  const smileMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.4, metalness: 0.02 })
  );

  // Reusable accent PBR materials for national & school accessories
  const goldMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.18, metalness: 0.88 })
  );
  const goldDeepMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.28, metalness: 0.8 })
  );
  const silverMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 })
  );
  const navyClothMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.56, metalness: 0.04 })
  );
  const blazerDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.48, metalness: 0.08 })
  );
  const crimsonClothMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.44, metalness: 0.06 })
  );
  const crispWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.02 })
  );

  const enableShadows = (mesh: THREE.Mesh) => {
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    return mesh;
  };

  const createRectFrustumGeo = (
    topW: number,
    topD: number,
    botW: number,
    botD: number,
    height: number
  ): THREE.BufferGeometry => {
    const h = height / 2;
    const tx = topW / 2;
    const tz = topD / 2;
    const bx = botW / 2;
    const bz = botD / 2;

    const p: number[] = [];
    const uvs: number[] = [];
    const tri = (
      ax: number,
      ay: number,
      az: number,
      bxx: number,
      byy: number,
      bzz: number,
      cx: number,
      cy: number,
      cz: number,
      au: number,
      av: number,
      bu: number,
      bv: number,
      cu: number,
      cv: number
    ) => {
      p.push(ax, ay, az, bxx, byy, bzz, cx, cy, cz);
      uvs.push(au, av, bu, bv, cu, cv);
    };

    // Front (+Z)
    tri(-tx, h, tz, -bx, -h, bz, bx, -h, bz, 0, 1, 0, 0, 1, 0);
    tri(-tx, h, tz, bx, -h, bz, tx, h, tz, 0, 1, 1, 0, 1, 1);
    // Back (-Z)
    tri(tx, h, -tz, bx, -h, -bz, -bx, -h, -bz, 0, 1, 0, 0, 1, 0);
    tri(tx, h, -tz, -bx, -h, -bz, -tx, h, -tz, 0, 1, 1, 0, 1, 1);
    // Left (-X)
    tri(-tx, h, -tz, -bx, -h, -bz, -bx, -h, bz, 0, 1, 0, 0, 1, 0);
    tri(-tx, h, -tz, -bx, -h, bz, -tx, h, tz, 0, 1, 1, 0, 1, 1);
    // Right (+X)
    tri(tx, h, tz, bx, -h, bz, bx, -h, -bz, 0, 1, 0, 0, 1, 0);
    tri(tx, h, tz, bx, -h, -bz, tx, h, -tz, 0, 1, 1, 0, 1, 1);
    // Top (+Y)
    tri(-tx, h, -tz, -tx, h, tz, tx, h, tz, 0, 0, 0, 1, 1, 1);
    tri(-tx, h, -tz, tx, h, tz, tx, h, -tz, 0, 0, 1, 1, 1, 0);
    // Bottom (-Y)
    tri(-bx, -h, bz, -bx, -h, -bz, bx, -h, -bz, 0, 0, 0, 1, 1, 1);
    tri(-bx, -h, bz, bx, -h, -bz, bx, -h, bz, 0, 0, 1, 1, 1, 0);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return trackGeo(geo);
  };

  // --- LEGS (Bottom-center grounded at y = 0) ---
  const makeLeg = (xOffset: number): { pivot: THREE.Group; sportStripe: THREE.Mesh } => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.92, 0);

    const upperLeg = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.74, 0.42)), pantsMat));
    upperLeg.position.y = -0.37;
    pivot.add(upperLeg);

    // Sport tracksuit crisp white side stripe
    const sportStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.03, 0.72, 0.085)),
      crispWhiteMat
    );
    sportStripe.position.set(xOffset < 0 ? -0.192 : 0.192, -0.37, 0);
    sportStripe.visible = false;
    pivot.add(sportStripe);

    const shoe = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.14, 0.5)), shoeMat));
    shoe.position.set(0, -0.79, 0.04);
    pivot.add(shoe);

    const sole = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.06, 0.52)), soleMat));
    sole.position.set(0, -0.89, 0.04);
    pivot.add(sole);

    bodyGroup.add(pivot);
    return { pivot, sportStripe };
  };

  const leftLeg = makeLeg(-0.22);
  const rightLeg = makeLeg(0.22);
  const leftLegPivot = leftLeg.pivot;
  const rightLegPivot = rightLeg.pivot;

  // --- TORSO (y from 0.92 to 1.88, center at 1.40) ---
  const torso = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.96, 0.48)), shirtMat));
  torso.position.y = 1.4;
  bodyGroup.add(torso);

  const collar = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.1, 0.51)), collarMat));
  collar.position.set(0, 1.84, 0.01);
  bodyGroup.add(collar);

  // Dynamic Gender Waist/Lower-Body Groups (allows live boy <-> girl switching!)
  const boyLowerGroup = new THREE.Group();
  {
    const belt = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.11, 0.5)), darkFeatureMat));
    belt.position.set(0, 0.97, 0);
    boyLowerGroup.add(belt);

    const beltBuckle = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.12, 0.06)), goldMetalMat));
    beltBuckle.position.set(0, 0.97, 0.25);
    boyLowerGroup.add(beltBuckle);
  }
  bodyGroup.add(boyLowerGroup);

  const girlLowerGroup = new THREE.Group();
  const girlWaistRibbon = enableShadows(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.09, 0.525)), waistTrimMat)
  );
  girlWaistRibbon.position.set(0, 0.955, 0);
  girlLowerGroup.add(girlWaistRibbon);

  const girlSkirtGroup = new THREE.Group();
  {
    // Crisp flat-faceted A-line rectangular frustum skirt (zero smooth-shading artifacts, flush waist fit!)
    const skirtBody = enableShadows(
      new THREE.Mesh(createRectFrustumGeo(0.9, 0.51, 1.12, 0.74, 0.4), skirtMat)
    );
    skirtBody.position.set(0, 0.745, 0);
    girlSkirtGroup.add(skirtBody);

    // Tailored hem border band
    const skirtHem = new THREE.Mesh(
      createRectFrustumGeo(1.1, 0.715, 1.132, 0.748, 0.042),
      skirtHemMat
    );
    skirtHem.position.set(0, 0.558, 0);
    girlSkirtGroup.add(skirtHem);

    // Front & back box-pleat vertical ribs angled cleanly along the frustum slope
    const fbAngle = Math.atan2(0.115, 0.4); // 0.2798 rad
    [-0.27, 0, 0.27].forEach((px) => {
      const frontPleat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.052, 0.375, 0.024)),
        skirtPleatMat
      );
      frontPleat.position.set(px, 0.745, 0.312);
      frontPleat.rotation.x = -fbAngle;
      girlSkirtGroup.add(frontPleat);

      const backPleat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.052, 0.375, 0.024)),
        skirtPleatMat
      );
      backPleat.position.set(px, 0.745, -0.312);
      backPleat.rotation.x = fbAngle;
      girlSkirtGroup.add(backPleat);
    });

    // Left & right side pleat accents
    const sideAngle = Math.atan2(0.11, 0.4); // 0.268 rad
    [-1, 1].forEach((side) => {
      const sidePleat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.024, 0.375, 0.065)),
        skirtPleatMat
      );
      sidePleat.position.set(side * 0.505, 0.745, 0);
      sidePleat.rotation.z = side * sideAngle;
      girlSkirtGroup.add(sidePleat);
    });
  }
  girlLowerGroup.add(girlSkirtGroup);
  bodyGroup.add(girlLowerGroup);

  // Formal Teacher Outfits (male necktie suit vs female tailored blazer, blouse, silk scarf & midi skirt)
  const maleTeacherOutfitGroup = new THREE.Group();
  const femaleTeacherOutfitGroup = new THREE.Group();
  const femaleTeacherLowerGroup = new THREE.Group();
  if (isTeacher) {
    const whiteShirtFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.72, 0.04)), collarMat);
    whiteShirtFront.position.set(0, 1.46, 0.245);
    maleTeacherOutfitGroup.add(whiteShirtFront);

    const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.11, 0.06)), crimsonClothMat);
    tieKnot.position.set(0, 1.74, 0.26);
    maleTeacherOutfitGroup.add(tieKnot);

    const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.5, 0.055)), crimsonClothMat);
    tieBlade.position.set(0, 1.44, 0.26);
    maleTeacherOutfitGroup.add(tieBlade);
    bodyGroup.add(maleTeacherOutfitGroup);

    // Female teacher tailored blouse V-front, soft lapels, draped silk scarf + gold brooch & blazer buttons
    const blouseFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.7, 0.042)), crispWhiteMat);
    blouseFront.position.set(0, 1.46, 0.244);
    femaleTeacherOutfitGroup.add(blouseFront);

    [-0.14, 0.14].forEach((cx) => {
      const collarWing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.095, 0.055)), crispWhiteMat));
      collarWing.position.set(cx, 1.81, 0.252);
      collarWing.rotation.z = cx < 0 ? -0.18 : 0.18;
      femaleTeacherOutfitGroup.add(collarWing);
    });

    [-0.2, 0.2].forEach((lx) => {
      const lapel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.46, 0.048)), skirtHemMat));
      lapel.position.set(lx, 1.6, 0.256);
      lapel.rotation.z = lx < 0 ? 0.18 : -0.18;
      femaleTeacherOutfitGroup.add(lapel);
    });

    // Graceful draped silk neck scarf & gold pearl brooch (distinct from male necktie)
    const scarfKnot = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.11, 0.065)), waistTrimMat));
    scarfKnot.position.set(0, 1.72, 0.262);
    femaleTeacherOutfitGroup.add(scarfKnot);

    const scarfTailL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.22, 0.045)), waistTrimMat);
    scarfTailL.position.set(-0.045, 1.57, 0.262);
    scarfTailL.rotation.z = -0.14;
    femaleTeacherOutfitGroup.add(scarfTailL);

    const scarfTailR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, 0.17, 0.042)), waistTrimMat);
    scarfTailR.position.set(0.048, 1.59, 0.26);
    scarfTailR.rotation.z = 0.18;
    femaleTeacherOutfitGroup.add(scarfTailR);

    const brooch = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.03, 12)), goldMetalMat);
    brooch.rotation.x = Math.PI / 2;
    brooch.position.set(0, 1.72, 0.285);
    femaleTeacherOutfitGroup.add(brooch);

    [1.26, 1.11].forEach((by) => {
      const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12)), goldMetalMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0.11, by, 0.258);
      femaleTeacherOutfitGroup.add(btn);
    });
    bodyGroup.add(femaleTeacherOutfitGroup);

    // Female teacher dignified knee-length / midi tailored skirt & waist sash
    const teacherBelt = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.085, 0.525)), waistTrimMat));
    teacherBelt.position.set(0, 0.955, 0);
    femaleTeacherLowerGroup.add(teacherBelt);

    const teacherBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.095, 0.05)), goldMetalMat);
    teacherBuckle.position.set(0, 0.955, 0.26);
    femaleTeacherLowerGroup.add(teacherBuckle);

    const midiSkirt = enableShadows(
      new THREE.Mesh(createRectFrustumGeo(0.9, 0.51, 1.1, 0.72, 0.64), skirtMat)
    );
    midiSkirt.position.set(0, 0.63, 0);
    femaleTeacherLowerGroup.add(midiSkirt);

    const midiHem = new THREE.Mesh(
      createRectFrustumGeo(1.08, 0.7, 1.112, 0.732, 0.045),
      skirtHemMat
    );
    midiHem.position.set(0, 0.325, 0);
    femaleTeacherLowerGroup.add(midiHem);

    const midiSlopeAngle = Math.atan2(0.105, 0.64);
    [-0.22, 0.22].forEach((px) => {
      const frontFold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.59, 0.024)), skirtPleatMat);
      frontFold.position.set(px, 0.63, 0.305);
      frontFold.rotation.x = -midiSlopeAngle;
      femaleTeacherLowerGroup.add(frontFold);

      const backFold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.59, 0.024)), skirtPleatMat);
      backFold.position.set(px, 0.63, -0.305);
      backFold.rotation.x = midiSlopeAngle;
      femaleTeacherLowerGroup.add(backFold);
    });
    bodyGroup.add(femaleTeacherLowerGroup);
  }

  // --- ARMS (Shoulder pivot at y = 1.80) ---
  const makeArm = (
    xOffset: number
  ): { pivot: THREE.Group; cuff: THREE.Mesh; sportStripe: THREE.Mesh; ceremonialCuff: THREE.Mesh } => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.8, 0);

    const sleeve = enableShadows(
      new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, isTeacher ? 0.62 : 0.46, 0.36)), sleeveMat)
    );
    sleeve.position.y = isTeacher ? -0.3 : -0.22;
    pivot.add(sleeve);

    // Optional long-sleeve extension for formal / sport outfits
    const cuff = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.31, 0.22, 0.35)), sleeveMat));
    cuff.position.y = -0.54;
    cuff.visible = false;
    pivot.add(cuff);

    // Sport tracksuit crisp white outer sleeve stripe
    const sportStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.03, 0.62, 0.085)),
      crispWhiteMat
    );
    sportStripe.position.set(xOffset < 0 ? -0.162 : 0.162, -0.32, 0);
    sportStripe.visible = false;
    pivot.add(sportStripe);

    // Ceremonial gold sleeve cuff braid
    const ceremonialCuff = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.325, 0.055, 0.365)),
      goldMetalMat
    );
    ceremonialCuff.position.y = -0.6;
    ceremonialCuff.visible = false;
    pivot.add(ceremonialCuff);

    const forearm = enableShadows(
      new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, isTeacher ? 0.28 : 0.42, 0.32)), skinMat)
    );
    forearm.position.y = isTeacher ? -0.71 : -0.64;
    pivot.add(forearm);

    bodyGroup.add(pivot);
    return { pivot, cuff, sportStripe, ceremonialCuff };
  };

  const leftArm = makeArm(-0.61);
  const rightArm = makeArm(0.61);
  const leftArmPivot = leftArm.pivot;
  const rightArmPivot = rightArm.pivot;

  // Small 3D Teacher Journal / Book carried in the right hand
  let teacherBookGroup: THREE.Group | null = null;
  if (isTeacher) {
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0.02, -0.84, 0.24);
    bookGroup.rotation.x = 0.25;
    bookGroup.rotation.z = -0.1;

    const coverMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.55, metalness: 0.08 }));
    const pagesMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85, metalness: 0.0 }));

    const cover = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.44, 0.36)), coverMat));
    bookGroup.add(cover);

    const pages = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.4, 0.32)), pagesMat);
    pages.position.set(0, 0, 0.025);
    bookGroup.add(pages);

    const spineStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.06, 0.37)), goldMetalMat);
    spineStripe.position.set(0, 0.14, 0);
    bookGroup.add(spineStripe);

    rightArmPivot.add(bookGroup);
    teacherBookGroup = bookGroup;
  }

  // --- HEAD (Center at y = 2.24) ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.9, 0);
  bodyGroup.add(headGroup);

  const neck = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 12)), skinMat));
  neck.position.y = 0.04;
  headGroup.add(neck);

  const headCube = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.66, 0.66)), skinMat));
  headCube.position.y = 0.39;
  headGroup.add(headCube);

  const hairTop = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.18, 0.7)), hairMat));
  hairTop.position.set(0, 0.72, -0.01);
  headGroup.add(hairTop);

  // Boy hair group (short neat hair)
  const boyHairGroup = new THREE.Group();
  {
    const boyBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.42, 0.18)), hairMat));
    boyBack.position.set(0, 0.5, -0.3);
    boyHairGroup.add(boyBack);

    const boyBangs = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.12, 0.1)), hairMat));
    boyBangs.position.set(0.06, 0.64, 0.33);
    boyHairGroup.add(boyBangs);
  }
  headGroup.add(boyHairGroup);

  // Girl hair group (shoulder-length back hair, side framing locks, twin ponytails & default ribbons)
  const girlHairGroup = new THREE.Group();
  const girlDefaultBowsGroup = new THREE.Group();
  {
    const girlBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.78, 0.18)), hairMat));
    girlBack.position.set(0, 0.34, -0.3);
    girlHairGroup.add(girlBack);

    const girlBangs = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 0.12, 0.1)), hairMat));
    girlBangs.position.set(0, 0.64, 0.33);
    girlHairGroup.add(girlBangs);

    const defaultBowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(options.ribbonColor ?? '#F43F5E'),
        roughness: 0.38,
        metalness: 0.08,
      })
    );

    [-1, 1].forEach((side) => {
      const sideLock = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.64, 0.28)), hairMat));
      sideLock.position.set(side * 0.36, 0.34, -0.06);
      girlHairGroup.add(sideLock);

      const ponytail = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.48, 0.16)), hairMat));
      ponytail.position.set(side * 0.44, 0.35, -0.18);
      ponytail.rotation.z = side * 0.16;
      girlHairGroup.add(ponytail);

      const smallBow = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.09, 0.13)), defaultBowMat));
      smallBow.position.set(side * 0.42, 0.58, -0.16);
      girlDefaultBowsGroup.add(smallBow);
    });
    girlHairGroup.add(girlDefaultBowsGroup);
  }
  headGroup.add(girlHairGroup);

  // Female Adult Teacher Hair Group (sleek shoulder-length hair + classic low chignon bun + gold hairpin + soft side-parted bangs)
  const femaleTeacherHairGroup = new THREE.Group();
  if (isTeacher) {
    const backCascade = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.66, 0.2)), hairMat));
    backCascade.position.set(0, 0.4, -0.29);
    femaleTeacherHairGroup.add(backCascade);

    const chignonBun = enableShadows(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 12, 10)), hairMat));
    chignonBun.scale.set(1.12, 0.92, 0.88);
    chignonBun.position.set(0, 0.34, -0.43);
    femaleTeacherHairGroup.add(chignonBun);

    const hairPinBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.04, 0.05)), goldMetalMat);
    hairPinBar.position.set(0, 0.41, -0.5);
    hairPinBar.rotation.z = 0.18;
    femaleTeacherHairGroup.add(hairPinBar);

    [-0.1, 0.1].forEach((px) => {
      const pearl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 8, 8)), crispWhiteMat);
      pearl.position.set(px, 0.41 + px * 0.18, -0.52);
      femaleTeacherHairGroup.add(pearl);
    });

    // Soft side-parted bangs framing the forehead
    const leftSweep = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.13, 0.11)), hairMat));
    leftSweep.position.set(-0.15, 0.65, 0.33);
    leftSweep.rotation.z = 0.16;
    femaleTeacherHairGroup.add(leftSweep);

    const rightSweep = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.11, 0.11)), hairMat));
    rightSweep.position.set(0.19, 0.655, 0.33);
    rightSweep.rotation.z = -0.14;
    femaleTeacherHairGroup.add(rightSweep);

    // Graceful side framing locks
    [-1, 1].forEach((side) => {
      const sideLock = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.56, 0.3)), hairMat));
      sideLock.position.set(side * 0.355, 0.38, -0.04);
      femaleTeacherHairGroup.add(sideLock);
    });
  }
  headGroup.add(femaleTeacherHairGroup);

  const makeEye = (xOffset: number) => {
    const white = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.14, 0.04)), eyeWhiteMat);
    white.position.set(xOffset, 0.44, 0.33);
    headGroup.add(white);

    const pupil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, 0.09, 0.05)), darkFeatureMat);
    pupil.position.set(xOffset, 0.43, 0.34);
    headGroup.add(pupil);
  };
  makeEye(-0.15);
  makeEye(0.15);

  const smile = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.055, 0.04)), smileMat);
  smile.position.set(0, 0.24, 0.33);
  headGroup.add(smile);

  const femaleTeacherHeadAccents = new THREE.Group();
  const glassesRimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.65 }));
  if (isTeacher) {
    // Subtle outer eyelash accents, rosy cheek warmth & small pearl-gold earrings for female teachers
    const cheekMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.6, metalness: 0.02 }));
    [-1, 1].forEach((side) => {
      const lash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.028, 0.042)), darkFeatureMat);
      lash.position.set(side * 0.215, 0.505, 0.335);
      lash.rotation.z = side * 0.22;
      femaleTeacherHeadAccents.add(lash);

      const blush = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.042, 0.025)), cheekMat);
      blush.position.set(side * 0.22, 0.305, 0.325);
      femaleTeacherHeadAccents.add(blush);

      const earStud = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 8, 8)), goldMetalMat);
      earStud.position.set(side * 0.355, 0.29, 0.05);
      femaleTeacherHeadAccents.add(earStud);

      const earPearl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), crispWhiteMat);
      earPearl.position.set(side * 0.355, 0.225, 0.05);
      femaleTeacherHeadAccents.add(earPearl);
    });
    headGroup.add(femaleTeacherHeadAccents);

    const clearLensMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.1,
        metalness: 0.1,
        transparent: true,
        opacity: 0.35,
      })
    );
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.44, 0.36);

    [-0.16, 0.16].forEach((gx) => {
      const lens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.14, 0.025)), clearLensMat);
      lens.position.set(gx, 0, 0);
      glassesGroup.add(lens);

      const topRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.23, 0.03, 0.035)), glassesRimMat);
      topRim.position.set(gx, 0.07, 0);
      glassesGroup.add(topRim);

      const botRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.23, 0.025, 0.035)), glassesRimMat);
      botRim.position.set(gx, -0.07, 0);
      glassesGroup.add(botRim);
    });

    const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.03, 0.035)), glassesRimMat);
    bridge.position.set(0, 0.02, 0);
    glassesGroup.add(bridge);

    headGroup.add(glassesGroup);
  }

  // =========================================================================
  // LAZY ON-DEMAND SHOP ITEMS (built ONLY when equipped — zero unused meshes!)
  // =========================================================================
  const builtItems = new Map<ShopItemId, THREE.Group>();
  let scholarTasselPivot: THREE.Group | null = null;
  let shimmerRefs: {
    goldGradMat: THREE.MeshStandardMaterial;
    goldGradTex: THREE.CanvasTexture;
    goldSparkleMat: THREE.MeshStandardMaterial;
    shimmerCenterGem: THREE.Mesh;
    shimmerStarL: THREE.Mesh;
    shimmerStarR: THREE.Mesh;
  } | null = null;

  // Lazy per-avatar outfit materials backed by shared module-level textures
  const lazyMatCache: Partial<Record<string, THREE.MeshStandardMaterial>> = {};
  const getLazyMat = (key: string, factory: () => THREE.MeshStandardMaterial): THREE.MeshStandardMaterial => {
    const existing = lazyMatCache[key];
    if (existing) return existing;
    const mat = trackMat(factory());
    lazyMatCache[key] = mat;
    return mat;
  };
  const getXonAtlasMat = () => getLazyMat("xonAtlasMat", () => new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("xonAtlas", createSharedXonAtlasTexture), roughness: 0.44, metalness: 0.04 }));
  const getAdrasMat = () => getLazyMat("adrasMat", () => new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("adras", createSharedAdrasTexture), roughness: 0.48, metalness: 0.04 }));
  const getBeqasamMat = () => getLazyMat("beqasamMat", () => new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("beqasam", createSharedBeqasamTexture), roughness: 0.46, metalness: 0.05 }));
  const getPlaidSkirtMat = () => getLazyMat("plaidSkirtMat", () => new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("plaidSkirt", createSharedPlaidSkirtTexture), roughness: 0.56, metalness: 0.03 }));
  const getBordoClothMat = () => getLazyMat("bordoClothMat", () => new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.5, metalness: 0.06 }));
  const getEmeraldKnitMat = () => getLazyMat("emeraldKnitMat", () => new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.78, metalness: 0.02 }));
  const getGreenAcademyMat = () => getLazyMat("greenAcademyMat", () => new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.5, metalness: 0.06 }));
  const getRoyalBlueMat = () => getLazyMat("royalBlueMat", () => new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.46, metalness: 0.08 }));
  const getSarafanSlateMat = () => getLazyMat("sarafanSlateMat", () => new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.58, metalness: 0.04 }));
  const getZardoziVelvetMat = () => getLazyMat("zardoziVelvetMat", () => new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.68, metalness: 0.05 }));
  const getLabSkyShirtMat = () => getLazyMat("labSkyShirtMat", () => new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.45, metalness: 0.02 }));
  const getLabBadgeMat = () => getLazyMat("labBadgeMat", () => new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.2 }));
  const getPocketRimMat = () => getLazyMat("pocketRimMat", () => new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55, metalness: 0.02 }));

  const addBackpackStraps = (group: THREE.Group, strapMat: THREE.Material) => {
    [-0.26, 0.26].forEach((sx) => {
      const strapTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.105, 0.06, 0.54)), strapMat);
      strapTop.position.set(sx, 0.46, 0.36);
      group.add(strapTop);

      const strapFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.105, 0.72, 0.05)), strapMat);
      strapFront.position.set(sx, 0.1, 0.62);
      group.add(strapFront);
    });
  };

  const buildShopItemGroup = (itemId: ShopItemId): THREE.Group => {
    switch (itemId) {
      case "white_shirt_tie": {
          const whiteShirtTie = new THREE.Group();
          {
            [-0.14, 0.14].forEach((cx) => {
              const wing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.11, 0.06)), crispWhiteMat));
              wing.position.set(cx, 1.81, 0.25);
              wing.rotation.z = cx < 0 ? -0.22 : 0.22;
              whiteShirtTie.add(wing);
            });
        
            const tieKnot = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.11, 0.06)), navyClothMat));
            tieKnot.position.set(0, 1.75, 0.26);
            whiteShirtTie.add(tieKnot);
        
            const tieBlade = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.48, 0.045)), navyClothMat));
            tieBlade.position.set(0, 1.47, 0.258);
            whiteShirtTie.add(tieBlade);
        
            const tieStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.115, 0.055, 0.05)), crimsonClothMat);
            tieStripe.position.set(0, 1.54, 0.26);
            whiteShirtTie.add(tieStripe);
        
            const tieTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.12, 4)), navyClothMat);
            tieTip.rotation.z = Math.PI;
            tieTip.rotation.y = Math.PI / 4;
            tieTip.scale.set(1, 1, 0.45);
            tieTip.position.set(0, 1.18, 0.258);
            whiteShirtTie.add(tieTip);
        
            const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.18, 0.03)), silverMetalMat);
            pocket.position.set(0.24, 1.56, 0.245);
            whiteShirtTie.add(pocket);
          }
          bodyGroup.add(whiteShirtTie);
        return whiteShirtTie;
      }
      case "school_vest": {
          const schoolVest = new THREE.Group();
          {
            const vestLower = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.5, 0.515)), navyClothMat));
            vestLower.position.set(0, 1.24, 0);
            schoolVest.add(vestLower);
        
            [-0.28, 0.28].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.37, 0.515)), navyClothMat));
              panel.position.set(vx, 1.675, 0);
              schoolVest.add(panel);
            });
        
            const vestBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.42, 0.24)), navyClothMat));
            vestBack.position.set(0, 1.66, -0.14);
            schoolVest.add(vestBack);
        
            const hemTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.06, 0.525)), crispWhiteMat);
            hemTrim.position.set(0, 1.03, 0);
            schoolVest.add(hemTrim);
        
            const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.1, 0.055)), crimsonClothMat);
            tieKnot.position.set(0, 1.75, 0.255);
            schoolVest.add(tieKnot);
        
            const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.34, 0.045)), crimsonClothMat);
            tieBlade.position.set(0, 1.56, 0.253);
            schoolVest.add(tieBlade);
        
            const crest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12)), goldMetalMat);
            crest.rotation.x = Math.PI / 2;
            crest.position.set(0.26, 1.62, 0.265);
            schoolVest.add(crest);
          }
          bodyGroup.add(schoolVest);
        return schoolVest;
      }
      case "formal_blazer": {
          const formalBlazer = new THREE.Group();
          {
            const blazerShell = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.88, 0.525)), blazerDarkMat));
            blazerShell.position.set(0, 1.4, -0.005);
            formalBlazer.add(blazerShell);
        
            const shirtFront = new THREE.Mesh(createRectFrustumGeo(0.28, 0.042, 0.02, 0.042, 0.44), crispWhiteMat);
            shirtFront.position.set(0, 1.64, 0.254);
            formalBlazer.add(shirtFront);
        
            const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.1, 0.055)), crimsonClothMat);
            tieKnot.position.set(0, 1.76, 0.265);
            formalBlazer.add(tieKnot);
        
            const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.34, 0.045)), crimsonClothMat);
            tieBlade.position.set(0, 1.56, 0.262);
            formalBlazer.add(tieBlade);
        
            [-0.17, 0.17].forEach((lx) => {
              const lapel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.135, 0.44, 0.05)), navyClothMat));
              lapel.position.set(lx, 1.63, 0.258);
              lapel.rotation.z = lx < 0 ? 0.2 : -0.2;
              formalBlazer.add(lapel);
            });
        
            [
              [-0.11, 1.28],
              [0.11, 1.28],
              [-0.11, 1.12],
              [0.11, 1.12],
            ].forEach(([bx, by]) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.035, 12)), goldMetalMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(bx, by, 0.265);
              formalBlazer.add(btn);
            });
        
            const pocketSq = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.07, 0.03)), crispWhiteMat);
            pocketSq.position.set(0.28, 1.63, 0.265);
            formalBlazer.add(pocketSq);
          }
          bodyGroup.add(formalBlazer);
        return formalBlazer;
      }
      case "girl_blouse_skirt": {
          const girlBlouseSkirt = new THREE.Group();
          {
            // Rounded Peter-Pan white blouse collar + neat navy neck bow ribbon
            [-0.15, 0.15].forEach((cx) => {
              const lapel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.11, 0.06)), crispWhiteMat));
              lapel.position.set(cx, 1.81, 0.25);
              lapel.rotation.z = cx < 0 ? -0.18 : 0.18;
              girlBlouseSkirt.add(lapel);
            });
        
            // Neat small school bow at collar (no boy necktie!)
            const neckBowL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.08, 0.05)), navyClothMat);
            neckBowL.position.set(-0.07, 1.73, 0.255);
            neckBowL.rotation.z = 0.25;
            girlBlouseSkirt.add(neckBowL);
        
            const neckBowR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.08, 0.05)), navyClothMat);
            neckBowR.position.set(0.07, 1.73, 0.255);
            neckBowR.rotation.z = -0.25;
            girlBlouseSkirt.add(neckBowR);
        
            const neckKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.06)), navyClothMat);
            neckKnot.position.set(0, 1.73, 0.26);
            girlBlouseSkirt.add(neckKnot);
        
            // Subtle pearl blouse buttons
            [1.56, 1.38, 1.2].forEach((by) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.025, 10)), silverMetalMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(0, by, 0.25);
              girlBlouseSkirt.add(btn);
            });
          }
          bodyGroup.add(girlBlouseSkirt);
        return girlBlouseSkirt;
      }
      case "girl_vest_skirt": {
          const girlVestSkirt = new THREE.Group();
          {
            const vestLower = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.5, 0.515)), navyClothMat));
            vestLower.position.set(0, 1.24, 0);
            girlVestSkirt.add(vestLower);
        
            [-0.28, 0.28].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.37, 0.515)), navyClothMat));
              panel.position.set(vx, 1.675, 0);
              girlVestSkirt.add(panel);
            });
        
            const vestBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.42, 0.24)), navyClothMat));
            vestBack.position.set(0, 1.66, -0.14);
            girlVestSkirt.add(vestBack);
        
            const hemTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.06, 0.525)), crispWhiteMat);
            hemTrim.position.set(0, 1.03, 0);
            girlVestSkirt.add(hemTrim);
        
            // White Peter-Pan collar flaps resting neatly over vest shoulders
            [-0.16, 0.16].forEach((cx) => {
              const colWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.1, 0.06)), crispWhiteMat);
              colWing.position.set(cx, 1.81, 0.26);
              colWing.rotation.z = cx < 0 ? -0.18 : 0.18;
              girlVestSkirt.add(colWing);
            });
        
            // Gold honor emblem on vest chest
            const crest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12)), goldMetalMat);
            crest.rotation.x = Math.PI / 2;
            crest.position.set(0.26, 1.62, 0.265);
            girlVestSkirt.add(crest);
          }
          bodyGroup.add(girlVestSkirt);
        return girlVestSkirt;
      }
      case "girl_apron_uniform": {
          const girlApronUniform = new THREE.Group();
          {
            const laceWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.02 }));
        
            // White pinafore bib on front chest
            const apronBib = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.56, 0.05)), laceWhiteMat));
            apronBib.position.set(0, 1.38, 0.245);
            girlApronUniform.add(apronBib);
        
            // Festive ruffled shoulder straps (front + top + back)
            [-0.25, 0.25].forEach((sx) => {
              const strapFront = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.52, 0.06)), laceWhiteMat));
              strapFront.position.set(sx, 1.62, 0.248);
              girlApronUniform.add(strapFront);
        
              const strapTop = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.06, 0.54)), laceWhiteMat));
              strapTop.position.set(sx, 1.88, 0);
              girlApronUniform.add(strapTop);
        
              const strapBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.86, 0.055)), laceWhiteMat));
              strapBack.position.set(sx, 1.44, -0.25);
              girlApronUniform.add(strapBack);
            });
        
            // Crisp white apron waist sash + bow in back
            const apronWaist = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.93, 0.11, 0.54)), laceWhiteMat));
            apronWaist.position.set(0, 0.96, 0);
            girlApronUniform.add(apronWaist);
        
            // White apron front skirt panel aligned cleanly along the pleated skirt slope (zero clipping!)
            const apronSkirt = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.38, 0.036)), laceWhiteMat));
            apronSkirt.position.set(0, 0.745, 0.335);
            apronSkirt.rotation.x = -0.28;
            girlApronUniform.add(apronSkirt);
        
            // Delicate lace hem border at bottom of apron front panel
            const apronHem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.67, 0.045, 0.042)), crispWhiteMat);
            apronHem.position.set(0, 0.57, 0.386);
            apronHem.rotation.x = -0.28;
            girlApronUniform.add(apronHem);
        
            // Cute white bow tied at the back of the waist
            const backBow = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.16, 0.08)), laceWhiteMat));
            backBow.position.set(0, 0.96, -0.295);
            girlApronUniform.add(backBow);
          }
          bodyGroup.add(girlApronUniform);
        return girlApronUniform;
      }
      case "sport_uniform": {
          const sportUniform = new THREE.Group();
          {
            const sportCobaltMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.52, metalness: 0.06 }));
            const sportNavyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62, metalness: 0.04 }));
        
            const jacketUpper = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.56, 0.515)), sportCobaltMat));
            jacketUpper.position.set(0, 1.58, 0);
            sportUniform.add(jacketUpper);
        
            const jacketLowerBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.905, 0.34, 0.518)), sportNavyMat));
            jacketLowerBand.position.set(0, 1.15, 0);
            sportUniform.add(jacketLowerBand);
        
            // Crisp white athletic chest stripe wrap
            const chestStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.916, 0.065, 0.528)), crispWhiteMat);
            chestStripe.position.set(0, 1.35, 0);
            sportUniform.add(chestStripe);
        
            // Stand-up athletic collar + white rim
            const standCollar = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.12, 0.53)), sportNavyMat));
            standCollar.position.set(0, 1.855, 0.005);
            sportUniform.add(standCollar);
        
            const collarRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.53, 0.032, 0.54)), crispWhiteMat);
            collarRim.position.set(0, 1.905, 0.005);
            sportUniform.add(collarRim);
        
            // Front white zipper placket & silver zipper pull
            const zipLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.84, 0.03)), crispWhiteMat);
            zipLine.position.set(0, 1.4, 0.262);
            sportUniform.add(zipLine);
        
            const zipPull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, 0.06, 0.04)), silverMetalMat);
            zipPull.position.set(0, 1.79, 0.27);
            sportUniform.add(zipPull);
        
            // Sporty shield crest on chest
            const sportShield = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 6)), goldMetalMat);
            sportShield.rotation.x = Math.PI / 2;
            sportShield.position.set(0.24, 1.62, 0.266);
            sportUniform.add(sportShield);
        
            // Coach lanyard & silver whistle (only visible when isCoach)
            if (isCoach) {
              const lanyardMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
              const lanyardL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.36, 0.025)), lanyardMat);
              lanyardL.position.set(-0.07, 1.72, 0.268);
              lanyardL.rotation.z = 0.22;
              sportUniform.add(lanyardL);
        
              const lanyardR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.36, 0.025)), lanyardMat);
              lanyardR.position.set(0.07, 1.72, 0.268);
              lanyardR.rotation.z = -0.22;
              sportUniform.add(lanyardR);
        
              const whistleBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 12)), silverMetalMat);
              whistleBody.rotation.z = Math.PI / 2;
              whistleBody.position.set(0, 1.54, 0.285);
              sportUniform.add(whistleBody);
        
              const whistleTip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.04, 0.045)), silverMetalMat);
              whistleTip.position.set(0.05, 1.55, 0.285);
              sportUniform.add(whistleTip);
            }
          }
          bodyGroup.add(sportUniform);
        return sportUniform;
      }
      case "ceremonial_uniform": {
          const ceremonialUniform = new THREE.Group();
          {
            const uzSkyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.38, metalness: 0.1 }));
            const uzGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.38, metalness: 0.1 }));
        
            const paradeShell = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.88, 0.525)), crispWhiteMat));
            paradeShell.position.set(0, 1.4, -0.005);
            ceremonialUniform.add(paradeShell);
        
            // Navy parade stand collar with gold piping
            const paradeCollar = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.115, 0.525)), navyClothMat));
            paradeCollar.position.set(0, 1.855, 0.005);
            ceremonialUniform.add(paradeCollar);
        
            const collarGoldPiping = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.515, 0.03, 0.535)), goldMetalMat);
            collarGoldPiping.position.set(0, 1.895, 0.005);
            ceremonialUniform.add(collarGoldPiping);
        
            // Gold shoulder epaulettes with crimson center stripe
            [-0.31, 0.31].forEach((ex) => {
              const epaulette = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.25, 0.055, 0.52)), goldMetalMat));
              epaulette.position.set(ex, 1.865, 0);
              ceremonialUniform.add(epaulette);
        
              const epInner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.062, 0.53)), crimsonClothMat);
              epInner.position.set(ex, 1.865, 0);
              ceremonialUniform.add(epInner);
            });
        
            // Diagonal Uzbekistan tricolor honor sash across chest (sky blue -> white/crimson -> emerald)
            const sashGroup = new THREE.Group();
            sashGroup.position.set(0, 1.4, 0.268);
            sashGroup.rotation.z = -0.62;
        
            const sashSky = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.92, 0.028)), uzSkyMat);
            sashSky.position.x = -0.054;
            sashGroup.add(sashSky);
        
            const sashWhite = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.92, 0.028)), crispWhiteMat);
            sashWhite.position.x = 0;
            sashGroup.add(sashWhite);
        
            const sashRedLineL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.92, 0.032)), crimsonClothMat);
            sashRedLineL.position.x = -0.026;
            sashGroup.add(sashRedLineL);
        
            const sashRedLineR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.92, 0.032)), crimsonClothMat);
            sashRedLineR.position.x = 0.026;
            sashGroup.add(sashRedLineR);
        
            const sashGreen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.92, 0.028)), uzGreenMat);
            sashGreen.position.x = 0.054;
            sashGroup.add(sashGreen);
        
            ceremonialUniform.add(sashGroup);
        
            // Gold rosette clasp at lower left hip of sash
            const sashRosette = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.032, 12)), goldMetalMat);
            sashRosette.rotation.x = Math.PI / 2;
            sashRosette.position.set(-0.27, 1.07, 0.275);
            ceremonialUniform.add(sashRosette);
        
            // Golden ceremonial parade buttons & bottom hem piping
            [1.64, 1.46, 1.28, 1.12].forEach((by) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.032, 12)), goldMetalMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(0.14, by, 0.264);
              ceremonialUniform.add(btn);
            });
        
            const bottomGoldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.93, 0.045, 0.535)), goldMetalMat);
            bottomGoldTrim.position.set(0, 0.985, -0.005);
            ceremonialUniform.add(bottomGoldTrim);
          }
          bodyGroup.add(ceremonialUniform);
        return ceremonialUniform;
      }
      case "girl_xon_atlas": {
          const girlXonAtlas = new THREE.Group();
          {
            const dressBodice = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.92, 0.515)), getXonAtlasMat()));
            dressBodice.position.set(0, 1.4, 0);
            girlXonAtlas.add(dressBodice);
        
            [-0.15, 0.15].forEach((cx) => {
              const colWing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.11, 0.06)), crispWhiteMat));
              colWing.position.set(cx, 1.81, 0.26);
              colWing.rotation.z = cx < 0 ? -0.18 : 0.18;
              girlXonAtlas.add(colWing);
            });
        
            const goldSash = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.93, 0.09, 0.535)), goldMetalMat));
            goldSash.position.set(0, 0.96, 0);
            girlXonAtlas.add(goldSash);
        
            const midiDressSkirt = enableShadows(
              new THREE.Mesh(createRectFrustumGeo(0.91, 0.52, 1.15, 0.76, 0.54), getXonAtlasMat())
            );
            midiDressSkirt.position.set(0, 0.675, 0);
            girlXonAtlas.add(midiDressSkirt);
        
            const hemTrim = new THREE.Mesh(createRectFrustumGeo(1.13, 0.74, 1.16, 0.77, 0.045), goldMetalMat);
            hemTrim.position.set(0, 0.42, 0);
            girlXonAtlas.add(hemTrim);
          }
          bodyGroup.add(girlXonAtlas);
        return girlXonAtlas;
      }
      case "girl_adras_vest": {
          const girlAdrasVest = new THREE.Group();
          {
            [-0.27, 0.27].forEach((vx) => {
              const frontPanel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.88, 0.515)), getAdrasMat()));
              frontPanel.position.set(vx, 1.39, 0);
              girlAdrasVest.add(frontPanel);
        
              const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.88, 0.04)), goldMetalMat);
              trim.position.set(vx < 0 ? -0.105 : 0.105, 1.39, 0.258);
              girlAdrasVest.add(trim);
            });
        
            const vestBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.88, 0.24)), getAdrasMat()));
            vestBack.position.set(0, 1.39, -0.14);
            girlAdrasVest.add(vestBack);
        
            [-0.15, 0.15].forEach((cx) => {
              const colWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.1, 0.06)), crispWhiteMat);
              colWing.position.set(cx, 1.81, 0.26);
              colWing.rotation.z = cx < 0 ? -0.18 : 0.18;
              girlAdrasVest.add(colWing);
            });
          }
          bodyGroup.add(girlAdrasVest);
        return girlAdrasVest;
      }
      case "girl_zardozi_kamzul": {
          const girlZardoziKamzul = new THREE.Group();
          {
            const innerBlouseStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.9, 0.04)), crispWhiteMat);
            innerBlouseStrip.position.set(0, 1.41, 0.246);
            girlZardoziKamzul.add(innerBlouseStrip);
        
            [-0.27, 0.27].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.9, 0.52)), getZardoziVelvetMat()));
              panel.position.set(vx, 1.4, 0);
              girlZardoziKamzul.add(panel);
        
              const goldVertical = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.88, 0.045)), goldMetalMat);
              goldVertical.position.set(vx < 0 ? -0.1 : 0.1, 1.4, 0.262);
              girlZardoziKamzul.add(goldVertical);
        
              const goldMotif = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.055, 0)), goldMetalMat);
              goldMotif.scale.set(1, 1.2, 0.35);
              goldMotif.position.set(vx, 1.56, 0.265);
              girlZardoziKamzul.add(goldMotif);
            });
        
            const kamzulBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.9, 0.25)), getZardoziVelvetMat()));
            kamzulBack.position.set(0, 1.4, -0.14);
            girlZardoziKamzul.add(kamzulBack);
        
            const goldCollarBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.09, 0.34)), goldMetalMat);
            goldCollarBack.position.set(0, 1.855, -0.09);
            girlZardoziKamzul.add(goldCollarBack);
        
            [-0.19, 0.19].forEach((cx) => {
              const goldCollarSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.09, 0.24)), goldMetalMat);
              goldCollarSide.position.set(cx, 1.855, 0.15);
              girlZardoziKamzul.add(goldCollarSide);
            });
        
            const goldHem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.055, 0.535)), goldMetalMat);
            goldHem.position.set(0, 0.98, 0);
            girlZardoziKamzul.add(goldHem);
          }
          bodyGroup.add(girlZardoziKamzul);
        return girlZardoziKamzul;
      }
      case "girl_classic_cardigan": {
          const girlClassicCardigan = new THREE.Group();
          {
            const lowerKnit = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.48, 0.515)), getEmeraldKnitMat()));
            lowerKnit.position.set(0, 1.23, 0);
            girlClassicCardigan.add(lowerKnit);
        
            [-0.28, 0.28].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.39, 0.515)), getEmeraldKnitMat()));
              panel.position.set(vx, 1.665, 0);
              girlClassicCardigan.add(panel);
            });
        
            const knitBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.42, 0.24)), getEmeraldKnitMat()));
            knitBack.position.set(0, 1.65, -0.14);
            girlClassicCardigan.add(knitBack);
        
            const vBlouse = new THREE.Mesh(createRectFrustumGeo(0.26, 0.04, 0.02, 0.04, 0.38), crispWhiteMat);
            vBlouse.position.set(0, 1.67, 0.25);
            girlClassicCardigan.add(vBlouse);
        
            const ribHem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.06, 0.525)), crispWhiteMat);
            ribHem.position.set(0, 1.01, 0);
            girlClassicCardigan.add(ribHem);
        
            // Emerald neck bow (bantik)
            const bowL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.075, 0.05)), getEmeraldKnitMat());
            bowL.position.set(-0.065, 1.74, 0.258);
            bowL.rotation.z = 0.22;
            girlClassicCardigan.add(bowL);
        
            const bowR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.075, 0.05)), getEmeraldKnitMat());
            bowR.position.set(0.065, 1.74, 0.258);
            bowR.rotation.z = -0.22;
            girlClassicCardigan.add(bowR);
        
            [1.34, 1.18].forEach((by) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.028, 10)), goldMetalMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(0, by, 0.262);
              girlClassicCardigan.add(btn);
            });
          }
          bodyGroup.add(girlClassicCardigan);
        return girlClassicCardigan;
      }
      case "girl_navruz_royal": {
          const girlNavruzRoyal = new THREE.Group();
          {
            [-0.26, 0.26].forEach((vx) => {
              const bolero = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.37, 0.62, 0.515)), getRoyalBlueMat()));
              bolero.position.set(vx, 1.56, 0);
              girlNavruzRoyal.add(bolero);
        
              const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.62, 0.04)), goldMetalMat);
              trim.position.set(vx < 0 ? -0.095 : 0.095, 1.56, 0.258);
              girlNavruzRoyal.add(trim);
            });
        
            const boleroBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.62, 0.24)), getRoyalBlueMat()));
            boleroBack.position.set(0, 1.56, -0.14);
            girlNavruzRoyal.add(boleroBack);
        
            const adrasBelt = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.93, 0.12, 0.54)), getAdrasMat()));
            adrasBelt.position.set(0, 0.97, 0);
            girlNavruzRoyal.add(adrasBelt);
        
            const beltClasp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 12)), goldMetalMat);
            beltClasp.rotation.x = Math.PI / 2;
            beltClasp.position.set(0, 0.97, 0.275);
            girlNavruzRoyal.add(beltClasp);
        
            const midiSkirt = enableShadows(
              new THREE.Mesh(createRectFrustumGeo(0.9, 0.51, 1.14, 0.75, 0.54), crispWhiteMat)
            );
            midiSkirt.position.set(0, 0.67, 0);
            girlNavruzRoyal.add(midiSkirt);
        
            const adrasHem = new THREE.Mesh(createRectFrustumGeo(1.09, 0.71, 1.15, 0.76, 0.11), getAdrasMat());
            adrasHem.position.set(0, 0.45, 0);
            girlNavruzRoyal.add(adrasHem);
          }
          bodyGroup.add(girlNavruzRoyal);
        return girlNavruzRoyal;
      }
      case "girl_bordo_academy": {
          const girlBordoAcademy = new THREE.Group();
          {
            const jacket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.86, 0.52)), getBordoClothMat()));
            jacket.position.set(0, 1.4, -0.005);
            girlBordoAcademy.add(jacket);
        
            const blouseV = new THREE.Mesh(createRectFrustumGeo(0.26, 0.042, 0.02, 0.042, 0.42), crispWhiteMat);
            blouseV.position.set(0, 1.65, 0.252);
            girlBordoAcademy.add(blouseV);
        
            [-0.16, 0.16].forEach((lx) => {
              const lapel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.42, 0.05)), getBordoClothMat()));
              lapel.position.set(lx, 1.64, 0.258);
              lapel.rotation.z = lx < 0 ? 0.2 : -0.2;
              girlBordoAcademy.add(lapel);
            });
        
            const crest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 12)), goldMetalMat);
            crest.rotation.x = Math.PI / 2;
            crest.position.set(0.27, 1.62, 0.264);
            girlBordoAcademy.add(crest);
        
            [1.3, 1.14].forEach((by) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12)), goldMetalMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(0.1, by, 0.264);
              girlBordoAcademy.add(btn);
            });
        
            const plaidSkirt = enableShadows(
              new THREE.Mesh(createRectFrustumGeo(0.91, 0.52, 1.14, 0.75, 0.44), getPlaidSkirtMat())
            );
            plaidSkirt.position.set(0, 0.73, 0);
            girlBordoAcademy.add(plaidSkirt);
          }
          bodyGroup.add(girlBordoAcademy);
        return girlBordoAcademy;
      }
      case "girl_spring_sarafan": {
          const girlSpringSarafan = new THREE.Group();
          {
            const bib = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.52, 0.515)), getSarafanSlateMat()));
            bib.position.set(0, 1.24, 0);
            girlSpringSarafan.add(bib);
        
            [-0.25, 0.25].forEach((sx) => {
              const strapF = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.4, 0.06)), getSarafanSlateMat()));
              strapF.position.set(sx, 1.68, 0.245);
              girlSpringSarafan.add(strapF);
        
              const strapTop = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.06, 0.53)), getSarafanSlateMat()));
              strapTop.position.set(sx, 1.88, 0);
              girlSpringSarafan.add(strapTop);
        
              const strapB = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.4, 0.055)), getSarafanSlateMat()));
              strapB.position.set(sx, 1.68, -0.245);
              girlSpringSarafan.add(strapB);
        
              const waistBtn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10)), silverMetalMat);
              waistBtn.rotation.x = Math.PI / 2;
              waistBtn.position.set(sx, 1.46, 0.268);
              girlSpringSarafan.add(waistBtn);
            });
        
            const waistBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.09, 0.53)), getSarafanSlateMat()));
            waistBand.position.set(0, 0.96, 0);
            girlSpringSarafan.add(waistBand);
          }
          bodyGroup.add(girlSpringSarafan);
        return girlSpringSarafan;
      }
      case "girl_lab_coat": {
          const girlLabCoat = new THREE.Group();
          {
            [-0.27, 0.27].forEach((vx) => {
              const coatFront = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.88, 0.52)), crispWhiteMat));
              coatFront.position.set(vx, 1.39, 0);
              girlLabCoat.add(coatFront);
        
              const pocketTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.025)), getPocketRimMat());
              pocketTrim.position.set(vx, 1.12, 0.26);
              girlLabCoat.add(pocketTrim);
        
              const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.21, 0.19, 0.034)), crispWhiteMat);
              pocket.position.set(vx, 1.12, 0.264);
              girlLabCoat.add(pocket);
            });
        
            const centerSeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.52, 0.025)), getPocketRimMat());
            centerSeam.position.set(0, 1.21, 0.252);
            girlLabCoat.add(centerSeam);
        
            const coatBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.88, 0.24)), crispWhiteMat));
            coatBack.position.set(0, 1.39, -0.14);
            girlLabCoat.add(coatBack);
        
            const skyFront = new THREE.Mesh(createRectFrustumGeo(0.26, 0.042, 0.02, 0.042, 0.42), getLabSkyShirtMat());
            skyFront.position.set(0, 1.65, 0.252);
            girlLabCoat.add(skyFront);
        
            const scienceBadge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.09, 0.035)), getLabBadgeMat());
            scienceBadge.position.set(0.27, 1.62, 0.268);
            girlLabCoat.add(scienceBadge);
        
            const penRed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.12, 0.025)), crimsonClothMat);
            penRed.position.set(0.23, 1.56, 0.27);
            girlLabCoat.add(penRed);
        
            const penBlue = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.12, 0.025)), getRoyalBlueMat());
            penBlue.position.set(0.265, 1.56, 0.27);
            girlLabCoat.add(penBlue);
        
            // Lower coat panels wrapping sides & back down to knee level over navy skirt
            [-0.44, 0.44].forEach((sx) => {
              const lowerSide = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.38, 0.54)), crispWhiteMat));
              lowerSide.position.set(sx, 0.77, -0.02);
              girlLabCoat.add(lowerSide);
            });
            const lowerBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.38, 0.08)), crispWhiteMat));
            lowerBack.position.set(0, 0.77, -0.32);
            girlLabCoat.add(lowerBack);
          }
          bodyGroup.add(girlLabCoat);
        return girlLabCoat;
      }
      case "boy_beqasam_yaktak": {
          const boyBeqasamYaktak = new THREE.Group();
          {
            [-0.27, 0.27].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.92, 0.52)), getBeqasamMat()));
              panel.position.set(vx, 1.4, 0);
              boyBeqasamYaktak.add(panel);
        
              const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.92, 0.04)), darkFeatureMat);
              trim.position.set(vx < 0 ? -0.105 : 0.105, 1.4, 0.262);
              boyBeqasamYaktak.add(trim);
            });
        
            const back = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.92, 0.24)), getBeqasamMat()));
            back.position.set(0, 1.4, -0.14);
            boyBeqasamYaktak.add(back);
        
            const collarBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.1, 0.34)), getBeqasamMat()));
            collarBack.position.set(0, 1.86, -0.09);
            boyBeqasamYaktak.add(collarBack);
        
            [-0.18, 0.18].forEach((cx) => {
              const collarSide = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.1, 0.24)), getBeqasamMat()));
              collarSide.position.set(cx, 1.86, 0.15);
              boyBeqasamYaktak.add(collarSide);
            });
        
            const collarWhiteV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.1, 0.045)), crispWhiteMat);
            collarWhiteV.position.set(0, 1.86, 0.246);
            boyBeqasamYaktak.add(collarWhiteV);
        
            const belbog = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.93, 0.11, 0.545)), goldDeepMat));
            belbog.position.set(0, 0.98, 0);
            boyBeqasamYaktak.add(belbog);
          }
          bodyGroup.add(boyBeqasamYaktak);
        return boyBeqasamYaktak;
      }
      case "boy_adras_vest": {
          const boyAdrasVest = new THREE.Group();
          {
            const vestLower = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.5, 0.515)), navyClothMat));
            vestLower.position.set(0, 1.24, 0);
            boyAdrasVest.add(vestLower);
        
            [-0.28, 0.28].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.37, 0.515)), navyClothMat));
              panel.position.set(vx, 1.675, 0);
              boyAdrasVest.add(panel);
        
              const adrasTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.42, 0.04)), getAdrasMat());
              adrasTrim.position.set(vx < 0 ? -0.14 : 0.14, 1.65, 0.26);
              adrasTrim.rotation.z = vx < 0 ? 0.14 : -0.14;
              boyAdrasVest.add(adrasTrim);
            });
        
            const vestBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.42, 0.24)), navyClothMat));
            vestBack.position.set(0, 1.66, -0.14);
            boyAdrasVest.add(vestBack);
        
            const adrasBeltTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.075, 0.525)), getAdrasMat());
            adrasBeltTrim.position.set(0, 1.03, 0);
            boyAdrasVest.add(adrasBeltTrim);
        
            const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.1, 0.055)), getRoyalBlueMat());
            tieKnot.position.set(0, 1.75, 0.255);
            boyAdrasVest.add(tieKnot);
        
            const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.34, 0.045)), getRoyalBlueMat());
            tieBlade.position.set(0, 1.56, 0.253);
            boyAdrasVest.add(tieBlade);
          }
          bodyGroup.add(boyAdrasVest);
        return boyAdrasVest;
      }
      case "boy_zardozi_kamzul": {
          const boyZardoziKamzul = new THREE.Group();
          {
            [-0.27, 0.27].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.9, 0.52)), getZardoziVelvetMat()));
              panel.position.set(vx, 1.4, 0);
              boyZardoziKamzul.add(panel);
        
              const goldVertical = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.88, 0.045)), goldMetalMat);
              goldVertical.position.set(vx < 0 ? -0.1 : 0.1, 1.4, 0.262);
              boyZardoziKamzul.add(goldVertical);
            });
        
            const back = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.9, 0.25)), getZardoziVelvetMat()));
            back.position.set(0, 1.4, -0.14);
            boyZardoziKamzul.add(back);
        
            const goldCollarBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.095, 0.34)), goldMetalMat);
            goldCollarBack.position.set(0, 1.855, -0.09);
            boyZardoziKamzul.add(goldCollarBack);
        
            [-0.19, 0.19].forEach((cx) => {
              const goldCollarSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.095, 0.24)), goldMetalMat);
              goldCollarSide.position.set(cx, 1.855, 0.15);
              boyZardoziKamzul.add(goldCollarSide);
            });
        
            const collarWhitePlacket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.1, 0.05)), crispWhiteMat);
            collarWhitePlacket.position.set(0, 1.855, 0.246);
            boyZardoziKamzul.add(collarWhitePlacket);
        
            const goldCrest = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.055, 0)), goldMetalMat);
            goldCrest.scale.set(1, 1.2, 0.35);
            goldCrest.position.set(0.27, 1.6, 0.266);
            boyZardoziKamzul.add(goldCrest);
        
            const goldHem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.05, 0.535)), goldMetalMat);
            goldHem.position.set(0, 0.98, 0);
            boyZardoziKamzul.add(goldHem);
          }
          bodyGroup.add(boyZardoziKamzul);
        return boyZardoziKamzul;
      }
      case "boy_classic_cardigan": {
          const boyClassicCardigan = new THREE.Group();
          {
            const lowerKnit = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.48, 0.515)), getEmeraldKnitMat()));
            lowerKnit.position.set(0, 1.23, 0);
            boyClassicCardigan.add(lowerKnit);
        
            [-0.28, 0.28].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.39, 0.515)), getEmeraldKnitMat()));
              panel.position.set(vx, 1.665, 0);
              boyClassicCardigan.add(panel);
            });
        
            const knitBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.42, 0.24)), getEmeraldKnitMat()));
            knitBack.position.set(0, 1.65, -0.14);
            boyClassicCardigan.add(knitBack);
        
            const vShirtFront = new THREE.Mesh(createRectFrustumGeo(0.26, 0.04, 0.02, 0.04, 0.4), crispWhiteMat);
            vShirtFront.position.set(0, 1.66, 0.252);
            boyClassicCardigan.add(vShirtFront);
        
            const ribHem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.06, 0.525)), crispWhiteMat);
            ribHem.position.set(0, 1.01, 0);
            boyClassicCardigan.add(ribHem);
        
            const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.1, 0.055)), darkFeatureMat);
            tieKnot.position.set(0, 1.75, 0.258);
            boyClassicCardigan.add(tieKnot);
        
            const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.32, 0.045)), darkFeatureMat);
            tieBlade.position.set(0, 1.57, 0.256);
            boyClassicCardigan.add(tieBlade);
        
            [1.34, 1.18].forEach((by) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.028, 10)), darkFeatureMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(0, by, 0.262);
              boyClassicCardigan.add(btn);
            });
          }
          bodyGroup.add(boyClassicCardigan);
        return boyClassicCardigan;
      }
      case "boy_bordo_academy": {
          const boyBordoAcademy = new THREE.Group();
          {
            const shell = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.88, 0.525)), getBordoClothMat()));
            shell.position.set(0, 1.4, -0.005);
            boyBordoAcademy.add(shell);
        
            const shirtFront = new THREE.Mesh(createRectFrustumGeo(0.28, 0.042, 0.02, 0.042, 0.44), crispWhiteMat);
            shirtFront.position.set(0, 1.64, 0.254);
            boyBordoAcademy.add(shirtFront);
        
            const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.1, 0.055)), darkFeatureMat);
            tieKnot.position.set(0, 1.76, 0.265);
            boyBordoAcademy.add(tieKnot);
        
            const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.34, 0.045)), darkFeatureMat);
            tieBlade.position.set(0, 1.56, 0.262);
            boyBordoAcademy.add(tieBlade);
        
            [-0.17, 0.17].forEach((lx) => {
              const lapel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.135, 0.44, 0.05)), darkFeatureMat));
              lapel.position.set(lx, 1.63, 0.258);
              lapel.rotation.z = lx < 0 ? 0.2 : -0.2;
              boyBordoAcademy.add(lapel);
            });
        
            const crest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 12)), goldMetalMat);
            crest.rotation.x = Math.PI / 2;
            crest.position.set(0.28, 1.63, 0.266);
            boyBordoAcademy.add(crest);
        
            [1.28, 1.12].forEach((by) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.032, 12)), goldMetalMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(0.11, by, 0.266);
              boyBordoAcademy.add(btn);
            });
          }
          bodyGroup.add(boyBordoAcademy);
        return boyBordoAcademy;
      }
      case "boy_green_academy": {
          const boyGreenAcademy = new THREE.Group();
          {
            const shell = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.88, 0.525)), getGreenAcademyMat()));
            shell.position.set(0, 1.4, -0.005);
            boyGreenAcademy.add(shell);
        
            const shirtFront = new THREE.Mesh(createRectFrustumGeo(0.28, 0.042, 0.02, 0.042, 0.44), crispWhiteMat);
            shirtFront.position.set(0, 1.64, 0.254);
            boyGreenAcademy.add(shirtFront);
        
            const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.1, 0.055)), goldDeepMat);
            tieKnot.position.set(0, 1.76, 0.265);
            boyGreenAcademy.add(tieKnot);
        
            const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.34, 0.045)), goldDeepMat);
            tieBlade.position.set(0, 1.56, 0.262);
            boyGreenAcademy.add(tieBlade);
        
            [-0.17, 0.17].forEach((lx) => {
              const lapel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.135, 0.44, 0.05)), getEmeraldKnitMat()));
              lapel.position.set(lx, 1.63, 0.258);
              lapel.rotation.z = lx < 0 ? 0.2 : -0.2;
              boyGreenAcademy.add(lapel);
            });
        
            const crest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.032, 12)), goldMetalMat);
            crest.rotation.x = Math.PI / 2;
            crest.position.set(0.28, 1.63, 0.266);
            boyGreenAcademy.add(crest);
        
            [1.28, 1.12].forEach((by) => {
              const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.032, 12)), goldMetalMat);
              btn.rotation.x = Math.PI / 2;
              btn.position.set(0.11, by, 0.266);
              boyGreenAcademy.add(btn);
            });
          }
          bodyGroup.add(boyGreenAcademy);
        return boyGreenAcademy;
      }
      case "boy_navruz_royal": {
          const boyNavruzRoyal = new THREE.Group();
          {
            [-0.27, 0.27].forEach((vx) => {
              const panel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.88, 0.515)), getRoyalBlueMat()));
              panel.position.set(vx, 1.39, 0);
              boyNavruzRoyal.add(panel);
        
              const goldPipe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.038, 0.88, 0.04)), goldMetalMat);
              goldPipe.position.set(vx < 0 ? -0.1 : 0.1, 1.39, 0.26);
              boyNavruzRoyal.add(goldPipe);
            });
        
            const back = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.88, 0.24)), getRoyalBlueMat()));
            back.position.set(0, 1.39, -0.14);
            boyNavruzRoyal.add(back);
        
            const goldChestMedallion = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12)), goldMetalMat);
            goldChestMedallion.rotation.x = Math.PI / 2;
            goldChestMedallion.position.set(0.26, 1.62, 0.265);
            boyNavruzRoyal.add(goldChestMedallion);
        
            const royalSash = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.93, 0.12, 0.545)), getAdrasMat()));
            royalSash.position.set(0, 0.98, 0);
            boyNavruzRoyal.add(royalSash);
        
            const goldBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.13, 0.055)), goldMetalMat);
            goldBuckle.position.set(0, 0.98, 0.265);
            boyNavruzRoyal.add(goldBuckle);
          }
          bodyGroup.add(boyNavruzRoyal);
        return boyNavruzRoyal;
      }
      case "boy_lab_coat": {
          const boyLabCoat = new THREE.Group();
          {
            [-0.27, 0.27].forEach((vx) => {
              const coatFront = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.88, 0.52)), crispWhiteMat));
              coatFront.position.set(vx, 1.39, 0);
              boyLabCoat.add(coatFront);
        
              const pocketTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.025)), getPocketRimMat());
              pocketTrim.position.set(vx, 1.12, 0.26);
              boyLabCoat.add(pocketTrim);
        
              const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.21, 0.19, 0.034)), crispWhiteMat);
              pocket.position.set(vx, 1.12, 0.264);
              boyLabCoat.add(pocket);
            });
        
            const centerSeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.52, 0.025)), getPocketRimMat());
            centerSeam.position.set(0, 1.21, 0.252);
            boyLabCoat.add(centerSeam);
        
            const coatBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.91, 0.88, 0.24)), crispWhiteMat));
            coatBack.position.set(0, 1.39, -0.14);
            boyLabCoat.add(coatBack);
        
            const skyFront = new THREE.Mesh(createRectFrustumGeo(0.26, 0.042, 0.02, 0.042, 0.42), getLabSkyShirtMat());
            skyFront.position.set(0, 1.65, 0.252);
            boyLabCoat.add(skyFront);
        
            const tieKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.09, 0.05)), navyClothMat);
            tieKnot.position.set(0, 1.75, 0.262);
            boyLabCoat.add(tieKnot);
        
            const tieBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.26, 0.04)), navyClothMat);
            tieBlade.position.set(0, 1.59, 0.26);
            boyLabCoat.add(tieBlade);
        
            const scienceBadge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.09, 0.035)), getLabBadgeMat());
            scienceBadge.position.set(0.27, 1.62, 0.268);
            boyLabCoat.add(scienceBadge);
        
            const penRed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.12, 0.025)), crimsonClothMat);
            penRed.position.set(0.23, 1.56, 0.27);
            boyLabCoat.add(penRed);
        
            const penBlue = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.12, 0.025)), getRoyalBlueMat());
            penBlue.position.set(0.265, 1.56, 0.27);
            boyLabCoat.add(penBlue);
        
            // Mid-thigh coat tails on sides & back
            [-0.44, 0.44].forEach((sx) => {
              const lowerSide = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.28, 0.54)), crispWhiteMat));
              lowerSide.position.set(sx, 0.82, -0.02);
              boyLabCoat.add(lowerSide);
            });
            const lowerBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.28, 0.08)), crispWhiteMat));
            lowerBack.position.set(0, 0.82, -0.32);
            boyLabCoat.add(lowerBack);
          }
          bodyGroup.add(boyLabCoat);
        return boyLabCoat;
      }
      case "chust_doppi": {
          const chustDoppi = new THREE.Group();
          chustDoppi.position.set(0, 0.75, 0);
          {
            const velvetBlackMat = trackMat(
              new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72, metalness: 0.05 })
            );
        
            const baseBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.13, 0.72)), velvetBlackMat));
            baseBand.position.y = 0.05;
            chustDoppi.add(baseBand);
        
            const crown = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.51, 0.18, 4)), velvetBlackMat));
            crown.rotation.y = Math.PI / 4;
            crown.position.y = 0.19;
            chustDoppi.add(crown);
        
            const rimPipe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.755, 0.025, 0.735)), crispWhiteMat);
            rimPipe.position.y = 0.01;
            chustDoppi.add(rimPipe);
        
            [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY) => {
              const sideGroup = new THREE.Group();
              sideGroup.rotation.y = rotY;
        
              const lowerBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.024, 0.024)), crispWhiteMat);
              lowerBar.position.set(0, 0.06, 0.365);
              sideGroup.add(lowerBar);
        
              const bodomArc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.068, 0.016, 8, 16, Math.PI * 1.35)), crispWhiteMat);
              bodomArc.position.set(0, 0.175, 0.31);
              bodomArc.rotation.x = -0.45;
              bodomArc.rotation.z = 0.35;
              sideGroup.add(bodomArc);
        
              const dotL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.04, 0.025)), crispWhiteMat);
              dotL.position.set(-0.18, 0.095, 0.365);
              sideGroup.add(dotL);
        
              const dotR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.04, 0.025)), crispWhiteMat);
              dotR.position.set(0.18, 0.095, 0.365);
              sideGroup.add(dotR);
        
              chustDoppi.add(sideGroup);
            });
          }
          headGroup.add(chustDoppi);
        return chustDoppi;
      }
      case "girl_white_bows": {
          const girlWhiteBows = new THREE.Group();
          {
            const bowSnowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.04 }));
            [-1, 1].forEach((side) => {
              const sideBow = new THREE.Group();
              sideBow.position.set(side * 0.44, 0.62, -0.15);
              sideBow.rotation.z = side * -0.18;
        
              // Fluffy sculpted white ribbon wings + center knot + hanging tails
              const centerKnot = enableShadows(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), bowSnowMat));
              sideBow.add(centerKnot);
        
              const topWing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.16, 0.24)), bowSnowMat));
              topWing.position.set(side * 0.06, 0.08, 0);
              topWing.rotation.z = side * -0.32;
              sideBow.add(topWing);
        
              const botWing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.16, 0.24)), bowSnowMat));
              botWing.position.set(side * 0.06, -0.07, 0);
              botWing.rotation.z = side * 0.32;
              sideBow.add(botWing);
        
              const tail = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.2, 0.09)), bowSnowMat));
              tail.position.set(side * 0.04, -0.16, -0.04);
              tail.rotation.z = side * 0.15;
              sideBow.add(tail);
        
              girlWhiteBows.add(sideBow);
            });
          }
          headGroup.add(girlWhiteBows);
        return girlWhiteBows;
      }
      case "iroqi_doppi": {
          const iroqiDoppi = new THREE.Group();
          iroqiDoppi.position.set(0, 0.8, -0.01);
          {
            const iroqiBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.52, metalness: 0.08 }));
            const iroqiTealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.42, metalness: 0.15 }));
            const iroqiRoseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.38, metalness: 0.15 }));
            const iroqiEmeraldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4, metalness: 0.12 }));
        
            const baseBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.13, 0.66)), iroqiBlueMat));
            baseBand.position.y = 0.065;
            iroqiDoppi.add(baseBand);
        
            const crown = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.33, 0.47, 0.15, 4)), iroqiTealMat));
            crown.rotation.y = Math.PI / 4;
            crown.position.y = 0.19;
            iroqiDoppi.add(crown);
        
            const goldRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.034, 0.68)), goldMetalMat);
            goldRim.position.y = 0.02;
            iroqiDoppi.add(goldRim);
        
            const topRosette = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.11, 0.04, 8)), goldMetalMat);
            topRosette.position.y = 0.28;
            iroqiDoppi.add(topRosette);
        
            [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY) => {
              const sideGroup = new THREE.Group();
              sideGroup.rotation.y = rotY;
        
              const centerGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.052, 0)), iroqiRoseMat);
              centerGem.scale.set(1, 1, 0.45);
              centerGem.position.set(0, 0.085, 0.34);
              sideGroup.add(centerGem);
        
              [-0.16, 0.16].forEach((gx) => {
                const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.042, 0.03)), iroqiEmeraldMat);
                leaf.position.set(gx, 0.085, 0.338);
                sideGroup.add(leaf);
        
                const goldDot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.038, 0.038, 0.035)), goldMetalMat);
                goldDot.position.set(gx, 0.18, 0.285);
                sideGroup.add(goldDot);
              });
        
              const topGoldLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.024, 0.03)), goldMetalMat);
              topGoldLine.position.set(0, 0.22, 0.265);
              sideGroup.add(topGoldLine);
        
              iroqiDoppi.add(sideGroup);
            });
          }
          headGroup.add(iroqiDoppi);
        return iroqiDoppi;
      }
      case "scholar_cap": {
          const scholarCap = new THREE.Group();
          scholarCap.position.set(0, 0.78, 0);
          const tasselPivot = new THREE.Group();
          {
            const capDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.5, metalness: 0.1 }));
        
            const skull = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.39, 0.15, 16)), capDarkMat));
            skull.position.y = 0.06;
            scholarCap.add(skull);
        
            const board = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.055, 0.96)), capDarkMat));
            board.position.set(0, 0.17, 0);
            board.rotation.y = Math.PI / 4;
            scholarCap.add(board);
        
            const btn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12)), goldMetalMat);
            btn.position.set(0, 0.21, 0);
            scholarCap.add(btn);
        
            const cordTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.024, 0.024)), goldMetalMat);
            cordTop.position.set(0.24, 0.21, 0.04);
            scholarCap.add(cordTop);
        
            tasselPivot.position.set(0.49, 0.2, 0.04);
            const tasselCord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 8)), goldMetalMat);
            tasselCord.position.y = -0.13;
            tasselPivot.add(tasselCord);
        
            const tasselFringe = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.06, 0.14, 10)), goldMetalMat));
            tasselFringe.position.y = -0.29;
            tasselPivot.add(tasselFringe);
        
            scholarCap.add(tasselPivot);
          }
          scholarTasselPivot = tasselPivot;
          headGroup.add(scholarCap);
        return scholarCap;
      }
      case "margilon_atlas_doppi": {
          const margilonAtlasDoppi = new THREE.Group();
          margilonAtlasDoppi.position.set(0, 0.79, -0.01);
          {
        
        
            const margilonMat = trackMat(
              new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("margilonAtlas", createSharedMargilonAtlasTexture), roughness: 0.44, metalness: 0.05 })
            );
            const magentaTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45, metalness: 0.08 }));
        
            const baseBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.13, 0.68)), margilonMat));
            baseBand.position.y = 0.065;
            margilonAtlasDoppi.add(baseBand);
        
            const crown = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.48, 0.15, 4)), margilonMat));
            crown.rotation.y = Math.PI / 4;
            crown.position.y = 0.19;
            margilonAtlasDoppi.add(crown);
        
            const rimPipe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.715, 0.032, 0.695)), magentaTrimMat);
            rimPipe.position.y = 0.015;
            margilonAtlasDoppi.add(rimPipe);
        
            const topButton = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 8)), goldMetalMat);
            topButton.position.y = 0.275;
            margilonAtlasDoppi.add(topButton);
          }
          headGroup.add(margilonAtlasDoppi);
        return margilonAtlasDoppi;
      }
      case "zardozi_bukhara_doppi": {
          const zardoziBukharaDoppi = new THREE.Group();
          zardoziBukharaDoppi.position.set(0, 0.76, -0.01);
          {
            const velvetDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.76, metalness: 0.06 }));
        
            // Wide lower cuff encloses hairTop cleanly without clipping
            const baseRing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.13, 0.73)), velvetDarkMat));
            baseRing.position.y = 0.06;
            zardoziBukharaDoppi.add(baseRing);
        
            const goldLowerBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.765, 0.038, 0.745)), goldMetalMat);
            goldLowerBand.position.y = 0.02;
            zardoziBukharaDoppi.add(goldLowerBand);
        
            const dome = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 0.15, 8)), velvetDarkMat));
            dome.rotation.y = Math.PI / 8;
            dome.position.y = 0.18;
            zardoziBukharaDoppi.add(dome);
        
            const topCap = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.28, 0.055, 8)), velvetDarkMat));
            topCap.rotation.y = Math.PI / 8;
            topCap.position.y = 0.275;
            zardoziBukharaDoppi.add(topCap);
        
            const topMedallion = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.03, 12)), goldMetalMat);
            topMedallion.position.y = 0.308;
            zardoziBukharaDoppi.add(topMedallion);
        
            [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY) => {
              const sideGroup = new THREE.Group();
              sideGroup.rotation.y = rotY;
        
              const centerDiamond = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.052, 0)), goldMetalMat);
              centerDiamond.scale.set(1.1, 0.9, 0.38);
              centerDiamond.position.set(0, 0.082, 0.372);
              sideGroup.add(centerDiamond);
        
              [-0.17, 0.17].forEach((gx) => {
                const sideLeaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, 0.036, 0.028)), goldMetalMat);
                sideLeaf.position.set(gx, 0.082, 0.37);
                sideLeaf.rotation.z = gx < 0 ? 0.25 : -0.25;
                sideGroup.add(sideLeaf);
              });
        
              const domeArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.025, 0.03)), goldMetalMat);
              domeArch.position.set(0, 0.19, 0.318);
              sideGroup.add(domeArch);
        
              zardoziBukharaDoppi.add(sideGroup);
            });
          }
          headGroup.add(zardoziBukharaDoppi);
        return zardoziBukharaDoppi;
      }
      case "poshsho_doppi": {
          const poshshoDoppi = new THREE.Group();
          poshshoDoppi.position.set(0, 0.79, -0.01);
          {
            const poshshoWineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.48, metalness: 0.1 }));
        
            const baseBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.69, 0.13, 0.67)), poshshoWineMat));
            baseBand.position.y = 0.065;
            poshshoDoppi.add(baseBand);
        
            const goldRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.715, 0.042, 0.695)), goldMetalMat);
            goldRim.position.y = 0.02;
            poshshoDoppi.add(goldRim);
        
            const tallCrown = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.25, 0.41, 0.21, 8)), poshshoWineMat));
            tallCrown.rotation.y = Math.PI / 8;
            tallCrown.position.y = 0.22;
            poshshoDoppi.add(tallCrown);
        
            const crownGoldRing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.265, 0.285, 0.035, 8)), goldMetalMat);
            crownGoldRing.rotation.y = Math.PI / 8;
            crownGoldRing.position.y = 0.31;
            poshshoDoppi.add(crownGoldRing);
        
            const finialStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.045, 0.08, 8)), goldMetalMat);
            finialStem.position.y = 0.36;
            poshshoDoppi.add(finialStem);
        
            const pearlTop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 10, 8)), crispWhiteMat);
            pearlTop.position.y = 0.41;
            poshshoDoppi.add(pearlTop);
        
            [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY) => {
              const sideGroup = new THREE.Group();
              sideGroup.rotation.y = rotY;
        
              const goldBadge = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.048, 0)), goldMetalMat);
              goldBadge.scale.set(1, 1.15, 0.4);
              goldBadge.position.set(0, 0.095, 0.345);
              sideGroup.add(goldBadge);
        
              [-0.16, 0.16].forEach((px) => {
                const pearlDot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.024, 8, 8)), crispWhiteMat);
                pearlDot.position.set(px, 0.095, 0.342);
                sideGroup.add(pearlDot);
              });
        
              poshshoDoppi.add(sideGroup);
            });
          }
          headGroup.add(poshshoDoppi);
        return poshshoDoppi;
      }
      case "girl_atlas_bows": {
          const girlAtlasBows = new THREE.Group();
          {
            [-1, 1].forEach((side) => {
              const sideBow = new THREE.Group();
              sideBow.position.set(side * 0.44, 0.62, -0.15);
              sideBow.rotation.z = side * -0.18;
        
              const centerKnot = enableShadows(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 10, 10)), goldMetalMat));
              sideBow.add(centerKnot);
        
              const topWing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.16, 0.24)), getXonAtlasMat()));
              topWing.position.set(side * 0.06, 0.08, 0);
              topWing.rotation.z = side * -0.32;
              sideBow.add(topWing);
        
              const botWing = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.16, 0.24)), getXonAtlasMat()));
              botWing.position.set(side * 0.06, -0.07, 0);
              botWing.rotation.z = side * 0.32;
              sideBow.add(botWing);
        
              const tail = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.2, 0.09)), getXonAtlasMat()));
              tail.position.set(side * 0.04, -0.16, -0.04);
              tail.rotation.z = side * 0.15;
              sideBow.add(tail);
        
              girlAtlasBows.add(sideBow);
            });
          }
          headGroup.add(girlAtlasBows);
        return girlAtlasBows;
      }
      case "school_sport_cap": {
          const schoolSportCap = new THREE.Group();
          schoolSportCap.position.set(0, 0.72, 0);
          {
            const capBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5, metalness: 0.08 }));
        
            const crownMain = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.18, 0.74)), capBlueMat));
            crownMain.position.set(0, 0.09, -0.005);
            schoolSportCap.add(crownMain);
        
            const crownTop = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.075, 0.64)), capBlueMat));
            crownTop.position.set(0, 0.205, -0.005);
            schoolSportCap.add(crownTop);
        
            // Crisp white athletic front panel
            const frontWhitePanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.17, 0.04)), crispWhiteMat);
            frontWhitePanel.position.set(0, 0.095, 0.355);
            schoolSportCap.add(frontWhitePanel);
        
            // Small gold school shield crest on front
            const capCrest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 6)), goldMetalMat);
            capCrest.rotation.x = Math.PI / 2;
            capCrest.position.set(0, 0.105, 0.376);
            schoolSportCap.add(capCrest);
        
            // Curved-look front visor brim in deeper royal blue
            const capVisorMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.48, metalness: 0.08 }));
            const visor = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.045, 0.34)), capVisorMat));
            visor.position.set(0, 0.02, 0.49);
            visor.rotation.x = 0.12;
            schoolSportCap.add(visor);
        
            const visorTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.73, 0.022, 0.04)), crispWhiteMat);
            visorTrim.position.set(0, -0.002, 0.65);
            visorTrim.rotation.x = 0.12;
            schoolSportCap.add(visorTrim);
        
            const topBtn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 8, 8)), crispWhiteMat);
            topBtn.position.set(0, 0.255, -0.005);
            schoolSportCap.add(topBtn);
          }
          headGroup.add(schoolSportCap);
        return schoolSportCap;
      }
      case "classic_beret": {
          const classicBeret = new THREE.Group();
          classicBeret.position.set(0, 0.77, -0.01);
          {
            const beretRim = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.39, 0.41, 0.085, 16)), darkFeatureMat));
            beretRim.position.y = 0.03;
            classicBeret.add(beretRim);
        
            const beretBody = new THREE.Group();
            beretBody.position.set(0.04, 0.12, 0);
            beretBody.rotation.z = -0.18;
            beretBody.rotation.x = -0.06;
        
            const beretCrown = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.48, 0.12, 16)), getBordoClothMat()));
            beretBody.add(beretCrown);
        
            const beretTop = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.3, 0.45, 0.06, 16)), getBordoClothMat()));
            beretTop.position.y = 0.085;
            beretBody.add(beretTop);
        
            const beretStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.024, 0.07, 8)), getBordoClothMat());
            beretStem.position.y = 0.135;
            beretBody.add(beretStem);
        
            const goldPin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 10)), goldMetalMat);
            goldPin.rotation.x = Math.PI / 2;
            goldPin.position.set(-0.22, -0.01, 0.44);
            beretBody.add(goldPin);
        
            classicBeret.add(beretBody);
          }
          headGroup.add(classicBeret);
        return classicBeret;
      }
      case "winter_knit_hat": {
          const winterKnitHat = new THREE.Group();
          winterKnitHat.position.set(0, 0.73, -0.01);
          {
            const knitEmeraldMat = getEmeraldKnitMat();
            const knitDeepMat = getGreenAcademyMat();
        
            // Thick folded ribbed cuff enclosing hairTop cleanly
            const cuff = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.14, 0.74)), knitDeepMat));
            cuff.position.y = 0.06;
            winterKnitHat.add(cuff);
        
            const knitLower = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.69, 0.1, 0.67)), knitEmeraldMat));
            knitLower.position.y = 0.175;
            winterKnitHat.add(knitLower);
        
            const knitStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.055, 0.62)), crispWhiteMat);
            knitStripe.position.y = 0.245;
            winterKnitHat.add(knitStripe);
        
            const knitCap = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.37, 0.11, 12)), knitEmeraldMat));
            knitCap.position.y = 0.315;
            winterKnitHat.add(knitCap);
        
            const pomPom = enableShadows(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), crispWhiteMat));
            pomPom.position.y = 0.42;
            winterKnitHat.add(pomPom);
          }
          headGroup.add(winterKnitHat);
        return winterKnitHat;
      }
      case "olympiad_crown": {
          const olympiadCrown = new THREE.Group();
          olympiadCrown.position.set(0, 0.71, -0.01);
          {
            const circletFrameThickness = 0.042;
            const frontBar = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.055, circletFrameThickness)), goldMetalMat));
            frontBar.position.set(0, 0, 0.37);
            olympiadCrown.add(frontBar);
        
            const backBar = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.055, circletFrameThickness)), goldMetalMat));
            backBar.position.set(0, 0, -0.37);
            olympiadCrown.add(backBar);
        
            [-0.37, 0.37].forEach((sx) => {
              const sideBar = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(circletFrameThickness, 0.055, 0.76)), goldMetalMat));
              sideBar.position.set(sx, 0, 0);
              olympiadCrown.add(sideBar);
        
              // Laurel leaf cluster accents along left & right temples
              [-0.14, 0.02, 0.18].forEach((lz, idx) => {
                const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.08, 0.11)), goldMetalMat);
                leaf.position.set(sx + (sx < 0 ? -0.022 : 0.022), 0.04 + idx * 0.018, lz);
                leaf.rotation.x = 0.42;
                olympiadCrown.add(leaf);
              });
            });
        
            // Modest central academic triad peaks on front brow
            [-0.09, 0, 0.09].forEach((px, idx) => {
              const h = idx === 1 ? 0.13 : 0.085;
              const peak = enableShadows(new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, h, 4)), goldMetalMat));
              peak.rotation.y = Math.PI / 4;
              peak.position.set(px, 0.04 + h / 2, 0.375);
              olympiadCrown.add(peak);
            });
        
            const centerGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.036, 0)), getRoyalBlueMat());
            centerGem.scale.set(1, 1.15, 0.5);
            centerGem.position.set(0, 0.065, 0.395);
            olympiadCrown.add(centerGem);
          }
          headGroup.add(olympiadCrown);
        return olympiadCrown;
      }
      case "royal_champion_crown": {
          const royalChampionCrown = new THREE.Group();
          royalChampionCrown.position.set(0, 0.72, -0.01);
          {
            const crownGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.16, metalness: 0.9 }));
            const rubyGemMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0xe11d48,
                emissive: 0x9f1239,
                emissiveIntensity: 0.32,
                roughness: 0.14,
                metalness: 0.25,
              })
            );
            const sapphireGemMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x2563eb,
                emissive: 0x1d4ed8,
                emissiveIntensity: 0.32,
                roughness: 0.14,
                metalness: 0.25,
              })
            );
        
            const bandH = 0.11;
            const bandThickness = 0.056;
            const frontBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, bandH, bandThickness)), crownGoldMat));
            frontBand.position.set(0, 0.03, 0.38);
            royalChampionCrown.add(frontBand);
        
            const backBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, bandH, bandThickness)), crownGoldMat));
            backBand.position.set(0, 0.03, -0.38);
            royalChampionCrown.add(backBand);
        
            [-0.38, 0.38].forEach((sx) => {
              const sideBand = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bandThickness, bandH, 0.78)), crownGoldMat));
              sideBand.position.set(sx, 0.03, 0);
              royalChampionCrown.add(sideBand);
            });
        
            // Lower deep-gold rim base for substantial royal silhouette
            const frontRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.034, 0.064)), goldDeepMat);
            frontRim.position.set(0, -0.015, 0.38);
            royalChampionCrown.add(frontRim);
            const backRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.034, 0.064)), goldDeepMat);
            backRim.position.set(0, -0.015, -0.38);
            royalChampionCrown.add(backRim);
            [-0.38, 0.38].forEach((sx) => {
              const sideRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.064, 0.034, 0.8)), goldDeepMat);
              sideRim.position.set(sx, -0.015, 0);
              royalChampionCrown.add(sideRim);
            });
        
            // 6 tall upward-stretching pointed gold spires with finial orbs
            const spireSpecs: [number, number, number, number][] = [
              [0, 0.38, 0.32, 0.075], // Center front tallest spire
              [-0.25, 0.36, 0.25, 0.062], // Front-left spire
              [0.25, 0.36, 0.25, 0.062], // Front-right spire
              [-0.38, 0, 0.24, 0.06], // Left side spire
              [0.38, 0, 0.24, 0.06], // Right side spire
              [0, -0.38, 0.26, 0.065], // Back spire
            ];
            spireSpecs.forEach(([sx, sz, h, radius]) => {
              const spire = enableShadows(new THREE.Mesh(trackGeo(new THREE.ConeGeometry(radius, h, 4)), crownGoldMat));
              spire.rotation.y = Math.PI / 4;
              spire.position.set(sx, 0.08 + h / 2, sz);
              royalChampionCrown.add(spire);
        
              const orb = enableShadows(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(radius * 0.54, 10, 8)), goldMetalMat));
              orb.position.set(sx, 0.08 + h + radius * 0.22, sz);
              royalChampionCrown.add(orb);
            });
        
            // Vibrant ruby + royal-blue jewel accents across the front & sides
            const centerRuby = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.056, 0)), rubyGemMat);
            centerRuby.scale.set(0.95, 1.25, 0.55);
            centerRuby.position.set(0, 0.045, 0.415);
            royalChampionCrown.add(centerRuby);
        
            [-0.22, 0.22].forEach((gx) => {
              const sideSapphire = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.042, 0)), sapphireGemMat);
              sideSapphire.scale.set(1, 1.15, 0.5);
              sideSapphire.position.set(gx, 0.04, 0.412);
              royalChampionCrown.add(sideSapphire);
            });
        
            [-0.412, 0.412].forEach((gx) => {
              const templeGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.04, 0)), sapphireGemMat);
              templeGem.scale.set(0.5, 1.15, 1);
              templeGem.position.set(gx, 0.04, 0);
              royalChampionCrown.add(templeGem);
            });
          }
          headGroup.add(royalChampionCrown);
        return royalChampionCrown;
      }
      case "tech_visor_headband": {
          const techVisorHeadband = new THREE.Group();
          techVisorHeadband.position.set(0, 0.7, -0.01);
          {
            const techFrameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.35, metalness: 0.45 }));
            const cyanVisorMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x38bdf8,
                emissive: 0x0284c7,
                emissiveIntensity: 0.65,
                roughness: 0.12,
                metalness: 0.2,
                transparent: true,
                opacity: 0.85,
              })
            );
        
            const bandFront = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.065, 0.045)), techFrameMat));
            bandFront.position.set(0, 0, 0.365);
            techVisorHeadband.add(bandFront);
        
            const bandBack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.06, 0.045)), techFrameMat));
            bandBack.position.set(0, 0, -0.365);
            techVisorHeadband.add(bandBack);
        
            [-0.37, 0.37].forEach((sx) => {
              const temple = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.065, 0.75)), techFrameMat));
              temple.position.set(sx, 0, 0);
              techVisorHeadband.add(temple);
        
              const pod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.055, 10)), silverMetalMat);
              pod.rotation.z = Math.PI / 2;
              pod.position.set(sx + (sx < 0 ? -0.025 : 0.025), 0.01, 0.22);
              techVisorHeadband.add(pod);
            });
        
            // Raised futuristic cyan visor shield resting cleanly on forehead above eyes
            const visorShield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.14, 0.032)), cyanVisorMat);
            visorShield.position.set(0, -0.025, 0.405);
            visorShield.rotation.x = -0.18;
            techVisorHeadband.add(visorShield);
        
            const visorBridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.032, 0.04)), silverMetalMat);
            visorBridge.position.set(0, 0.045, 0.398);
            techVisorHeadband.add(visorBridge);
          }
          headGroup.add(techVisorHeadband);
        return techVisorHeadband;
      }
      case "basic_backpack": {
          const basicBackpack = new THREE.Group();
          basicBackpack.position.set(0, 1.42, -0.37);
          {
            const bpBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.62, metalness: 0.05 }));
            const bpRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.55, metalness: 0.08 }));
            const strapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.05 }));
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.78, 0.3)), bpBlueMat));
            basicBackpack.add(mainPack);
        
            const frontPocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.36, 0.14)), bpRedMat));
            frontPocket.position.set(0, -0.14, -0.19);
            basicBackpack.add(frontPocket);
        
            const zipper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.045, 0.04)), silverMetalMat);
            zipper.position.set(0, 0.04, -0.25);
            basicBackpack.add(zipper);
        
            const handle = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.08, 0.08)), strapMat));
            handle.position.set(0, 0.43, 0);
            basicBackpack.add(handle);
        
            [-0.26, 0.26].forEach((sx) => {
              const strapTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.06, 0.54)), strapMat);
              strapTop.position.set(sx, 0.46, 0.36);
              basicBackpack.add(strapTop);
        
              const strapFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.72, 0.05)), strapMat);
              strapFront.position.set(sx, 0.1, 0.62);
              basicBackpack.add(strapFront);
            });
          }
          bodyGroup.add(basicBackpack);
        return basicBackpack;
      }
      case "classic_satchel": {
          const classicSatchel = new THREE.Group();
          classicSatchel.position.set(0, 1.4, -0.37);
          {
            const leatherMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.58, metalness: 0.08 }));
            const leatherDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.62, metalness: 0.06 }));
        
            const body = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.66, 0.28)), leatherMat));
            classicSatchel.add(body);
        
            const flap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.32, 0.31)), leatherDarkMat));
            flap.position.set(0, 0.18, -0.02);
            classicSatchel.add(flap);
        
            const navyTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.79, 0.055, 0.32)), navyClothMat);
            navyTrim.position.set(0, 0.03, -0.02);
            classicSatchel.add(navyTrim);
        
            [-0.22, 0.22].forEach((bx) => {
              const buckleStrap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.56, 0.04)), leatherDarkMat);
              buckleStrap.position.set(bx, 0.02, -0.17);
              classicSatchel.add(buckleStrap);
        
              const clasp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.09, 0.055)), goldMetalMat);
              clasp.position.set(bx, -0.04, -0.18);
              classicSatchel.add(clasp);
        
              const strapTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.055, 0.52)), leatherDarkMat);
              strapTop.position.set(bx, 0.44, 0.36);
              classicSatchel.add(strapTop);
            });
        
            const handle = enableShadows(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.12, 0.028, 8, 16, Math.PI)), leatherDarkMat));
            handle.position.set(0, 0.34, -0.02);
            classicSatchel.add(handle);
          }
          bodyGroup.add(classicSatchel);
        return classicSatchel;
      }
      case "gold_backpack": {
          const goldBackpack = new THREE.Group();
          goldBackpack.position.set(0, 1.44, -0.39);
          {
            const neonTrimMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x38bdf8,
                emissive: 0x0ea5e9,
                emissiveIntensity: 0.75,
                roughness: 0.2,
                metalness: 0.35,
              })
            );
        
            const body = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.84, 0.34)), goldMetalMat));
            goldBackpack.add(body);
        
            const topCap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.12, 0.36)), goldDeepMat));
            topCap.position.set(0, 0.44, 0);
            goldBackpack.add(topCap);
        
            const skyStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.08, 0.36)), neonTrimMat);
            skyStripe.position.set(0, 0.14, -0.02);
            goldBackpack.add(skyStripe);
        
            const diamondEmblem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.14, 0)), neonTrimMat);
            diamondEmblem.position.set(0, -0.14, -0.2);
            diamondEmblem.scale.set(1, 1.2, 0.45);
            goldBackpack.add(diamondEmblem);
        
            [-0.42, 0.42].forEach((px) => {
              const pod = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.44, 10)), goldDeepMat));
              pod.position.set(px, -0.08, -0.02);
              goldBackpack.add(pod);
            });
          }
          addBackpackStraps(goldBackpack, goldDeepMat);
          bodyGroup.add(goldBackpack);
        return goldBackpack;
      }
      case "eco_green_backpack": {
          const ecoGreenBackpack = new THREE.Group();
          ecoGreenBackpack.position.set(0, 1.42, -0.37);
          {
            const ecoGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.62, metalness: 0.04 }));
            const ecoDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.7, metalness: 0.04 }));
            const ecoLimeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.45, metalness: 0.06 }));
            const ecoTanMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.68, metalness: 0.05 }));
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.78, 0.3)), ecoGreenMat));
            ecoGreenBackpack.add(mainPack);
        
            const pocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.36, 0.14)), ecoDarkMat));
            pocket.position.set(0, -0.14, -0.19);
            ecoGreenBackpack.add(pocket);
        
            const flapRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.14, 0.33)), ecoTanMat);
            flapRim.position.set(0, 0.34, -0.01);
            ecoGreenBackpack.add(flapRim);
        
            // Leaf badge on pocket
            const leafL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.07, 0.03)), ecoLimeMat);
            leafL.position.set(-0.045, -0.12, -0.265);
            leafL.rotation.z = 0.45;
            ecoGreenBackpack.add(leafL);
        
            const leafR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.07, 0.03)), ecoLimeMat);
            leafR.position.set(0.045, -0.12, -0.265);
            leafR.rotation.z = -0.45;
            ecoGreenBackpack.add(leafR);
        
            addBackpackStraps(ecoGreenBackpack, ecoDarkMat);
          }
          bodyGroup.add(ecoGreenBackpack);
        return ecoGreenBackpack;
      }
      case "floral_pink_backpack": {
          const floralPinkBackpack = new THREE.Group();
          floralPinkBackpack.position.set(0, 1.42, -0.37);
          {
            const pinkSoftMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.56, metalness: 0.04 }));
            const pinkDeepMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.52, metalness: 0.06 }));
            const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.5, metalness: 0.02 }));
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.78, 0.3)), pinkSoftMat));
            floralPinkBackpack.add(mainPack);
        
            const pocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.36, 0.14)), pinkDeepMat));
            pocket.position.set(0, -0.14, -0.19);
            floralPinkBackpack.add(pocket);
        
            const topHandle = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.08, 0.08)), creamMat));
            topHandle.position.set(0, 0.43, 0);
            floralPinkBackpack.add(topHandle);
        
            // 5-petal flower emblem on front pocket
            for (let i = 0; i < 5; i++) {
              const ang = (i * Math.PI * 2) / 5;
              const petal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), creamMat);
              petal.scale.set(1, 1, 0.45);
              petal.position.set(Math.cos(ang) * 0.072, -0.14 + Math.sin(ang) * 0.072, -0.265);
              floralPinkBackpack.add(petal);
            }
            const flowerCenter = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 8, 8)), goldMetalMat);
            flowerCenter.position.set(0, -0.14, -0.275);
            floralPinkBackpack.add(flowerCenter);
        
            addBackpackStraps(floralPinkBackpack, pinkDeepMat);
          }
          bodyGroup.add(floralPinkBackpack);
        return floralPinkBackpack;
      }
      case "sport_gym_bag": {
          const sportGymBag = new THREE.Group();
          sportGymBag.position.set(0, 1.42, -0.35);
          {
            const gymSkyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5, metalness: 0.08 }));
            const gymDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.05 }));
        
            const sackBody = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.74, 0.22)), gymSkyMat));
            sportGymBag.add(sackBody);
        
            const lowerBase = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.22, 0.23)), gymDarkMat));
            lowerBase.position.set(0, -0.26, 0);
            sportGymBag.add(lowerBase);
        
            const stripe1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.05, 0.03)), crispWhiteMat);
            stripe1.position.set(0, 0.14, -0.12);
            stripe1.rotation.z = 0.24;
            sportGymBag.add(stripe1);
        
            const stripe2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.045, 0.03)), crispWhiteMat);
            stripe2.position.set(0, 0.04, -0.12);
            stripe2.rotation.z = 0.24;
            sportGymBag.add(stripe2);
        
            const sportCrest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 6)), goldMetalMat);
            sportCrest.rotation.x = Math.PI / 2;
            sportCrest.position.set(0, -0.24, -0.125);
            sportGymBag.add(sportCrest);
        
            addBackpackStraps(sportGymBag, crispWhiteMat);
          }
          bodyGroup.add(sportGymBag);
        return sportGymBag;
      }
      case "xon_atlas_backpack": {
          const xonAtlasBackpack = new THREE.Group();
          xonAtlasBackpack.position.set(0, 1.42, -0.37);
          {
            const crimsonPackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.56, metalness: 0.06 }));
            const darkStrapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.05 }));
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.78, 0.3)), crimsonPackMat));
            xonAtlasBackpack.add(mainPack);
        
            const atlasPocketBorder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.61, 0.43, 0.12)), goldMetalMat);
            atlasPocketBorder.position.set(0, -0.13, -0.185);
            xonAtlasBackpack.add(atlasPocketBorder);
        
            const atlasPocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.57, 0.39, 0.14)), getXonAtlasMat()));
            atlasPocket.position.set(0, -0.13, -0.19);
            xonAtlasBackpack.add(atlasPocket);
        
            const topAtlasBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.73, 0.12, 0.32)), getXonAtlasMat());
            topAtlasBand.position.set(0, 0.28, -0.01);
            xonAtlasBackpack.add(topAtlasBand);
        
            const goldZip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.04, 0.04)), goldMetalMat);
            goldZip.position.set(0, 0.07, -0.255);
            xonAtlasBackpack.add(goldZip);
        
            addBackpackStraps(xonAtlasBackpack, darkStrapMat);
          }
          bodyGroup.add(xonAtlasBackpack);
        return xonAtlasBackpack;
      }
      case "adras_blue_backpack": {
          const adrasBlueBackpack = new THREE.Group();
          adrasBlueBackpack.position.set(0, 1.42, -0.37);
          {
            const darkStrapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.65, metalness: 0.06 }));
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.78, 0.3)), navyClothMat));
            adrasBlueBackpack.add(mainPack);
        
            const adrasPocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.38, 0.14)), getAdrasMat()));
            adrasPocket.position.set(0, -0.14, -0.19);
            adrasBlueBackpack.add(adrasPocket);
        
            const pocketDiamond = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.082, 0)), crispWhiteMat);
            pocketDiamond.scale.set(0.95, 1.25, 0.35);
            pocketDiamond.position.set(0, -0.14, -0.268);
            adrasBlueBackpack.add(pocketDiamond);
        
            const adrasFlap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.73, 0.18, 0.32)), getAdrasMat()));
            adrasFlap.position.set(0, 0.3, -0.01);
            adrasBlueBackpack.add(adrasFlap);
        
            const silverClasp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.09, 0.05)), silverMetalMat);
            silverClasp.position.set(0, 0.21, -0.18);
            adrasBlueBackpack.add(silverClasp);
        
            addBackpackStraps(adrasBlueBackpack, darkStrapMat);
          }
          bodyGroup.add(adrasBlueBackpack);
        return adrasBlueBackpack;
      }
      case "math_cube_backpack": {
          const mathCubeBackpack = new THREE.Group();
          mathCubeBackpack.position.set(0, 1.42, -0.37);
          {
        
        
            const indigoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.54, metalness: 0.08 }));
            const indigoFrameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x818cf8, roughness: 0.45, metalness: 0.1 }));
            const mathTexMat = trackMat(
              new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("mathCube", createSharedMathCubeTexture), roughness: 0.48, metalness: 0.08 })
            );
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.78, 0.3)), indigoMat));
            mathCubeBackpack.add(mainPack);
        
            const mathFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.63, 0.59, 0.09)), indigoFrameMat);
            mathFrame.position.set(0, -0.06, -0.165);
            mathCubeBackpack.add(mathFrame);
        
            const mathPanel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.59, 0.55, 0.1)), mathTexMat));
            mathPanel.position.set(0, -0.06, -0.17);
            mathCubeBackpack.add(mathPanel);
        
            // 3D Rubik-style cube charm hanging on corner
            const cubeCharm = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.14)), goldMetalMat));
            cubeCharm.position.set(0.32, -0.22, -0.22);
            cubeCharm.rotation.set(0.4, 0.5, 0.2);
            mathCubeBackpack.add(cubeCharm);
        
            addBackpackStraps(mathCubeBackpack, indigoMat);
          }
          bodyGroup.add(mathCubeBackpack);
        return mathCubeBackpack;
      }
      case "cosmos_star_backpack": {
          const cosmosStarBackpack = new THREE.Group();
          cosmosStarBackpack.position.set(0, 1.42, -0.37);
          {
        
        
            const cosmosMat = trackMat(
              new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("cosmosStar", createSharedCosmosStarTexture), roughness: 0.44, metalness: 0.14 })
            );
            const violetStrapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.65, metalness: 0.08 }));
            const planetMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x38bdf8,
                emissive: 0x0284c7,
                emissiveIntensity: 0.35,
                roughness: 0.3,
                metalness: 0.2,
              })
            );
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.78, 0.3)), cosmosMat));
            cosmosStarBackpack.add(mainPack);
        
            const pocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.36, 0.14)), cosmosMat));
            pocket.position.set(0, -0.14, -0.19);
            cosmosStarBackpack.add(pocket);
        
            // 3D ringed planet badge
            const planet = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 12, 10)), planetMat);
            planet.position.set(0, -0.13, -0.28);
            cosmosStarBackpack.add(planet);
        
            const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.135, 0.018, 8, 18)), goldMetalMat);
            ring.position.set(0, -0.13, -0.28);
            ring.rotation.x = 1.15;
            ring.rotation.y = 0.35;
            cosmosStarBackpack.add(ring);
        
            addBackpackStraps(cosmosStarBackpack, violetStrapMat);
          }
          bodyGroup.add(cosmosStarBackpack);
        return cosmosStarBackpack;
      }
      case "chess_logic_satchel": {
          const chessLogicSatchel = new THREE.Group();
          chessLogicSatchel.position.set(0, 1.4, -0.37);
          {
        
        
            const chessFlapMat = trackMat(
              new THREE.MeshStandardMaterial({ map: getSharedAvatarTexture("chessboard", createSharedChessboardTexture), roughness: 0.45, metalness: 0.08 })
            );
            const slateSatchelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58, metalness: 0.1 }));
        
            const body = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.66, 0.28)), slateSatchelMat));
            chessLogicSatchel.add(body);
        
            const chessFlap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.34, 0.31)), chessFlapMat));
            chessFlap.position.set(0, 0.17, -0.02);
            chessLogicSatchel.add(chessFlap);
        
            [-0.22, 0.22].forEach((bx) => {
              const buckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.09, 0.055)), goldMetalMat);
              buckle.position.set(bx, -0.03, -0.18);
              chessLogicSatchel.add(buckle);
            });
        
            const crownBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.032, 0.03)), goldMetalMat);
            crownBase.position.set(0, 0.13, -0.185);
            chessLogicSatchel.add(crownBase);
        
            [-0.045, 0, 0.045].forEach((cx, idx) => {
              const tip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.024, idx === 1 ? 0.07 : 0.055, 4)), goldMetalMat);
              tip.position.set(cx, 0.165, -0.185);
              chessLogicSatchel.add(tip);
            });
        
            const handle = enableShadows(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.12, 0.028, 8, 16, Math.PI)), slateSatchelMat));
            handle.position.set(0, 0.34, -0.02);
            chessLogicSatchel.add(handle);
        
            addBackpackStraps(chessLogicSatchel, slateSatchelMat);
          }
          bodyGroup.add(chessLogicSatchel);
        return chessLogicSatchel;
      }
      case "velvet_zardozi_bag": {
          const velvetZardoziBag = new THREE.Group();
          velvetZardoziBag.position.set(0, 1.42, -0.37);
          {
            const velvetRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78, metalness: 0.04 }));
            const velvetDeepMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.8, metalness: 0.04 }));
        
            const mainPack = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.78, 0.31)), velvetRedMat));
            velvetZardoziBag.add(mainPack);
        
            const pocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.38, 0.14)), velvetDeepMat));
            pocket.position.set(0, -0.14, -0.19);
            velvetZardoziBag.add(pocket);
        
            const goldBorder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.42, 0.03)), goldMetalMat);
            goldBorder.position.set(0, -0.14, -0.25);
            velvetZardoziBag.add(goldBorder);
        
            const velvetInset = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.32, 0.035)), velvetRedMat);
            velvetInset.position.set(0, -0.14, -0.255);
            velvetZardoziBag.add(velvetInset);
        
            const zardoziMedallion = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.09, 0)), goldMetalMat);
            zardoziMedallion.scale.set(1, 1.25, 0.38);
            zardoziMedallion.position.set(0, -0.14, -0.28);
            velvetZardoziBag.add(zardoziMedallion);
        
            const centerRubyDot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 8, 8)), velvetRedMat);
            centerRubyDot.position.set(0, -0.14, -0.298);
            velvetZardoziBag.add(centerRubyDot);
        
            const topGoldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.06, 0.33)), goldMetalMat);
            topGoldTrim.position.set(0, 0.32, -0.01);
            velvetZardoziBag.add(topGoldTrim);
        
            addBackpackStraps(velvetZardoziBag, velvetDeepMat);
          }
          bodyGroup.add(velvetZardoziBag);
        return velvetZardoziBag;
      }
      case "emerald_gem_bag": {
          const emeraldGemBag = new THREE.Group();
          emeraldGemBag.position.set(0, 1.42, -0.38);
          {
            const emeraldBodyMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x059669,
                roughness: 0.24,
                metalness: 0.38,
                emissive: 0x064e3b,
                emissiveIntensity: 0.2,
              })
            );
            const emeraldGemMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x34d399,
                emissive: 0x10b981,
                emissiveIntensity: 0.55,
                roughness: 0.14,
                metalness: 0.4,
              })
            );
        
            const body = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.78, 0.32)), emeraldBodyMat));
            emeraldGemBag.add(body);
        
            const silverBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.08, 0.34)), silverMetalMat);
            silverBand.position.set(0, 0.14, -0.01);
            emeraldGemBag.add(silverBand);
        
            const silverPocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.36, 0.13)), silverMetalMat));
            silverPocket.position.set(0, -0.14, -0.19);
            emeraldGemBag.add(silverPocket);
        
            const diamondGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.14, 0)), emeraldGemMat);
            diamondGem.scale.set(1, 1.25, 0.45);
            diamondGem.position.set(0, -0.14, -0.265);
            emeraldGemBag.add(diamondGem);
        
            addBackpackStraps(emeraldGemBag, silverMetalMat);
          }
          bodyGroup.add(emeraldGemBag);
        return emeraldGemBag;
      }
      case "rainbow_holo_bag": {
          const rainbowHoloBag = new THREE.Group();
          rainbowHoloBag.position.set(0, 1.43, -0.38);
          {
        
        
            const holoMat = trackMat(
              new THREE.MeshStandardMaterial({
                map: getSharedAvatarTexture("rainbowHolo", createSharedRainbowHoloTexture),
                roughness: 0.18,
                metalness: 0.35,
                emissive: 0x6366f1,
                emissiveIntensity: 0.12,
              })
            );
        
            const body = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.8, 0.32)), holoMat));
            rainbowHoloBag.add(body);
        
            const pocketRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.61, 0.41, 0.12)), crispWhiteMat);
            pocketRim.position.set(0, -0.14, -0.185);
            rainbowHoloBag.add(pocketRim);
        
            const pocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.57, 0.37, 0.14)), holoMat));
            pocket.position.set(0, -0.14, -0.192);
            rainbowHoloBag.add(pocket);
        
            const prismStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.06, 0.34)), crispWhiteMat);
            prismStripe.position.set(0, 0.16, -0.01);
            rainbowHoloBag.add(prismStripe);
        
            const prismStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.11, 0)), crispWhiteMat);
            prismStar.scale.set(1, 1.2, 0.45);
            prismStar.position.set(0, -0.14, -0.27);
            rainbowHoloBag.add(prismStar);
        
            addBackpackStraps(rainbowHoloBag, silverMetalMat);
          }
          bodyGroup.add(rainbowHoloBag);
        return rainbowHoloBag;
      }
      case "shimmering_gold_gradient_bag": {
          const shimmeringGoldGradientBag = new THREE.Group();
          shimmeringGoldGradientBag.position.set(0, 1.44, -0.39);
        
        
          const goldGradTex = getSharedAvatarTexture("goldGrad", createSharedGoldGradientTexture);
          const goldGradMat = trackMat(
            new THREE.MeshStandardMaterial({
              map: goldGradTex,
              metalness: 0.72,
              roughness: 0.22,
              emissive: new THREE.Color('#D97706'),
              emissiveIntensity: 0.28,
            })
          );
          const goldSparkleMat = trackMat(
            new THREE.MeshStandardMaterial({
              color: 0xfffbeb,
              emissive: 0xfde047,
              emissiveIntensity: 0.9,
              roughness: 0.12,
              metalness: 0.65,
            })
          );
          const shimmerCenterGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.145, 0)), goldSparkleMat);
          const shimmerStarL = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.055, 0)), goldSparkleMat);
          const shimmerStarR = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.055, 0)), goldSparkleMat);
          {
            const mainBody = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.84, 0.34)), goldGradMat));
            shimmeringGoldGradientBag.add(mainBody);
        
            const upperCrownCap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.14, 0.36)), goldGradMat));
            upperCrownCap.position.set(0, 0.44, 0);
            shimmeringGoldGradientBag.add(upperCrownCap);
        
            const pocketRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.63, 0.43, 0.13)), goldSparkleMat);
            pocketRim.position.set(0, -0.15, -0.195);
            shimmeringGoldGradientBag.add(pocketRim);
        
            const frontPocket = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.59, 0.39, 0.15)), goldGradMat));
            frontPocket.position.set(0, -0.15, -0.2);
            shimmeringGoldGradientBag.add(frontPocket);
        
            const champagneBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.065, 0.36)), goldSparkleMat);
            champagneBand.position.set(0, 0.14, -0.02);
            shimmeringGoldGradientBag.add(champagneBand);
        
            const centerGemOutline = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.165, 0)), goldDeepMat);
            centerGemOutline.scale.set(1, 1.3, 0.36);
            centerGemOutline.position.set(0, -0.15, -0.285);
            shimmeringGoldGradientBag.add(centerGemOutline);
        
            shimmerCenterGem.scale.set(1, 1.3, 0.5);
            shimmerCenterGem.position.set(0, -0.15, -0.295);
            shimmeringGoldGradientBag.add(shimmerCenterGem);
        
            shimmerStarL.position.set(-0.24, 0.27, -0.21);
            shimmeringGoldGradientBag.add(shimmerStarL);
        
            shimmerStarR.position.set(0.24, 0.27, -0.21);
            shimmeringGoldGradientBag.add(shimmerStarR);
        
            [-0.43, 0.43].forEach((px) => {
              const sidePod = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.082, 0.082, 0.46, 12)), goldGradMat));
              sidePod.position.set(px, -0.08, -0.02);
              shimmeringGoldGradientBag.add(sidePod);
            });
        
            addBackpackStraps(shimmeringGoldGradientBag, goldDeepMat);
          }
          shimmerRefs = { goldGradMat, goldGradTex, goldSparkleMat, shimmerCenterGem, shimmerStarL, shimmerStarR };
          bodyGroup.add(shimmeringGoldGradientBag);
        return shimmeringGoldGradientBag;
      }
      case "school_watch": {
          const schoolWatch = new THREE.Group();
          schoolWatch.position.set(0, -0.73, 0);
          {
            const watchStrapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.52, metalness: 0.1 }));
        
            const strap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.085, 0.36)), watchStrapMat));
            schoolWatch.add(strap);
        
            const casing = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.045, 16)), silverMetalMat));
            casing.rotation.z = Math.PI / 2;
            casing.position.set(-0.165, 0, 0.02);
            schoolWatch.add(casing);
        
            const dial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 16)), crispWhiteMat);
            dial.rotation.z = Math.PI / 2;
            dial.position.set(-0.17, 0, 0.02);
            schoolWatch.add(dial);
        
            const handH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.015, 0.045, 0.014)), darkFeatureMat);
            handH.position.set(-0.198, 0.016, 0.02);
            schoolWatch.add(handH);
        
            const handM = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.015, 0.014, 0.052)), crimsonClothMat);
            handM.position.set(-0.198, 0, 0.04);
            schoolWatch.add(handM);
          }
          leftArmPivot.add(schoolWatch);
        return schoolWatch;
      }
      case "digital_sport_watch": {
          const digitalSportWatch = new THREE.Group();
          digitalSportWatch.position.set(0, -0.73, 0);
          {
            const sportStrapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.68, metalness: 0.08 }));
            const sportBezelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38, metalness: 0.25 }));
            const digitalScreenMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x020617,
                roughness: 0.2,
                metalness: 0.15,
              })
            );
            const cyanDigitMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x38bdf8,
                emissive: 0x0ea5e9,
                emissiveIntensity: 0.85,
                roughness: 0.25,
              })
            );
        
            const strap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.31, 0.09, 0.355)), sportStrapMat));
            digitalSportWatch.add(strap);
        
            const bezel = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.145, 0.165)), sportBezelMat));
            bezel.position.set(-0.165, 0, 0.015);
            digitalSportWatch.add(bezel);
        
            const screen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.058, 0.105, 0.125)), digitalScreenMat);
            screen.position.set(-0.168, 0, 0.015);
            digitalSportWatch.add(screen);
        
            const digitBar1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.036, 0.085)), cyanDigitMat);
            digitBar1.position.set(-0.198, 0.015, 0.015);
            digitalSportWatch.add(digitBar1);
        
            const digitBar2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.014, 0.055)), cyanDigitMat);
            digitBar2.position.set(-0.198, -0.025, 0.015);
            digitalSportWatch.add(digitBar2);
        
            const pusherTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.026, 0.025)), silverMetalMat);
            pusherTop.position.set(-0.165, 0.04, 0.102);
            digitalSportWatch.add(pusherTop);
        
            const pusherBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.026, 0.025)), silverMetalMat);
            pusherBot.position.set(-0.165, -0.04, 0.102);
            digitalSportWatch.add(pusherBot);
          }
          leftArmPivot.add(digitalSportWatch);
        return digitalSportWatch;
      }
      case "silver_national_watch": {
          const silverNationalWatch = new THREE.Group();
          silverNationalWatch.position.set(0, -0.73, 0);
          {
            const strap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.315, 0.082, 0.355)), navyClothMat));
            silverNationalWatch.add(strap);
        
            const casing = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.098, 0.098, 0.045, 18)), silverMetalMat));
            casing.rotation.z = Math.PI / 2;
            casing.position.set(-0.165, 0, 0.02);
            silverNationalWatch.add(casing);
        
            const dial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.076, 0.076, 0.05, 18)), crispWhiteMat);
            dial.rotation.z = Math.PI / 2;
            dial.position.set(-0.17, 0, 0.02);
            silverNationalWatch.add(dial);
        
            const handH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.045, 0.012)), navyClothMat);
            handH.position.set(-0.198, 0.018, 0.02);
            silverNationalWatch.add(handH);
        
            const handM = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.012, 0.05)), goldMetalMat);
            handM.position.set(-0.198, 0, 0.038);
            silverNationalWatch.add(handM);
        
            const crown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.028, 8)), silverMetalMat);
            crown.rotation.x = Math.PI / 2;
            crown.position.set(-0.168, 0, 0.12);
            silverNationalWatch.add(crown);
          }
          leftArmPivot.add(silverNationalWatch);
        return silverNationalWatch;
      }
      case "smart_student_watch": {
          const smartStudentWatch = new THREE.Group();
          smartStudentWatch.position.set(0, -0.73, 0);
          {
            const smartStrapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.56, metalness: 0.12 }));
            const smartBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.72 }));
            const smartGlassMat = trackMat(
              new THREE.MeshPhysicalMaterial({
                color: 0x0f172a,
                roughness: 0.12,
                metalness: 0.2,
                clearcoat: 1.0,
              })
            );
            const smartGlowIndigo = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x818cf8,
                emissive: 0x6366f1,
                emissiveIntensity: 0.9,
                roughness: 0.2,
              })
            );
            const smartGlowMint = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x34d399,
                emissive: 0x10b981,
                emissiveIntensity: 0.85,
                roughness: 0.2,
              })
            );
        
            const strap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.312, 0.088, 0.355)), smartStrapMat));
            smartStudentWatch.add(strap);
        
            const caseBody = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.145, 0.145)), smartBodyMat));
            caseBody.position.set(-0.164, 0, 0.015);
            smartStudentWatch.add(caseBody);
        
            const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.054, 0.12, 0.12)), smartGlassMat);
            glass.position.set(-0.168, 0, 0.015);
            smartStudentWatch.add(glass);
        
            const ringTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.032, 0.072)), smartGlowIndigo);
            ringTop.position.set(-0.197, 0.024, 0.015);
            smartStudentWatch.add(ringTop);
        
            const ringBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.018, 0.056)), smartGlowMint);
            ringBot.position.set(-0.197, -0.024, 0.015);
            smartStudentWatch.add(ringBot);
        
            const sideBtn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.024, 8)), silverMetalMat);
            sideBtn.rotation.x = Math.PI / 2;
            sideBtn.position.set(-0.164, 0.02, 0.095);
            smartStudentWatch.add(sideBtn);
          }
          leftArmPivot.add(smartStudentWatch);
        return smartStudentWatch;
      }
      case "gold_academic_watch": {
          const goldAcademicWatch = new THREE.Group();
          goldAcademicWatch.position.set(0, -0.73, 0);
          {
            const strap = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.315, 0.084, 0.355)), goldDeepMat));
            goldAcademicWatch.add(strap);
        
            [-0.08, 0.08].forEach((lz) => {
              const linkAccent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.322, 0.088, 0.045)), goldMetalMat);
              linkAccent.position.set(0, 0, lz);
              goldAcademicWatch.add(linkAccent);
            });
        
            const casing = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.102, 0.102, 0.048, 18)), goldMetalMat));
            casing.rotation.z = Math.PI / 2;
            casing.position.set(-0.165, 0, 0.02);
            goldAcademicWatch.add(casing);
        
            const dial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.078, 0.078, 0.054, 18)), crispWhiteMat);
            dial.rotation.z = Math.PI / 2;
            dial.position.set(-0.17, 0, 0.02);
            goldAcademicWatch.add(dial);
        
            const handH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.044, 0.012)), goldDeepMat);
            handH.position.set(-0.199, 0.018, 0.02);
            goldAcademicWatch.add(handH);
        
            const handM = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.012, 0.05)), darkFeatureMat);
            handM.position.set(-0.199, 0, 0.038);
            goldAcademicWatch.add(handM);
          }
          leftArmPivot.add(goldAcademicWatch);
        return goldAcademicWatch;
      }
      case "honor_medal": {
          const honorMedal = new THREE.Group();
          honorMedal.position.set(0, 1.56, 0.285);
          {
            const ribbonL = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.32, 0.025)), crimsonClothMat));
            ribbonL.position.set(-0.085, 0.14, -0.008);
            ribbonL.rotation.z = 0.38;
            honorMedal.add(ribbonL);
        
            const ribbonR = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.32, 0.025)), navyClothMat));
            ribbonR.position.set(0.085, 0.14, -0.008);
            ribbonR.rotation.z = -0.38;
            honorMedal.add(ribbonR);
        
            const disc = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.036, 20)), goldMetalMat));
            disc.rotation.x = Math.PI / 2;
            disc.position.set(0, -0.04, 0.012);
            honorMedal.add(disc);
        
            const bezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.115, 0.018, 8, 22)), goldDeepMat);
            bezel.position.set(0, -0.04, 0.022);
            honorMedal.add(bezel);
        
            const starGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.055, 0)), crispWhiteMat);
            starGem.scale.set(1, 1, 0.4);
            starGem.position.set(0, -0.04, 0.035);
            honorMedal.add(starGem);
          }
          bodyGroup.add(honorMedal);
        return honorMedal;
      }
      case "bronze_effort_medal": {
          const bronzeEffortMedal = new THREE.Group();
          bronzeEffortMedal.position.set(0, 1.56, 0.285);
          {
            const bronzeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.28, metalness: 0.78 }));
            const bronzeRimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.36, metalness: 0.7 }));
            const greenRibbonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.5, metalness: 0.04 }));
            const amberRibbonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5, metalness: 0.04 }));
        
            const ribbonL = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.31, 0.025)), amberRibbonMat));
            ribbonL.position.set(-0.085, 0.14, -0.008);
            ribbonL.rotation.z = 0.38;
            bronzeEffortMedal.add(ribbonL);
        
            const ribbonR = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.31, 0.025)), greenRibbonMat));
            ribbonR.position.set(0.085, 0.14, -0.008);
            ribbonR.rotation.z = -0.38;
            bronzeEffortMedal.add(ribbonR);
        
            const disc = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.034, 18)), bronzeMat));
            disc.rotation.x = Math.PI / 2;
            disc.position.set(0, -0.04, 0.012);
            bronzeEffortMedal.add(disc);
        
            const bezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.016, 8, 20)), bronzeRimMat);
            bezel.position.set(0, -0.04, 0.022);
            bronzeEffortMedal.add(bezel);
        
            const centerGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.048, 0)), goldMetalMat);
            centerGem.scale.set(1, 1, 0.42);
            centerGem.position.set(0, -0.04, 0.034);
            bronzeEffortMedal.add(centerGem);
          }
          bodyGroup.add(bronzeEffortMedal);
        return bronzeEffortMedal;
      }
      case "silver_olympiad_medal": {
          const silverOlympiadMedal = new THREE.Group();
          silverOlympiadMedal.position.set(0, 1.56, 0.285);
          {
            const olympicBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.46, metalness: 0.06 }));
        
            const ribbonL = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.31, 0.025)), olympicBlueMat));
            ribbonL.position.set(-0.085, 0.14, -0.008);
            ribbonL.rotation.z = 0.38;
            silverOlympiadMedal.add(ribbonL);
        
            const ribbonR = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.31, 0.025)), crispWhiteMat));
            ribbonR.position.set(0.085, 0.14, -0.008);
            ribbonR.rotation.z = -0.38;
            silverOlympiadMedal.add(ribbonR);
        
            const disc = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.036, 20)), silverMetalMat));
            disc.rotation.x = Math.PI / 2;
            disc.position.set(0, -0.04, 0.012);
            silverOlympiadMedal.add(disc);
        
            const bezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.115, 0.017, 8, 22)), olympicBlueMat);
            bezel.position.set(0, -0.04, 0.022);
            silverOlympiadMedal.add(bezel);
        
            const starGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.052, 0)), goldMetalMat);
            starGem.scale.set(1, 1, 0.42);
            starGem.position.set(0, -0.04, 0.035);
            silverOlympiadMedal.add(starGem);
          }
          bodyGroup.add(silverOlympiadMedal);
        return silverOlympiadMedal;
      }
      case "diamond_honor_order": {
          const diamondHonorOrder = new THREE.Group();
          diamondHonorOrder.position.set(0, 1.56, 0.285);
          {
            const skyRibbonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4, metalness: 0.08 }));
            const diamondCrystalMat = trackMat(
              new THREE.MeshPhysicalMaterial({
                color: 0x7dd3fc,
                emissive: 0x0284c7,
                emissiveIntensity: 0.72,
                roughness: 0.1,
                metalness: 0.2,
                clearcoat: 1.0,
              })
            );
        
            const ribbonL = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.072, 0.32, 0.025)), skyRibbonMat));
            ribbonL.position.set(-0.085, 0.14, -0.008);
            ribbonL.rotation.z = 0.38;
            diamondHonorOrder.add(ribbonL);
        
            const ribbonR = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.072, 0.32, 0.025)), goldMetalMat));
            ribbonR.position.set(0.085, 0.14, -0.008);
            ribbonR.rotation.z = -0.38;
            diamondHonorOrder.add(ribbonR);
        
            // Octagonal gold star-order frame + blue inner octagon
            const octFrame = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.125, 0.038, 8)), goldMetalMat));
            octFrame.rotation.x = Math.PI / 2;
            octFrame.position.set(0, -0.04, 0.012);
            diamondHonorOrder.add(octFrame);
        
            const blueInnerPlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.042, 8)), getRoyalBlueMat());
            blueInnerPlate.rotation.x = Math.PI / 2;
            blueInnerPlate.position.set(0, -0.04, 0.015);
            diamondHonorOrder.add(blueInnerPlate);
        
            const crystalCenter = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.068, 0)), diamondCrystalMat);
            crystalCenter.scale.set(1, 1, 0.55);
            crystalCenter.position.set(0, -0.04, 0.038);
            diamondHonorOrder.add(crystalCenter);
          }
          bodyGroup.add(diamondHonorOrder);
        return diamondHonorOrder;
      }
      case "scholar_book": {
          const scholarBook = new THREE.Group();
          scholarBook.position.set(0.03, -0.84, 0.22);
          scholarBook.rotation.x = 0.28;
          scholarBook.rotation.z = -0.12;
          {
            const bookCoverMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.45, metalness: 0.1 }));
            const bookSpineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.5, metalness: 0.1 }));
            const bookPagesMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85, metalness: 0.0 }));
        
            const cover = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.42, 0.34)), bookCoverMat));
            scholarBook.add(cover);
        
            const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.138, 0.425, 0.07)), bookSpineMat);
            spine.position.set(0, 0, -0.14);
            scholarBook.add(spine);
        
            const pages = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.38, 0.3)), bookPagesMat);
            pages.position.set(0, 0, 0.024);
            scholarBook.add(pages);
        
            const goldBandTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.045, 0.35)), goldMetalMat);
            goldBandTop.position.set(0, 0.13, 0);
            scholarBook.add(goldBandTop);
        
            const goldEmblem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.145, 0.1, 0.1)), goldMetalMat);
            goldEmblem.position.set(0, -0.02, 0);
            scholarBook.add(goldEmblem);
        
            const greenCenter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.056, 0.056)), bookCoverMat);
            greenCenter.position.set(0, -0.02, 0);
            scholarBook.add(greenCenter);
          }
          rightArmPivot.add(scholarBook);
        return scholarBook;
      }
      case "math_drawing_folder": {
          const mathDrawingFolder = new THREE.Group();
          mathDrawingFolder.position.set(0.03, -0.84, 0.22);
          mathDrawingFolder.rotation.x = 0.28;
          mathDrawingFolder.rotation.z = -0.12;
          {
            const folderBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.46, metalness: 0.08 }));
            const rulerYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.12 }));
        
            const folderBody = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.42, 0.34)), folderBlueMat));
            mathDrawingFolder.add(folderBody);
        
            const whiteLabel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.092, 0.1, 0.18)), crispWhiteMat);
            whiteLabel.position.set(0, 0.04, 0.02);
            mathDrawingFolder.add(whiteLabel);
        
            const snapClasp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.055, 0.06)), silverMetalMat);
            snapClasp.position.set(0, -0.06, 0.14);
            mathDrawingFolder.add(snapClasp);
        
            // Protruding yellow ruler edge from top of folder
            const ruler = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.028, 0.13, 0.37)), rulerYellowMat));
            ruler.position.set(0, 0.21, -0.01);
            mathDrawingFolder.add(ruler);
        
            [-0.1, 0, 0.1].forEach((tz) => {
              const tick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.035, 0.014)), darkFeatureMat);
              tick.position.set(0, 0.25, tz);
              mathDrawingFolder.add(tick);
            });
          }
          rightArmPivot.add(mathDrawingFolder);
        return mathDrawingFolder;
      }
      case "english_dictionary_book": {
          const englishDictionaryBook = new THREE.Group();
          englishDictionaryBook.position.set(0.03, -0.84, 0.22);
          englishDictionaryBook.rotation.x = 0.28;
          englishDictionaryBook.rotation.z = -0.12;
          {
            const dictRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.46, metalness: 0.08 }));
            const dictPagesMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85, metalness: 0.0 }));
        
            const cover = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.135, 0.42, 0.34)), dictRedMat));
            englishDictionaryBook.add(cover);
        
            const navySpine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.145, 0.43, 0.08)), navyClothMat);
            navySpine.position.set(0, 0, -0.135);
            englishDictionaryBook.add(navySpine);
        
            const pages = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.105, 0.38, 0.295)), dictPagesMat);
            pages.position.set(0, 0, 0.024);
            englishDictionaryBook.add(pages);
        
            const badgePlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.146, 0.11, 0.15)), crispWhiteMat);
            badgePlate.position.set(0, 0.04, 0.02);
            englishDictionaryBook.add(badgePlate);
        
            const goldStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.146, 0.035, 0.345)), goldMetalMat);
            goldStripe.position.set(0, -0.11, 0);
            englishDictionaryBook.add(goldStripe);
          }
          rightArmPivot.add(englishDictionaryBook);
        return englishDictionaryBook;
      }
      case "encyclopedia_book": {
          const encyclopediaBook = new THREE.Group();
          encyclopediaBook.position.set(0.03, -0.84, 0.22);
          encyclopediaBook.rotation.x = 0.28;
          encyclopediaBook.rotation.z = -0.12;
          {
            const encBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.12 }));
            const encPagesMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.85, metalness: 0.0 }));
        
            const cover = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.165, 0.44, 0.36)), encBlueMat));
            encyclopediaBook.add(cover);
        
            const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.174, 0.445, 0.075)), navyClothMat);
            spine.position.set(0, 0, -0.145);
            encyclopediaBook.add(spine);
        
            const pages = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.135, 0.4, 0.32)), encPagesMat);
            pages.position.set(0, 0, 0.024);
            encyclopediaBook.add(pages);
        
            [-0.14, 0.14].forEach((by) => {
              const goldBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.175, 0.036, 0.37)), goldMetalMat);
              goldBand.position.set(0, by, 0);
              encyclopediaBook.add(goldBand);
            });
        
            [-0.078, 0.078].forEach((mx) => {
              const medallion = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.068, 0)), goldMetalMat);
              medallion.scale.set(0.42, 1, 1);
              medallion.position.set(mx, 0, 0);
              encyclopediaBook.add(medallion);
            });
          }
          rightArmPivot.add(encyclopediaBook);
        return encyclopediaBook;
      }
      case "navoiy_literature_book": {
          const navoiyLiteratureBook = new THREE.Group();
          navoiyLiteratureBook.position.set(0.03, -0.84, 0.22);
          navoiyLiteratureBook.rotation.x = 0.28;
          navoiyLiteratureBook.rotation.z = -0.12;
          {
            const litGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.4, metalness: 0.14 }));
            const litPagesMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.85, metalness: 0.0 }));
        
            const cover = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.135, 0.43, 0.35)), litGreenMat));
            navoiyLiteratureBook.add(cover);
        
            const pages = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.105, 0.39, 0.31)), litPagesMat);
            pages.position.set(0, 0, 0.024);
            navoiyLiteratureBook.add(pages);
        
            const goldBorder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.142, 0.35, 0.27)), goldMetalMat);
            navoiyLiteratureBook.add(goldBorder);
        
            const innerGreenPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.146, 0.29, 0.21)), litGreenMat);
            navoiyLiteratureBook.add(innerGreenPanel);
        
            const centerMedallion = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.152, 8)), goldMetalMat);
            centerMedallion.rotation.z = Math.PI / 2;
            navoiyLiteratureBook.add(centerMedallion);
        
            [-0.078, 0.078].forEach((rx) => {
              const rubyDot = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.032, 0)), crimsonClothMat);
              rubyDot.position.set(rx, 0, 0);
              navoiyLiteratureBook.add(rubyDot);
            });
          }
          rightArmPivot.add(navoiyLiteratureBook);
        return navoiyLiteratureBook;
      }
      case "student_tablet": {
          const studentTablet = new THREE.Group();
          studentTablet.position.set(0.03, -0.84, 0.22);
          studentTablet.rotation.x = 0.28;
          studentTablet.rotation.z = -0.12;
          {
            const bezelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.68 }));
            const screenMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0x0ea5e9,
                emissive: 0x0284c7,
                emissiveIntensity: 0.55,
                roughness: 0.14,
                metalness: 0.18,
              })
            );
            const uiTileMat = trackMat(
              new THREE.MeshStandardMaterial({
                color: 0xe0f2fe,
                emissive: 0x7dd3fc,
                emissiveIntensity: 0.35,
                roughness: 0.25,
              })
            );
        
            const rim = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.038, 0.43, 0.33)), silverMetalMat));
            studentTablet.add(rim);
        
            const chassis = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 0.415, 0.315)), bezelMat));
            studentTablet.add(chassis);
        
            const screen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.35, 0.255)), screenMat);
            studentTablet.add(screen);
        
            const uiBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.054, 0.05, 0.19)), uiTileMat);
            uiBar.position.set(0, 0.1, 0);
            studentTablet.add(uiBar);
        
            const uiCard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.054, 0.12, 0.19)), uiTileMat);
            uiCard.position.set(0, -0.04, 0);
            studentTablet.add(uiCard);
          }
          rightArmPivot.add(studentTablet);
        return studentTablet;
      }
      case "junior_silver_trophy": {
          const juniorSilverTrophy = new THREE.Group();
          juniorSilverTrophy.position.set(-0.06, -0.86, 0.22);
          juniorSilverTrophy.rotation.x = 0.3;
          juniorSilverTrophy.rotation.z = 0.18;
          juniorSilverTrophy.scale.setScalar(1.5);
          {
            const trophySilverMat = trackMat(
              new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 })
            );
            const base = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.065, 0.15)), darkFeatureMat));
            base.position.y = 0.032;
            juniorSilverTrophy.add(base);
        
            const plaque = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.034, 0.02)), trophySilverMat);
            plaque.position.set(0, 0.032, 0.076);
            juniorSilverTrophy.add(plaque);
        
            const stem = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.052, 0.09, 14)), trophySilverMat));
            stem.position.y = 0.105;
            juniorSilverTrophy.add(stem);
        
            const cupBowl = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.108, 0.048, 0.145, 18)), trophySilverMat));
            cupBowl.position.y = 0.22;
            juniorSilverTrophy.add(cupBowl);
        
            const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.105, 0.014, 8, 20)), trophySilverMat);
            rim.rotation.x = Math.PI / 2;
            rim.position.y = 0.292;
            juniorSilverTrophy.add(rim);
        
            const hollow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.088, 0.012, 16)), darkFeatureMat);
            hollow.position.y = 0.291;
            juniorSilverTrophy.add(hollow);
        
            [-1, 1].forEach((side) => {
              const handle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.048, 0.014, 8, 14, Math.PI)), trophySilverMat);
              handle.position.set(side * 0.095, 0.23, 0);
              handle.rotation.z = side < 0 ? Math.PI / 2 : -Math.PI / 2;
              juniorSilverTrophy.add(handle);
            });
          }
          leftArmPivot.add(juniorSilverTrophy);
        return juniorSilverTrophy;
      }
      case "champion_gold_trophy": {
          const championGoldTrophy = new THREE.Group();
          championGoldTrophy.position.set(-0.06, -0.86, 0.22);
          championGoldTrophy.rotation.x = 0.3;
          championGoldTrophy.rotation.z = 0.18;
          championGoldTrophy.scale.setScalar(1.5);
          {
            const walnutMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.42, metalness: 0.15 }));
            const trophyGoldMat = trackMat(
              new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.15, metalness: 0.9 })
            );
        
            const base = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.165, 0.075, 0.165)), walnutMat));
            base.position.y = 0.037;
            championGoldTrophy.add(base);
        
            const plaque = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.038, 0.02)), trophyGoldMat);
            plaque.position.set(0, 0.037, 0.084);
            championGoldTrophy.add(plaque);
        
            const stem = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.058, 0.1, 14)), goldDeepMat));
            stem.position.y = 0.12;
            championGoldTrophy.add(stem);
        
            const cupBowl = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.122, 0.052, 0.165, 18)), trophyGoldMat));
            cupBowl.position.y = 0.248;
            championGoldTrophy.add(cupBowl);
        
            const bowlStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.038, 0)), crispWhiteMat);
            bowlStar.scale.set(1, 1.15, 0.45);
            bowlStar.position.set(0, 0.255, 0.098);
            championGoldTrophy.add(bowlStar);
        
            const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.118, 0.016, 8, 20)), trophyGoldMat);
            rim.rotation.x = Math.PI / 2;
            rim.position.y = 0.33;
            championGoldTrophy.add(rim);
        
            const hollow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.098, 0.098, 0.012, 16)), goldDeepMat);
            hollow.position.y = 0.329;
            championGoldTrophy.add(hollow);
        
            const topperStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.042, 0)), trophyGoldMat);
            topperStar.position.y = 0.375;
            championGoldTrophy.add(topperStar);
        
            [-1, 1].forEach((side) => {
              const handle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.055, 0.016, 8, 16, Math.PI)), trophyGoldMat);
              handle.position.set(side * 0.106, 0.258, 0);
              handle.rotation.z = side < 0 ? Math.PI / 2 : -Math.PI / 2;
              championGoldTrophy.add(handle);
            });
          }
          leftArmPivot.add(championGoldTrophy);
        return championGoldTrophy;
      }
      case "scholar_glasses": {
          const scholarGlasses = new THREE.Group();
          scholarGlasses.position.set(0, 0.44, 0.365);
          {
            const frameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.24, metalness: 0.75 }));
            const studentLensMat = trackMat(
              new THREE.MeshPhysicalMaterial({
                color: 0xe0f2fe,
                roughness: 0.08,
                metalness: 0.1,
                transparent: true,
                opacity: 0.28,
              })
            );
        
            [-0.155, 0.155].forEach((gx) => {
              const lens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.185, 0.125, 0.016)), studentLensMat);
              lens.position.set(gx, 0, 0);
              scholarGlasses.add(lens);
        
              const topRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.215, 0.025, 0.028)), frameMat);
              topRim.position.set(gx, 0.068, 0);
              scholarGlasses.add(topRim);
        
              const botRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.215, 0.022, 0.028)), frameMat);
              botRim.position.set(gx, -0.068, 0);
              scholarGlasses.add(botRim);
        
              const outerRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.136, 0.028)), frameMat);
              outerRim.position.set(gx + (gx < 0 ? -0.105 : 0.105), 0, 0);
              scholarGlasses.add(outerRim);
        
              const innerRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.136, 0.028)), frameMat);
              innerRim.position.set(gx + (gx < 0 ? 0.105 : -0.105), 0, 0);
              scholarGlasses.add(innerRim);
            });
        
            const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.024, 0.028)), frameMat);
            bridge.position.set(0, 0.02, 0);
            scholarGlasses.add(bridge);
        
            // Subtle side temple arms along head sides
            [-1, 1].forEach((side) => {
              const temple = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.022, 0.3)), frameMat);
              temple.position.set(side * 0.352, 0.03, -0.145);
              scholarGlasses.add(temple);
            });
          }
          headGroup.add(scholarGlasses);
        return scholarGlasses;
      }
    }
  };

  const ensureShopItemGroup = (itemId: ShopItemId): THREE.Group => {
    const existing = builtItems.get(itemId);
    if (existing) return existing;
    const built = buildShopItemGroup(itemId);
    built.visible = false;
    builtItems.set(itemId, built);
    return built;
  };

  const setItemVisible = (itemId: ShopItemId, shouldShow: boolean): boolean => {
    if (!shouldShow) {
      const existing = builtItems.get(itemId);
      if (existing) existing.visible = false;
      return false;
    }
    const group = ensureShopItemGroup(itemId);
    group.visible = true;
    return true;
  };

  const isItemVisible = (itemId: ShopItemId): boolean => Boolean(builtItems.get(itemId)?.visible);

  // =========================================================================
  // CARRIED 3D TRASH IN RIGHT HAND + OVERHEAD CARRY INDICATOR SPRITE
  // =========================================================================
  const heldTrashGroup = new THREE.Group();
  heldTrashGroup.position.set(0.02, -0.86, 0.24);
  heldTrashGroup.visible = false;

  const heldPaperGroup = new THREE.Group();
  {
    const pLight = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.02 }));
    const pShade = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.86, metalness: 0.02 }));
    const w1 = enableShadows(new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.16, 0)), pLight));
    w1.scale.set(1.08, 0.85, 0.95);
    heldPaperGroup.add(w1);
    const w2 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.11, 0)), pShade);
    w2.position.set(0.09, 0.04, 0.06);
    heldPaperGroup.add(w2);
    const w3 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.09, 0)), pLight);
    w3.position.set(-0.08, -0.04, -0.05);
    heldPaperGroup.add(w3);
  }
  heldTrashGroup.add(heldPaperGroup);

  const heldJuiceGroup = new THREE.Group();
  {
    const jBody = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.04 }));
    const jBand = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55, metalness: 0.02 }));
    const box = enableShadows(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.3, 0.14)), jBody));
    heldJuiceGroup.add(box);
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.21, 0.11, 0.15)), jBand);
    heldJuiceGroup.add(band);
    const straw = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 6)), crispWhiteMat);
    straw.position.set(0.04, 0.2, 0);
    heldJuiceGroup.add(straw);
  }
  heldTrashGroup.add(heldJuiceGroup);

  const heldBottleGroup = new THREE.Group();
  {
    const bBody = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        roughness: 0.18,
        metalness: 0.1,
        transparent: true,
        opacity: 0.88,
      })
    );
    const bCap = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.15 }));
    const bLabel = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.42, metalness: 0.05 }));
    const cyl = enableShadows(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10)), bBody));
    heldBottleGroup.add(cyl);
    const lbl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.094, 0.094, 0.12, 10)), bLabel);
    heldBottleGroup.add(lbl);
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.09, 0.1, 10)), bBody);
    neck.position.y = 0.22;
    heldBottleGroup.add(neck);
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.046, 0.046, 0.05, 10)), bCap);
    cap.position.y = 0.29;
    heldBottleGroup.add(cap);
  }
  heldTrashGroup.add(heldBottleGroup);

  rightArmPivot.add(heldTrashGroup);

  // Floating 3D overhead indicator badge when carrying trash: vector bin icon + "Axlat qutisiga olib boring"
  let carryBadgeSprite: THREE.Sprite | null = null;
  if (!isTeacher) {
    const badgeTex = getSharedAvatarTexture("carryBadge", createSharedCarryBadgeTexture);

    const badgeMat = trackMat(
      new THREE.SpriteMaterial({
        map: badgeTex,
        transparent: true,
        depthTest: false,
      })
    );
    carryBadgeSprite = new THREE.Sprite(badgeMat);
    carryBadgeSprite.scale.set(2.55, 0.56, 1);
    carryBadgeSprite.position.set(0, 3.25, 0);
    carryBadgeSprite.visible = false;
    carryBadgeSprite.renderOrder = 25;
    root.add(carryBadgeSprite);
  }

  let heldTrashKind: TrashKind | null = null;
  let gymWearActive = false;
  let activeEmote: AvatarEmote | null = null;
  let emoteElapsed = 0;
  let emoteDuration = 2.8;
  let seatedActive = false;
  let seatedTopY = 0.56;
  let seatedAtTable = false;

  // Ground contact shadow disc
  const shadowTex = getSharedAvatarTexture("contactShadow", createContactShadowTexture);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  const shadowDisc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.55, 1.55)), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;
  root.add(shadowDisc);

  const syncBackpackVisibility = () => {
    const showBags = !gymWearActive && !seatedActive;
    const eq = currentEquipped;
    setItemVisible("basic_backpack", showBags && eq.bag === "basic_backpack");
    setItemVisible("classic_satchel", showBags && eq.bag === "classic_satchel");
    setItemVisible("gold_backpack", showBags && eq.bag === "gold_backpack");
    setItemVisible("eco_green_backpack", showBags && eq.bag === "eco_green_backpack");
    setItemVisible("floral_pink_backpack", showBags && eq.bag === "floral_pink_backpack");
    setItemVisible("sport_gym_bag", showBags && eq.bag === "sport_gym_bag");
    setItemVisible("xon_atlas_backpack", showBags && eq.bag === "xon_atlas_backpack");
    setItemVisible("adras_blue_backpack", showBags && eq.bag === "adras_blue_backpack");
    setItemVisible("math_cube_backpack", showBags && eq.bag === "math_cube_backpack");
    setItemVisible("cosmos_star_backpack", showBags && eq.bag === "cosmos_star_backpack");
    setItemVisible("chess_logic_satchel", showBags && eq.bag === "chess_logic_satchel");
    setItemVisible("velvet_zardozi_bag", showBags && eq.bag === "velvet_zardozi_bag");
    setItemVisible("emerald_gem_bag", showBags && eq.bag === "emerald_gem_bag");
    setItemVisible("rainbow_holo_bag", showBags && eq.bag === "rainbow_holo_bag");
    setItemVisible("shimmering_gold_gradient_bag", showBags && eq.bag === "shimmering_gold_gradient_bag");
  };

  const syncHandheldVisibility = () => {
    const hideHandhelds = activeEmote !== null || seatedActive;
    const canShowRightHandheld = !hideHandhelds && !gymWearActive && heldTrashKind === null;
    setItemVisible("scholar_book", canShowRightHandheld && currentEquipped.book === "scholar_book");
    setItemVisible("encyclopedia_book", canShowRightHandheld && currentEquipped.book === "encyclopedia_book");
    setItemVisible("navoiy_literature_book", canShowRightHandheld && currentEquipped.book === "navoiy_literature_book");
    setItemVisible("english_dictionary_book", canShowRightHandheld && currentEquipped.book === "english_dictionary_book");
    setItemVisible("math_drawing_folder", canShowRightHandheld && currentEquipped.book === "math_drawing_folder");
    setItemVisible("student_tablet", canShowRightHandheld && currentEquipped.book === "student_tablet");

    const canShowLeftHandheld = !hideHandhelds && !gymWearActive;
    setItemVisible("champion_gold_trophy", canShowLeftHandheld && currentEquipped.trophy === "champion_gold_trophy");
    setItemVisible("junior_silver_trophy", canShowLeftHandheld && currentEquipped.trophy === "junior_silver_trophy");

    heldTrashGroup.visible = !hideHandhelds && heldTrashKind !== null;
    if (teacherBookGroup) {
      teacherBookGroup.visible = !hideHandhelds && !gymWearActive;
    }
  };

  const syncAppearance = () => {
    const isGirl = currentGender === 'girl' && !isTeacher;
    const isBoy = currentGender === 'boy' && !isTeacher;
    const isFemaleTeacher = isTeacher && currentGender === 'girl';
    const isMaleTeacher = isTeacher && currentGender === 'boy';
    const eq = currentEquipped;

    if (isTeacher) {
      if (isFemaleTeacher) {
        root.scale.set(1.06, 1.15, 1.06);
      } else {
        root.scale.set(1.14, 1.18, 1.14);
      }
    }

    // 1. Strict 3D Gender Safety Guard + Gym Sportswear override
    const isSportActive = gymWearActive || isCoach || (!isTeacher && eq.outfit === 'sport_uniform');

    setItemVisible("white_shirt_tie", !gymWearActive && isBoy && eq.outfit === 'white_shirt_tie');
    setItemVisible("school_vest", !gymWearActive && isBoy && eq.outfit === 'school_vest');
    setItemVisible("formal_blazer", !gymWearActive && isBoy && eq.outfit === 'formal_blazer');
    setItemVisible("boy_beqasam_yaktak", !gymWearActive && isBoy && eq.outfit === 'boy_beqasam_yaktak');
    setItemVisible("boy_adras_vest", !gymWearActive && isBoy && eq.outfit === 'boy_adras_vest');
    setItemVisible("boy_zardozi_kamzul", !gymWearActive && isBoy && eq.outfit === 'boy_zardozi_kamzul');
    setItemVisible("boy_classic_cardigan", !gymWearActive && isBoy && eq.outfit === 'boy_classic_cardigan');
    setItemVisible("boy_bordo_academy", !gymWearActive && isBoy && eq.outfit === 'boy_bordo_academy');
    setItemVisible("boy_green_academy", !gymWearActive && isBoy && eq.outfit === 'boy_green_academy');
    setItemVisible("boy_navruz_royal", !gymWearActive && isBoy && eq.outfit === 'boy_navruz_royal');
    setItemVisible("boy_lab_coat", !gymWearActive && isBoy && eq.outfit === 'boy_lab_coat');

    setItemVisible("girl_blouse_skirt", !gymWearActive && isGirl && eq.outfit === 'girl_blouse_skirt');
    setItemVisible("girl_vest_skirt", !gymWearActive && isGirl && eq.outfit === 'girl_vest_skirt');
    setItemVisible("girl_apron_uniform", !gymWearActive && isGirl && eq.outfit === 'girl_apron_uniform');
    setItemVisible("girl_xon_atlas", !gymWearActive && isGirl && eq.outfit === 'girl_xon_atlas');
    setItemVisible("girl_adras_vest", !gymWearActive && isGirl && eq.outfit === 'girl_adras_vest');
    setItemVisible("girl_zardozi_kamzul", !gymWearActive && isGirl && eq.outfit === 'girl_zardozi_kamzul');
    setItemVisible("girl_classic_cardigan", !gymWearActive && isGirl && eq.outfit === 'girl_classic_cardigan');
    setItemVisible("girl_navruz_royal", !gymWearActive && isGirl && eq.outfit === 'girl_navruz_royal');
    setItemVisible("girl_bordo_academy", !gymWearActive && isGirl && eq.outfit === 'girl_bordo_academy');
    setItemVisible("girl_spring_sarafan", !gymWearActive && isGirl && eq.outfit === 'girl_spring_sarafan');
    setItemVisible("girl_lab_coat", !gymWearActive && isGirl && eq.outfit === 'girl_lab_coat');

    setItemVisible("sport_uniform", isSportActive);
    setItemVisible("ceremonial_uniform", !gymWearActive && !isTeacher && eq.outfit === 'ceremonial_uniform');

    if (isTeacher) {
      maleTeacherOutfitGroup.visible = isMaleTeacher && !isCoach;
      femaleTeacherOutfitGroup.visible = isFemaleTeacher && !isCoach;
      femaleTeacherLowerGroup.visible = isFemaleTeacher && !isCoach;
      femaleTeacherHairGroup.visible = isFemaleTeacher;
      femaleTeacherHeadAccents.visible = isFemaleTeacher;
    }

    // 2. Toggle base boy/girl 3D hair & skirt/pants silhouettes
    const girlHasCustomSkirt =
      isItemVisible("girl_xon_atlas") || isItemVisible("girl_navruz_royal") || isItemVisible("girl_bordo_academy");
    const girlWearsSkirt = isGirl && !isItemVisible("sport_uniform");
    boyLowerGroup.visible = isBoy && !isItemVisible("sport_uniform");
    girlLowerGroup.visible = girlWearsSkirt;
    girlSkirtGroup.visible = girlWearsSkirt && !girlHasCustomSkirt;
    girlWaistRibbon.visible =
      girlWearsSkirt &&
      !girlHasCustomSkirt &&
      !isItemVisible("girl_apron_uniform") &&
      !isItemVisible("girl_spring_sarafan") &&
      !isItemVisible("girl_lab_coat");

    boyHairGroup.visible = !isGirl && !isFemaleTeacher;
    girlHairGroup.visible = isGirl;

    // Hide base shirt collar when custom stand-collar outfits are worn
    collar.visible =
      (isTeacher && !isCoach) ||
      (!isItemVisible("sport_uniform") &&
        !isItemVisible("ceremonial_uniform") &&
        !isItemVisible("boy_beqasam_yaktak") &&
        !isItemVisible("boy_zardozi_kamzul") &&
        !isItemVisible("girl_zardozi_kamzul"));

    // Sport stripes & ceremonial gold cuffs
    leftLeg.sportStripe.visible = isItemVisible("sport_uniform");
    rightLeg.sportStripe.visible = isItemVisible("sport_uniform");
    leftArm.sportStripe.visible = isItemVisible("sport_uniform");
    rightArm.sportStripe.visible = isItemVisible("sport_uniform");
    leftArm.ceremonialCuff.visible = isItemVisible("ceremonial_uniform");
    rightArm.ceremonialCuff.visible = isItemVisible("ceremonial_uniform");

    if (!isTeacher) {
      pantsMat.color.set(isGirl ? '#F8FAFC' : '#1E3A5F');
      shoeMat.color.set(isGirl ? '#334155' : '#1E293B');
      if (!options.hairColor) {
        hairMat.color.set(isGirl ? '#3B2314' : '#2C221E');
      }
    } else if (isCoach) {
      shirtMat.color.set('#0284C7');
      sleeveMat.color.set('#0284C7');
      pantsMat.color.set('#0F172A');
      shoeMat.color.set('#F8FAFC');
      smileMat.color.set('#7C2D12');
      glassesRimMat.color.set('#0F172A');
    } else if (isFemaleTeacher) {
      shirtMat.color.set(baseShirtHex);
      sleeveMat.color.set(baseShirtHex);
      const skirtBase = new THREE.Color(baseShirtHex).lerp(new THREE.Color('#0F172A'), 0.42);
      const skirtDark = new THREE.Color(baseShirtHex).lerp(new THREE.Color('#0F172A'), 0.58);
      skirtMat.color.copy(skirtBase);
      skirtPleatMat.color.copy(skirtDark);
      skirtHemMat.color.copy(skirtDark);
      waistTrimMat.color.set(baseAccentHex);
      pantsMat.color.set('#334155');
      shoeMat.color.set('#1E293B');
      smileMat.color.set('#BE185D');
      glassesRimMat.color.set('#9D174D');
      leftArm.cuff.visible = false;
      rightArm.cuff.visible = false;
    } else {
      shirtMat.color.set(baseShirtHex);
      sleeveMat.color.set(baseShirtHex);
      pantsMat.color.set('#0F172A');
      shoeMat.color.set('#1E293B');
      smileMat.color.set('#7C2D12');
      glassesRimMat.color.set('#0F172A');
      leftArm.cuff.visible = false;
      rightArm.cuff.visible = false;
    }

    setItemVisible("chust_doppi", !gymWearActive && isBoy && eq.hat === 'chust_doppi');
    setItemVisible("girl_white_bows", isGirl && eq.hat === 'girl_white_bows');
    setItemVisible("iroqi_doppi", !gymWearActive && isGirl && eq.hat === 'iroqi_doppi');
    setItemVisible("scholar_cap", !gymWearActive && !isTeacher && eq.hat === 'scholar_cap');
    setItemVisible("margilon_atlas_doppi", !gymWearActive && isGirl && eq.hat === 'margilon_atlas_doppi');
    setItemVisible("zardozi_bukhara_doppi", !gymWearActive && !isTeacher && eq.hat === 'zardozi_bukhara_doppi');
    setItemVisible("poshsho_doppi", !gymWearActive && isGirl && eq.hat === 'poshsho_doppi');
    setItemVisible("girl_atlas_bows", isGirl && eq.hat === 'girl_atlas_bows');
    setItemVisible("school_sport_cap", !isTeacher && eq.hat === 'school_sport_cap');
    setItemVisible("classic_beret", !gymWearActive && isGirl && eq.hat === 'classic_beret');
    setItemVisible("winter_knit_hat", !gymWearActive && !isTeacher && eq.hat === 'winter_knit_hat');
    setItemVisible("olympiad_crown", !gymWearActive && !isTeacher && eq.hat === 'olympiad_crown');
    setItemVisible("royal_champion_crown", !gymWearActive && !isTeacher && eq.hat === 'royal_champion_crown');
    setItemVisible("tech_visor_headband", !gymWearActive && !isTeacher && eq.hat === 'tech_visor_headband');

    // Hide tiny default colorful ponytail bows when big 3D school bows are equipped
    girlDefaultBowsGroup.visible = isGirl && !isItemVisible("girl_white_bows") && !isItemVisible("girl_atlas_bows");

    syncBackpackVisibility();

    setItemVisible("school_watch", eq.watch === 'school_watch');
    setItemVisible("digital_sport_watch", eq.watch === 'digital_sport_watch');
    setItemVisible("silver_national_watch", eq.watch === 'silver_national_watch');
    setItemVisible("gold_academic_watch", eq.watch === 'gold_academic_watch');
    setItemVisible("smart_student_watch", eq.watch === 'smart_student_watch');

    setItemVisible("honor_medal", !gymWearActive && eq.medal === 'honor_medal');
    setItemVisible("bronze_effort_medal", !gymWearActive && eq.medal === 'bronze_effort_medal');
    setItemVisible("silver_olympiad_medal", !gymWearActive && eq.medal === 'silver_olympiad_medal');
    setItemVisible("diamond_honor_order", !gymWearActive && eq.medal === 'diamond_honor_order');

    syncHandheldVisibility();

    setItemVisible("scholar_glasses", !isTeacher && eq.glasses === 'scholar_glasses');

    // Keep medals cleanly in front of thicker blazer/vest/apron/parade/kamzul/coat layers
    const medalZ =
      isItemVisible("ceremonial_uniform") ||
      isItemVisible("sport_uniform") ||
      isItemVisible("formal_blazer") ||
      isItemVisible("school_vest") ||
      isItemVisible("boy_beqasam_yaktak") ||
      isItemVisible("boy_adras_vest") ||
      isItemVisible("boy_zardozi_kamzul") ||
      isItemVisible("boy_classic_cardigan") ||
      isItemVisible("boy_bordo_academy") ||
      isItemVisible("boy_green_academy") ||
      isItemVisible("boy_navruz_royal") ||
      isItemVisible("boy_lab_coat") ||
      isItemVisible("girl_vest_skirt") ||
      isItemVisible("girl_apron_uniform") ||
      isItemVisible("girl_xon_atlas") ||
      isItemVisible("girl_adras_vest") ||
      isItemVisible("girl_zardozi_kamzul") ||
      isItemVisible("girl_classic_cardigan") ||
      isItemVisible("girl_navruz_royal") ||
      isItemVisible("girl_bordo_academy") ||
      isItemVisible("girl_spring_sarafan") ||
      isItemVisible("girl_lab_coat")
        ? 0.308
        : 0.275;
    const activeMedalIds: ShopItemId[] = ["honor_medal", "bronze_effort_medal", "silver_olympiad_medal", "diamond_honor_order"];
    for (const medalId of activeMedalIds) {
      const mg = builtItems.get(medalId);
      if (mg) mg.position.z = medalZ;
    }

    // 3. Synchronize shirt, sleeve, skirt, pants, and shoe colors with active gender-valid outfit
    if (!isTeacher) {
      if (isItemVisible("sport_uniform")) {
        shirtMat.color.set('#0284C7');
        sleeveMat.color.set('#0284C7');
        pantsMat.color.set('#0F172A');
        shoeMat.color.set('#F8FAFC');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("ceremonial_uniform")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        pantsMat.color.set(isGirl ? '#F8FAFC' : '#0F172A');
        shoeMat.color.set('#0F172A');
        skirtMat.color.set('#0F172A');
        skirtPleatMat.color.set('#1E293B');
        skirtHemMat.color.set('#F59E0B');
        waistTrimMat.color.set('#F59E0B');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("white_shirt_tie") || isItemVisible("school_vest")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("formal_blazer")) {
        shirtMat.color.set('#172554');
        sleeveMat.color.set('#172554');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_beqasam_yaktak")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#059669');
        pantsMat.color.set('#0F172A');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_adras_vest")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        pantsMat.color.set('#0F172A');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_zardozi_kamzul")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#172554');
        pantsMat.color.set('#0F172A');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_classic_cardigan")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#047857');
        pantsMat.color.set('#1E293B');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_bordo_academy")) {
        shirtMat.color.set('#881337');
        sleeveMat.color.set('#881337');
        pantsMat.color.set('#0F172A');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_green_academy")) {
        shirtMat.color.set('#065F46');
        sleeveMat.color.set('#065F46');
        pantsMat.color.set('#475569');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_navruz_royal")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        pantsMat.color.set('#0F172A');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("boy_lab_coat")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        pantsMat.color.set('#1E293B');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_blouse_skirt") || isItemVisible("girl_vest_skirt")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        skirtMat.color.set('#1E3A8A');
        skirtPleatMat.color.set('#172554');
        skirtHemMat.color.set('#172554');
        waistTrimMat.color.set('#1E3A8A');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_apron_uniform")) {
        shirtMat.color.set('#172554');
        sleeveMat.color.set('#172554');
        skirtMat.color.set('#172554');
        skirtPleatMat.color.set('#0F172A');
        skirtHemMat.color.set('#0F172A');
        waistTrimMat.color.set('#FFFFFF');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_xon_atlas")) {
        shirtMat.color.set('#DC2626');
        sleeveMat.color.set('#DC2626');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_adras_vest")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        skirtMat.color.set('#1E3A8A');
        skirtPleatMat.color.set('#172554');
        skirtHemMat.color.set('#172554');
        waistTrimMat.color.set('#0284C7');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_zardozi_kamzul")) {
        shirtMat.color.set('#172554');
        sleeveMat.color.set('#172554');
        skirtMat.color.set('#172554');
        skirtPleatMat.color.set('#0F172A');
        skirtHemMat.color.set('#F59E0B');
        waistTrimMat.color.set('#F59E0B');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_classic_cardigan")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#047857');
        skirtMat.color.set('#0F172A');
        skirtPleatMat.color.set('#064E3B');
        skirtHemMat.color.set('#064E3B');
        waistTrimMat.color.set('#047857');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_navruz_royal")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_bordo_academy")) {
        shirtMat.color.set('#881337');
        sleeveMat.color.set('#881337');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_spring_sarafan")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        skirtMat.color.set('#475569');
        skirtPleatMat.color.set('#334155');
        skirtHemMat.color.set('#334155');
        waistTrimMat.color.set('#475569');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else if (isItemVisible("girl_lab_coat")) {
        shirtMat.color.set('#F8FAFC');
        sleeveMat.color.set('#F8FAFC');
        skirtMat.color.set('#1E3A8A');
        skirtPleatMat.color.set('#172554');
        skirtHemMat.color.set('#172554');
        waistTrimMat.color.set('#1E3A8A');
        leftArm.cuff.visible = true;
        rightArm.cuff.visible = true;
      } else {
        shirtMat.color.set(baseShirtHex);
        sleeveMat.color.set(baseShirtHex);
        const baseSkirt = new THREE.Color(baseShirtHex).lerp(new THREE.Color('#0F172A'), 0.14);
        const pleatTone = new THREE.Color(baseShirtHex).lerp(new THREE.Color('#0F172A'), 0.32);
        skirtMat.color.copy(baseSkirt);
        skirtPleatMat.color.copy(pleatTone);
        skirtHemMat.color.copy(pleatTone);
        waistTrimMat.color.set(baseAccentHex);
        leftArm.cuff.visible = false;
        rightArm.cuff.visible = false;
      }
    }
  };

  const setGymWear = (enabled: boolean) => {
    gymWearActive = enabled;
    syncAppearance();
  };

  syncAppearance();

  let walkPhase = 0;
  let idlePhase = 0;

  const DEFAULT_EMOTE_DURATIONS: Record<AvatarEmote, number> = {
    salom: 2.75,
    qarsak: 2.8,
    quvonch: 2.85,
    milliy_raqs: 3.0,
    urm_warmup: 3.2,
    somersault: 2.2,
    bar_hang: 3.0,
    ladder_climb: 3.0,
    throw_ball: 2.0,
  };

  const triggerEmote = (emote: AvatarEmote, durationSec?: number) => {
    activeEmote = emote;
    emoteElapsed = 0;
    emoteDuration = Math.max(1.2, durationSec ?? DEFAULT_EMOTE_DURATIONS[emote]);
    syncHandheldVisibility();
  };

  const clearEmote = () => {
    if (activeEmote !== null) {
      activeEmote = null;
      emoteElapsed = 0;
      syncHandheldVisibility();
    }
  };

  const isEmoteActive = () => activeEmote !== null;
  const getActiveEmote = (): AvatarEmote | null => activeEmote;

  const setSeated = (seated: boolean, seatTopY = 0.56, isTableSeat = false) => {
    seatedActive = seated;
    if (seated) {
      seatedTopY = seatTopY;
      seatedAtTable = isTableSeat;
      if (activeEmote !== null) {
        activeEmote = null;
        emoteElapsed = 0;
      }
    } else {
      seatedAtTable = false;
    }
    syncBackpackVisibility();
    syncHandheldVisibility();
  };

  const isSeated = () => seatedActive;

  const dampSecondaryAxesToNeutral = (dt: number, speed = 11) => {
    leftArmPivot.rotation.y = THREE.MathUtils.damp(leftArmPivot.rotation.y, 0, speed, dt);
    leftArmPivot.rotation.z = THREE.MathUtils.damp(leftArmPivot.rotation.z, 0, speed, dt);
    rightArmPivot.rotation.y = THREE.MathUtils.damp(rightArmPivot.rotation.y, 0, speed, dt);
    rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0, speed, dt);
    headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0, speed, dt);
    headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, 0, speed, dt);
    bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0, speed, dt);
    bodyGroup.rotation.y = THREE.MathUtils.damp(bodyGroup.rotation.y, 0, speed, dt);
    bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, speed, dt);
  };

  const updateAnimation = (dt: number, speedRatio: number, isAirborne: boolean, yHeight: number) => {
    idlePhase += dt * 3.2;

    // Immediately cancel any active emote when player walks, runs, or jumps
    if ((speedRatio > 0.05 || isAirborne) && activeEmote !== null) {
      activeEmote = null;
      emoteElapsed = 0;
      syncHandheldVisibility();
    }

    const isCarryingTrash = activeEmote === null && heldTrashKind !== null;
    const isHoldingBook =
      isItemVisible('scholar_book') ||
      isItemVisible('encyclopedia_book') ||
      isItemVisible('navoiy_literature_book') ||
      isItemVisible('english_dictionary_book') ||
      isItemVisible('math_drawing_folder') ||
      isItemVisible('student_tablet');
    const isHoldingTrophy =
      isItemVisible('champion_gold_trophy') || isItemVisible('junior_silver_trophy');
    const restRightArmX = isCarryingTrash ? -0.62 : isHoldingBook ? -0.28 : 0;
    const restLeftArmX = isHoldingTrophy ? -0.34 : 0;
    const legSwingScale = girlSkirtGroup.visible
      ? 0.65
      : femaleTeacherLowerGroup.visible
      ? 0.45
      : 1.0;

    if (seatedActive) {
      // Leg pivot is at y = 0.92; upper-leg thickness half-depth is 0.21, so thigh bottom rests flush at (bodyY + 0.71)
      const targetBodyY = seatedTopY - 0.71 + Math.sin(idlePhase * 0.55) * 0.012;
      const seatedLegAngle = girlSkirtGroup.visible ? -1.42 : -Math.PI / 2;
      const armX = seatedAtTable ? -0.65 : -0.44;
      const armZInward = seatedAtTable ? 0.16 : 0.08;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, targetBodyY, 12, dt);
      leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, seatedLegAngle, 12, dt);
      rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, seatedLegAngle, 12, dt);
      leftArmPivot.rotation.x = THREE.MathUtils.damp(
        leftArmPivot.rotation.x,
        armX + Math.sin(idlePhase * 0.55) * 0.02,
        10,
        dt
      );
      rightArmPivot.rotation.x = THREE.MathUtils.damp(
        rightArmPivot.rotation.x,
        armX - Math.sin(idlePhase * 0.55) * 0.02,
        10,
        dt
      );
      leftArmPivot.rotation.z = THREE.MathUtils.damp(leftArmPivot.rotation.z, -armZInward, 10, dt);
      rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, armZInward, 10, dt);
      leftArmPivot.rotation.y = THREE.MathUtils.damp(leftArmPivot.rotation.y, 0.12, 10, dt);
      rightArmPivot.rotation.y = THREE.MathUtils.damp(rightArmPivot.rotation.y, -0.12, 10, dt);
      headGroup.rotation.y = THREE.MathUtils.damp(
        headGroup.rotation.y,
        Math.sin(idlePhase * 0.265) * 0.14,
        6,
        dt
      );
      headGroup.rotation.x = THREE.MathUtils.damp(
        headGroup.rotation.x,
        seatedAtTable ? 0.06 : Math.sin(idlePhase * 0.55) * 0.025,
        8,
        dt
      );
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0, 10, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, seatedAtTable ? 0.06 : -0.04, 10, dt);
      bodyGroup.rotation.y = THREE.MathUtils.damp(bodyGroup.rotation.y, 0, 10, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 10, dt);
    } else if (isAirborne) {
      leftArmPivot.rotation.x = THREE.MathUtils.damp(
        leftArmPivot.rotation.x,
        isHoldingTrophy ? -0.9 : -2.1,
        10,
        dt
      );
      rightArmPivot.rotation.x = THREE.MathUtils.damp(
        rightArmPivot.rotation.x,
        isCarryingTrash ? -0.82 : isHoldingBook ? -0.9 : -2.1,
        10,
        dt
      );
      leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0.38 * legSwingScale, 10, dt);
      rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, -0.35 * legSwingScale, 10, dt);
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 12, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0, 10, dt);
      dampSecondaryAxesToNeutral(dt, 11);
    } else if (speedRatio > 0.05) {
      walkPhase += dt * (8.5 + speedRatio * 4.5);
      const swing = Math.sin(walkPhase) * 0.72 * Math.min(1, speedRatio);
      leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, swing * legSwingScale, 16, dt);
      rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, -swing * legSwingScale, 16, dt);
      leftArmPivot.rotation.x = THREE.MathUtils.damp(
        leftArmPivot.rotation.x,
        isHoldingTrophy ? -0.36 - swing * 0.24 : -swing * 0.82,
        16,
        dt
      );
      rightArmPivot.rotation.x = THREE.MathUtils.damp(
        rightArmPivot.rotation.x,
        isCarryingTrash
          ? -0.64 + swing * 0.22
          : isHoldingBook
          ? -0.32 + swing * 0.28
          : swing * 0.82,
        16,
        dt
      );
      bodyGroup.position.y = THREE.MathUtils.damp(
        bodyGroup.position.y,
        Math.abs(Math.sin(walkPhase)) * 0.075 * Math.min(1, speedRatio),
        16,
        dt
      );
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, Math.sin(walkPhase) * 0.04, 14, dt);
      dampSecondaryAxesToNeutral(dt, 12);
    } else if (activeEmote !== null) {
      emoteElapsed += dt;
      const t = emoteElapsed;
      const remaining = emoteDuration - emoteElapsed;

      if (remaining <= 0) {
        activeEmote = null;
        emoteElapsed = 0;
        syncHandheldVisibility();
      } else if (activeEmote === 'salom') {
        // Polite Uzbek "Assalomu alaykum": right hand over heart, gentle respectful bow (~2s hold), smooth return
        const isReturning = remaining < 0.5;
        const tRightArmX = isReturning ? restRightArmX : -0.96;
        const tRightArmY = isReturning ? 0 : 0.24;
        const tRightArmZ = isReturning ? 0 : -0.68;
        const tLeftArmX = isReturning ? restLeftArmX : 0.05;
        const tLeftArmZ = isReturning ? 0 : 0.06;
        const tHeadX = isReturning ? 0 : 0.3 + Math.sin(t * 2.2) * 0.02;
        const tBodyX = isReturning ? 0 : 0.1;
        const speed = isReturning ? 7.5 : 8.5;

        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, tRightArmX, speed, dt);
        rightArmPivot.rotation.y = THREE.MathUtils.damp(rightArmPivot.rotation.y, tRightArmY, speed, dt);
        rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, tRightArmZ, speed, dt);
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, tLeftArmX, speed, dt);
        leftArmPivot.rotation.y = THREE.MathUtils.damp(leftArmPivot.rotation.y, 0, speed, dt);
        leftArmPivot.rotation.z = THREE.MathUtils.damp(leftArmPivot.rotation.z, tLeftArmZ, speed, dt);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, tHeadX, speed, dt);
        headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, 0, speed, dt);
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0, speed, dt);
        bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, tBodyX, speed, dt);
        bodyGroup.rotation.y = THREE.MathUtils.damp(bodyGroup.rotation.y, 0, speed, dt);
        bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, speed, dt);
        bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, speed, dt);
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0, speed, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, 0, speed, dt);
      } else if (activeEmote === 'qarsak') {
        // Polite, rhythmic applause in front of chest with sinusoidal oscillation
        const isReturning = remaining < 0.38;
        const clapWave = (Math.sin(t * 13.5) + 1) * 0.5;
        const clapIn = 0.2 + clapWave * 0.44;
        const speed = isReturning ? 9 : 16;

        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, isReturning ? restLeftArmX : -1.24, speed, dt);
        leftArmPivot.rotation.y = THREE.MathUtils.damp(leftArmPivot.rotation.y, isReturning ? 0 : -0.25, speed, dt);
        leftArmPivot.rotation.z = THREE.MathUtils.damp(leftArmPivot.rotation.z, isReturning ? 0 : clapIn, speed, dt);

        rightArmPivot.rotation.x = THREE.MathUtils.damp(
          rightArmPivot.rotation.x,
          isReturning ? restRightArmX : -1.24,
          speed,
          dt
        );
        rightArmPivot.rotation.y = THREE.MathUtils.damp(rightArmPivot.rotation.y, isReturning ? 0 : 0.25, speed, dt);
        rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, isReturning ? 0 : -clapIn, speed, dt);

        headGroup.rotation.x = THREE.MathUtils.damp(
          headGroup.rotation.x,
          isReturning ? 0 : Math.sin(t * 6.75) * 0.08,
          10,
          dt
        );
        headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, 0, 10, dt);
        headGroup.rotation.z = THREE.MathUtils.damp(
          headGroup.rotation.z,
          isReturning ? 0 : Math.sin(t * 3.4) * 0.04,
          10,
          dt
        );
        bodyGroup.position.y = THREE.MathUtils.damp(
          bodyGroup.position.y,
          isReturning ? 0 : Math.abs(Math.sin(t * 6.75)) * 0.04,
          12,
          dt
        );
        bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0, 10, dt);
        bodyGroup.rotation.y = THREE.MathUtils.damp(bodyGroup.rotation.y, 0, 10, dt);
        bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 10, dt);
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0, 10, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, 0, 10, dt);
      } else if (activeEmote === 'quvonch') {
        // Joyful success celebration: arms raised high in V, light celebratory hops, affirming nod
        const isReturning = remaining < 0.4;
        const hop = isReturning ? 0 : Math.pow(Math.max(0, Math.sin(t * 6.4)), 1.45) * 0.34;
        const armPulse = Math.sin(t * 9.5) * 0.14;
        const speed = isReturning ? 9 : 13;

        leftArmPivot.rotation.x = THREE.MathUtils.damp(
          leftArmPivot.rotation.x,
          isReturning ? restLeftArmX : -2.72 + armPulse,
          speed,
          dt
        );
        leftArmPivot.rotation.y = THREE.MathUtils.damp(leftArmPivot.rotation.y, 0, speed, dt);
        leftArmPivot.rotation.z = THREE.MathUtils.damp(
          leftArmPivot.rotation.z,
          isReturning ? 0 : -0.26 - Math.abs(armPulse) * 0.4,
          speed,
          dt
        );

        rightArmPivot.rotation.x = THREE.MathUtils.damp(
          rightArmPivot.rotation.x,
          isReturning ? restRightArmX : -2.72 - armPulse,
          speed,
          dt
        );
        rightArmPivot.rotation.y = THREE.MathUtils.damp(rightArmPivot.rotation.y, 0, speed, dt);
        rightArmPivot.rotation.z = THREE.MathUtils.damp(
          rightArmPivot.rotation.z,
          isReturning ? 0 : 0.26 + Math.abs(armPulse) * 0.4,
          speed,
          dt
        );

        bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, hop, 15, dt);
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, hop * 0.55, 14, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, -hop * 0.45, 14, dt);

        headGroup.rotation.x = THREE.MathUtils.damp(
          headGroup.rotation.x,
          isReturning ? 0 : Math.sin(t * 12.8) * 0.13,
          12,
          dt
        );
        headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, 0, 10, dt);
        headGroup.rotation.z = THREE.MathUtils.damp(
          headGroup.rotation.z,
          isReturning ? 0 : Math.sin(t * 6.4) * 0.06,
          10,
          dt
        );
        bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0, 10, dt);
        bodyGroup.rotation.y = THREE.MathUtils.damp(bodyGroup.rotation.y, 0, 10, dt);
        bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 10, dt);
      } else if (activeEmote === 'milliy_raqs') {
        // Dignified Uzbek national dance: graceful arched arms, rhythmic wrist/shoulder flutter, gentle torso sway
        const isReturning = remaining < 0.42;
        const beat = Math.sin(t * 5.2);
        const wristFlutter = Math.sin(t * 10.4);
        const slowSway = Math.sin(t * 2.6);
        const speed = isReturning ? 8.5 : 11;

        leftArmPivot.rotation.x = THREE.MathUtils.damp(
          leftArmPivot.rotation.x,
          isReturning ? restLeftArmX : -2.52 + beat * 0.24,
          speed,
          dt
        );
        leftArmPivot.rotation.y = THREE.MathUtils.damp(
          leftArmPivot.rotation.y,
          isReturning ? 0 : wristFlutter * 0.52,
          speed,
          dt
        );
        leftArmPivot.rotation.z = THREE.MathUtils.damp(
          leftArmPivot.rotation.z,
          isReturning ? 0 : -0.5 + beat * 0.15,
          speed,
          dt
        );

        rightArmPivot.rotation.x = THREE.MathUtils.damp(
          rightArmPivot.rotation.x,
          isReturning ? restRightArmX : -2.52 - beat * 0.24,
          speed,
          dt
        );
        rightArmPivot.rotation.y = THREE.MathUtils.damp(
          rightArmPivot.rotation.y,
          isReturning ? 0 : -wristFlutter * 0.52,
          speed,
          dt
        );
        rightArmPivot.rotation.z = THREE.MathUtils.damp(
          rightArmPivot.rotation.z,
          isReturning ? 0 : 0.5 + beat * 0.15,
          speed,
          dt
        );

        bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0, 10, dt);
        bodyGroup.rotation.y = THREE.MathUtils.damp(
          bodyGroup.rotation.y,
          isReturning ? 0 : slowSway * 0.18,
          9,
          dt
        );
        bodyGroup.rotation.z = THREE.MathUtils.damp(
          bodyGroup.rotation.z,
          isReturning ? 0 : beat * 0.09,
          9,
          dt
        );
        bodyGroup.position.y = THREE.MathUtils.damp(
          bodyGroup.position.y,
          isReturning ? 0 : Math.abs(beat) * 0.08,
          12,
          dt
        );

        leftLegPivot.rotation.x = THREE.MathUtils.damp(
          leftLegPivot.rotation.x,
          isReturning ? 0 : beat * 0.18,
          11,
          dt
        );
        rightLegPivot.rotation.x = THREE.MathUtils.damp(
          rightLegPivot.rotation.x,
          isReturning ? 0 : -beat * 0.18,
          11,
          dt
        );

        headGroup.rotation.x = THREE.MathUtils.damp(
          headGroup.rotation.x,
          isReturning ? 0 : Math.abs(beat) * 0.05,
          10,
          dt
        );
        headGroup.rotation.y = THREE.MathUtils.damp(
          headGroup.rotation.y,
          isReturning ? 0 : slowSway * 0.14,
          9,
          dt
        );
        headGroup.rotation.z = THREE.MathUtils.damp(
          headGroup.rotation.z,
          isReturning ? 0 : -beat * 0.1,
          9,
          dt
        );
      } else if (activeEmote === 'urm_warmup') {
        const isReturning = remaining < 0.35;
        const wave = Math.sin(t * 7.2);
        const squat = (Math.sin(t * 3.6) + 1) * 0.5;
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, isReturning ? restLeftArmX : -1.8 + wave * 0.75, 14, dt);
        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, isReturning ? restRightArmX : -1.8 - wave * 0.75, 14, dt);
        leftArmPivot.rotation.z = THREE.MathUtils.damp(leftArmPivot.rotation.z, isReturning ? 0 : -0.45 - Math.abs(wave) * 0.35, 12, dt);
        rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, isReturning ? 0 : 0.45 + Math.abs(wave) * 0.35, 12, dt);
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, isReturning ? 0 : -squat * 0.42, 12, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, isReturning ? 0 : -squat * 0.42, 12, dt);
        bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, isReturning ? 0 : -squat * 0.16 + 0.08, 12, dt);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, isReturning ? 0 : wave * 0.14, 10, dt);
      } else if (activeEmote === 'somersault') {
        const p = Math.min(1, t / emoteDuration);
        bodyGroup.rotation.x = p * Math.PI * 2;
        bodyGroup.position.y = 0.35 + Math.sin(p * Math.PI) * 0.65;
        leftArmPivot.rotation.x = -1.6;
        rightArmPivot.rotation.x = -1.6;
        leftLegPivot.rotation.x = -0.9;
        rightLegPivot.rotation.x = -0.9;
      } else if (activeEmote === 'bar_hang') {
        const kneeRaise = (Math.sin(t * 5.2) + 1) * 0.5;
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -2.95, 14, dt);
        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -2.95, 14, dt);
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, -0.2 - kneeRaise * 1.15, 14, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, -0.2 - kneeRaise * 1.15, 14, dt);
        bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0.55 + Math.sin(t * 2.6) * 0.08, 12, dt);
      } else if (activeEmote === 'ladder_climb') {
        const climb = Math.sin(t * 10.5);
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -2.1 + climb * 0.72, 16, dt);
        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -2.1 - climb * 0.72, 16, dt);
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, -0.35 - climb * 0.55, 16, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, -0.35 + climb * 0.55, 16, dt);
        bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0.25 + Math.abs(climb) * 0.35, 12, dt);
      } else if (activeEmote === 'throw_ball') {
        const p = Math.min(1, t / emoteDuration);
        const armAngle = p < 0.35 ? THREE.MathUtils.lerp(-0.3, -2.75, p / 0.35) : THREE.MathUtils.lerp(-2.75, -0.35, (p - 0.35) / 0.65);
        rightArmPivot.rotation.x = armAngle;
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.6, 12, dt);
        bodyGroup.rotation.y = Math.sin(p * Math.PI) * -0.45;
      }
    } else {
      leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0, 10, dt);
      rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, 0, 10, dt);
      leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, restLeftArmX, 10, dt);
      rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, restRightArmX, 10, dt);
      bodyGroup.position.y = THREE.MathUtils.damp(
        bodyGroup.position.y,
        Math.sin(idlePhase * 0.65) * 0.025,
        8,
        dt
      );
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0, 8, dt);
      dampSecondaryAxesToNeutral(dt, 9);
    }

    if (scholarTasselPivot && isItemVisible("scholar_cap")) {
      scholarTasselPivot.rotation.z = Math.sin(idlePhase * 1.1) * 0.08 + (speedRatio > 0.05 ? 0.14 : 0);
    }

    if (shimmerRefs && isItemVisible("shimmering_gold_gradient_bag")) {
      const shimmerWave = (Math.sin(idlePhase * 1.6) + 1) * 0.5;
      shimmerRefs.goldGradMat.emissiveIntensity = 0.22 + shimmerWave * 0.26;
      shimmerRefs.goldGradTex.offset.x = (idlePhase * 0.045) % 1;
      shimmerRefs.goldSparkleMat.emissiveIntensity = 0.65 + shimmerWave * 0.65;
      shimmerRefs.shimmerCenterGem.rotation.y = idlePhase * 0.9;
      shimmerRefs.shimmerStarL.rotation.y = idlePhase * 1.4;
      shimmerRefs.shimmerStarR.rotation.y = -idlePhase * 1.4;
      const starPulse = 0.85 + shimmerWave * 0.35;
      shimmerRefs.shimmerStarL.scale.setScalar(starPulse);
      shimmerRefs.shimmerStarR.scale.setScalar(1.2 - shimmerWave * 0.35);
    }

    if (carryBadgeSprite && carryBadgeSprite.visible) {
      carryBadgeSprite.position.y = 3.22 + Math.sin(idlePhase * 1.4) * 0.08;
    }

    const effectiveHeight = Math.max(0, yHeight + Math.max(0, bodyGroup.position.y));
    shadowDisc.position.y = -yHeight + 0.025;
    const shadowScale = Math.max(0.45, 1 - effectiveHeight * 0.14);
    shadowDisc.scale.set(shadowScale, shadowScale, 1);
    shadowMat.opacity = Math.max(0.18, 0.62 - effectiveHeight * 0.1);
  };

  const setHeldTrash = (kind: TrashKind | null) => {
    heldTrashKind = kind;
    heldPaperGroup.visible = kind === 'paper';
    heldJuiceGroup.visible = kind === 'juice';
    heldBottleGroup.visible = kind === 'bottle';
    if (carryBadgeSprite) {
      carryBadgeSprite.visible = kind !== null;
    }
    syncAppearance();
  };

  const setShirtColor = (hex: string) => {
    baseShirtHex = hex;
    syncAppearance();
  };

  const setHairColor = (hex: string) => {
    hairMat.color.set(hex);
  };

  const setAccentColor = (hex: string) => {
    baseAccentHex = hex;
    syncAppearance();
  };

  const setGender = (nextGender: PlayerGender) => {
    currentGender = nextGender;
    syncAppearance();
  };

  const applyAccessories = (eq: EquippedAccessories) => {
    currentEquipped = { ...eq };
    syncAppearance();
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    shadowDisc,
    shirtMaterials: [shirtMat, sleeveMat],
    accessories: {
      get whiteShirtTie() { return ensureShopItemGroup("white_shirt_tie"); },
      get schoolVest() { return ensureShopItemGroup("school_vest"); },
      get formalBlazer() { return ensureShopItemGroup("formal_blazer"); },
      get girlBlouseSkirt() { return ensureShopItemGroup("girl_blouse_skirt"); },
      get girlVestSkirt() { return ensureShopItemGroup("girl_vest_skirt"); },
      get girlApronUniform() { return ensureShopItemGroup("girl_apron_uniform"); },
      get sportUniform() { return ensureShopItemGroup("sport_uniform"); },
      get ceremonialUniform() { return ensureShopItemGroup("ceremonial_uniform"); },
      get girlXonAtlas() { return ensureShopItemGroup("girl_xon_atlas"); },
      get girlAdrasVest() { return ensureShopItemGroup("girl_adras_vest"); },
      get girlZardoziKamzul() { return ensureShopItemGroup("girl_zardozi_kamzul"); },
      get girlClassicCardigan() { return ensureShopItemGroup("girl_classic_cardigan"); },
      get girlNavruzRoyal() { return ensureShopItemGroup("girl_navruz_royal"); },
      get girlBordoAcademy() { return ensureShopItemGroup("girl_bordo_academy"); },
      get girlSpringSarafan() { return ensureShopItemGroup("girl_spring_sarafan"); },
      get girlLabCoat() { return ensureShopItemGroup("girl_lab_coat"); },
      get boyBeqasamYaktak() { return ensureShopItemGroup("boy_beqasam_yaktak"); },
      get boyAdrasVest() { return ensureShopItemGroup("boy_adras_vest"); },
      get boyZardoziKamzul() { return ensureShopItemGroup("boy_zardozi_kamzul"); },
      get boyClassicCardigan() { return ensureShopItemGroup("boy_classic_cardigan"); },
      get boyBordoAcademy() { return ensureShopItemGroup("boy_bordo_academy"); },
      get boyGreenAcademy() { return ensureShopItemGroup("boy_green_academy"); },
      get boyNavruzRoyal() { return ensureShopItemGroup("boy_navruz_royal"); },
      get boyLabCoat() { return ensureShopItemGroup("boy_lab_coat"); },
      get chustDoppi() { return ensureShopItemGroup("chust_doppi"); },
      get girlWhiteBows() { return ensureShopItemGroup("girl_white_bows"); },
      get iroqiDoppi() { return ensureShopItemGroup("iroqi_doppi"); },
      get scholarCap() { return ensureShopItemGroup("scholar_cap"); },
      get margilonAtlasDoppi() { return ensureShopItemGroup("margilon_atlas_doppi"); },
      get zardoziBukharaDoppi() { return ensureShopItemGroup("zardozi_bukhara_doppi"); },
      get poshshoDoppi() { return ensureShopItemGroup("poshsho_doppi"); },
      get girlAtlasBows() { return ensureShopItemGroup("girl_atlas_bows"); },
      get schoolSportCap() { return ensureShopItemGroup("school_sport_cap"); },
      get classicBeret() { return ensureShopItemGroup("classic_beret"); },
      get winterKnitHat() { return ensureShopItemGroup("winter_knit_hat"); },
      get olympiadCrown() { return ensureShopItemGroup("olympiad_crown"); },
      get royalChampionCrown() { return ensureShopItemGroup("royal_champion_crown"); },
      get techVisorHeadband() { return ensureShopItemGroup("tech_visor_headband"); },
      get basicBackpack() { return ensureShopItemGroup("basic_backpack"); },
      get classicSatchel() { return ensureShopItemGroup("classic_satchel"); },
      get goldBackpack() { return ensureShopItemGroup("gold_backpack"); },
      get ecoGreenBackpack() { return ensureShopItemGroup("eco_green_backpack"); },
      get floralPinkBackpack() { return ensureShopItemGroup("floral_pink_backpack"); },
      get sportGymBag() { return ensureShopItemGroup("sport_gym_bag"); },
      get xonAtlasBackpack() { return ensureShopItemGroup("xon_atlas_backpack"); },
      get adrasBlueBackpack() { return ensureShopItemGroup("adras_blue_backpack"); },
      get mathCubeBackpack() { return ensureShopItemGroup("math_cube_backpack"); },
      get cosmosStarBackpack() { return ensureShopItemGroup("cosmos_star_backpack"); },
      get chessLogicSatchel() { return ensureShopItemGroup("chess_logic_satchel"); },
      get velvetZardoziBag() { return ensureShopItemGroup("velvet_zardozi_bag"); },
      get emeraldGemBag() { return ensureShopItemGroup("emerald_gem_bag"); },
      get rainbowHoloBag() { return ensureShopItemGroup("rainbow_holo_bag"); },
      get shimmeringGoldGradientBag() { return ensureShopItemGroup("shimmering_gold_gradient_bag"); },
      get schoolWatch() { return ensureShopItemGroup("school_watch"); },
      get digitalSportWatch() { return ensureShopItemGroup("digital_sport_watch"); },
      get silverNationalWatch() { return ensureShopItemGroup("silver_national_watch"); },
      get smartStudentWatch() { return ensureShopItemGroup("smart_student_watch"); },
      get goldAcademicWatch() { return ensureShopItemGroup("gold_academic_watch"); },
      get honorMedal() { return ensureShopItemGroup("honor_medal"); },
      get bronzeEffortMedal() { return ensureShopItemGroup("bronze_effort_medal"); },
      get silverOlympiadMedal() { return ensureShopItemGroup("silver_olympiad_medal"); },
      get diamondHonorOrder() { return ensureShopItemGroup("diamond_honor_order"); },
      get scholarBook() { return ensureShopItemGroup("scholar_book"); },
      get mathDrawingFolder() { return ensureShopItemGroup("math_drawing_folder"); },
      get englishDictionaryBook() { return ensureShopItemGroup("english_dictionary_book"); },
      get encyclopediaBook() { return ensureShopItemGroup("encyclopedia_book"); },
      get navoiyLiteratureBook() { return ensureShopItemGroup("navoiy_literature_book"); },
      get studentTablet() { return ensureShopItemGroup("student_tablet"); },
      get juniorSilverTrophy() { return ensureShopItemGroup("junior_silver_trophy"); },
      get championGoldTrophy() { return ensureShopItemGroup("champion_gold_trophy"); },
      get scholarGlasses() { return ensureShopItemGroup("scholar_glasses"); },
    },
    setShirtColor,
    setHairColor,
    setAccentColor,
    setGender,
    applyAccessories,
    setHeldTrash,
    setGymWear,
    triggerEmote,
    clearEmote,
    isEmoteActive,
    getActiveEmote,
    setSeated,
    isSeated,
    updateAnimation,
    dispose,
  };
}
