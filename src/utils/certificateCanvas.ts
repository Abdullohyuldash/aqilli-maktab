import * as THREE from 'three';
import { PhotoPoseId, PlayerProfile } from '../types';
import { ALL_AWARDS } from '../data/awards';
import {
  evaluateRobotCompanionStatus,
  getLevelProgress,
  getSchoolLeaderboard,
} from '../data/gamification';
import { createRobloxAvatar } from '../three/avatar';
import { createRobotCompanion } from '../three/robotCompanion';
import { formatUzbekDate } from './photoAlbum';

export type CertificateTheme = 'gold' | 'blue';
export type CertificatePose = Exclude<PhotoPoseId, 'qarsak'>;

export interface CertificateOptions {
  pose: CertificatePose;
  theme: CertificateTheme;
}

const CERT_W = 1200;
const CERT_H = 800;

function countAwardTiers(unlockedIds: string[]): { gold: number; silver: number; bronze: number } {
  const set = new Set(unlockedIds);
  let gold = 0;
  let silver = 0;
  let bronze = 0;
  for (const award of ALL_AWARDS) {
    if (!set.has(award.id)) continue;
    if (award.tier === 'gold') gold += 1;
    else if (award.tier === 'silver') silver += 1;
    else bronze += 1;
  }
  return { gold, silver, bronze };
}

function drawCornerMedallion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  primary: string,
  accent: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = accent;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 3;
  ctx.fillRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
  ctx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGoldStampSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Scalloped outer edge
  ctx.beginPath();
  const spikes = 28;
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i * Math.PI) / spikes;
    const rad = i % 2 === 0 ? r : r - 6;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.55, '#d97706');
  grad.addColorStop(1, '#92400e');
  ctx.fillStyle = grad;
  ctx.fill();

  // Inner circle
  ctx.beginPath();
  ctx.arc(0, 0, r - 13, 0, Math.PI * 2);
  ctx.fillStyle = '#fffbeb';
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r - 19, 0, Math.PI * 2);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#92400e';
  ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('★ RASMIY MUHR ★', 0, -20);

  ctx.fillStyle = '#1e3a8a';
  ctx.font = '900 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('BILIM • ODOB', 0, 2);
  ctx.fillText('MEHNAT', 0, 18);

  ctx.restore();
}

function renderAvatarSnapshotCanvas(
  profile: PlayerProfile,
  pose: CertificatePose,
  includeRobot: boolean
): HTMLCanvasElement | null {
  const snapW = 540;
  const snapH = 660;
  let renderer: THREE.WebGLRenderer | null = null;
  let avatar: ReturnType<typeof createRobloxAvatar> | null = null;
  let robot: ReturnType<typeof createRobotCompanion> | null = null;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(snapW, snapH, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();

    // Crisp portrait 3-point studio lighting
    const hemi = new THREE.HemisphereLight(0xfffbeb, 0x93c5fd, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.75);
    key.position.set(3.8, 5.2, 5.0);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xfde68a, 0.9);
    rim.position.set(-4.2, 3.8, -3.5);
    scene.add(rim);

    avatar = createRobloxAvatar(profile.shirtColor, profile.equipped, false, {
      gender: profile.gender,
    });
    avatar.root.position.set(includeRobot ? -0.22 : 0, 0, 0);
    avatar.root.rotation.y = includeRobot ? 0.14 : 0.18;
    scene.add(avatar.root);

    if (pose !== 'idle') {
      avatar.triggerEmote(pose, 10);
      for (let i = 0; i < 14; i++) {
        avatar.updateAnimation(0.045, 0, false, 0);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        avatar.updateAnimation(0.04, 0, false, 0);
      }
    }

    if (includeRobot) {
      robot = createRobotCompanion(false);
      scene.add(robot.group);
      const dummyPos = new THREE.Vector3(-0.22, 0, 0);
      for (let i = 0; i < 10; i++) {
        robot.update({
          dt: 0.05,
          elapsed: 1.2 + i * 0.05,
          enabled: true,
          hideForPoster: false,
          playerPos: dummyPos,
          playerYaw: 0.14,
          isMoving: false,
          activeEmote: pose === 'idle' ? null : pose,
        });
      }
    }

    const camera = new THREE.PerspectiveCamera(32, snapW / snapH, 0.1, 40);
    if (includeRobot) {
      camera.position.set(0.18, 2.22, 6.95);
      camera.lookAt(0.08, 1.85, 0);
    } else {
      camera.position.set(0.2, 2.15, 6.25);
      camera.lookAt(0, 1.82, 0);
    }

    // Synchronous render right before copying onto the 2D certificate canvas
    renderer.render(scene, camera);

    const out = document.createElement('canvas');
    out.width = snapW;
    out.height = snapH;
    const outCtx = out.getContext('2d');
    if (outCtx) {
      outCtx.drawImage(renderer.domElement, 0, 0, snapW, snapH);
    }
    return out;
  } catch {
    return null;
  } finally {
    avatar?.dispose();
    robot?.dispose();
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss();
    }
  }
}

export async function generateCertificatePng(
  profile: PlayerProfile,
  options: CertificateOptions
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading failures
    }
  }

  const levelInfo = getLevelProgress(profile.xp);
  const robotStatus = evaluateRobotCompanionStatus(profile);
  const includeRobot = robotStatus.unlocked && profile.showRobotCompanion !== false;
  const board = getSchoolLeaderboard(profile, 'xp');
  const rankIdx = board.findIndex((r) => r.isPlayer);
  const rank = rankIdx >= 0 ? rankIdx + 1 : board.length;
  const tiers = countAwardTiers(profile.unlockedAwards);
  const dateLabel = formatUzbekDate(new Date());
  const fullName = (profile.lastName ? `${profile.name} ${profile.lastName}` : profile.name).trim() || "O'quvchi";

  const isBlue = options.theme === 'blue';
  const primaryColor = isBlue ? '#1e3a8a' : '#92400e';
  const accentColor = isBlue ? '#3b82f6' : '#d97706';
  const softBgTop = isBlue ? '#f0f7ff' : '#fffdf7';
  const softBgBottom = isBlue ? '#e0efff' : '#fef3c7';
  const badgeBg = isBlue ? '#dbeafe' : '#fef3c7';
  const labelColor = isBlue ? '#1e40af' : '#78350f';

  const canvas = document.createElement('canvas');
  canvas.width = CERT_W;
  canvas.height = CERT_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Warm ivory / royal-blue background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, CERT_W, CERT_H);
  bgGrad.addColorStop(0, softBgTop);
  bgGrad.addColorStop(0.55, '#fffdf9');
  bgGrad.addColorStop(1, softBgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CERT_W, CERT_H);

  // Subtle decorative horizontal weave
  ctx.save();
  ctx.strokeStyle = isBlue ? 'rgba(30, 58, 138, 0.04)' : 'rgba(180, 83, 9, 0.045)';
  ctx.lineWidth = 1;
  for (let y = 40; y < CERT_H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(CERT_W - 40, y);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Ornamental double border (royal-blue + Uzbek gold)
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, CERT_W - 40, CERT_H - 40);

  const goldGrad = ctx.createLinearGradient(0, 0, CERT_W, CERT_H);
  goldGrad.addColorStop(0, '#fde68a');
  goldGrad.addColorStop(0.45, '#d97706');
  goldGrad.addColorStop(0.75, '#f59e0b');
  goldGrad.addColorStop(1, '#b45309');
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, CERT_W - 72, CERT_H - 72);

  ctx.strokeStyle = isBlue ? '#1d4ed8' : '#b45309';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, CERT_W - 92, CERT_H - 92);

  // Corner medallions
  drawCornerMedallion(ctx, 42, 42, 18, '#1e3a8a', '#f59e0b');
  drawCornerMedallion(ctx, CERT_W - 42, 42, 18, '#1e3a8a', '#f59e0b');
  drawCornerMedallion(ctx, 42, CERT_H - 42, 18, '#1e3a8a', '#f59e0b');
  drawCornerMedallion(ctx, CERT_W - 42, CERT_H - 42, 18, '#1e3a8a', '#f59e0b');

  // 3. Header banner
  const headerGrad = ctx.createLinearGradient(120, 68, CERT_W - 120, 68);
  headerGrad.addColorStop(0, isBlue ? '#1e3a8a' : '#78350f');
  headerGrad.addColorStop(0.5, isBlue ? '#1d4ed8' : '#1e3a8a');
  headerGrad.addColorStop(1, isBlue ? '#1e3a8a' : '#78350f');
  ctx.fillStyle = headerGrad;
  ctx.beginPath();
  ctx.roundRect(110, 72, CERT_W - 220, 68, 34);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef3c7';
  ctx.font = '900 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('3D BILIMLAR MAKTABI — YUTUQ SERTIFIKATI', CERT_W / 2, 106);

  // 4. Left (~42%): Radial golden halo + 3D Avatar snapshot
  const leftCenterX = 305;
  const leftCenterY = 445;

  const haloGrad = ctx.createRadialGradient(leftCenterX, leftCenterY, 20, leftCenterX, leftCenterY, 235);
  haloGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
  haloGrad.addColorStop(0.45, isBlue ? 'rgba(147, 197, 253, 0.45)' : 'rgba(251, 191, 36, 0.35)');
  haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(leftCenterX, leftCenterY, 235, 0, Math.PI * 2);
  ctx.fill();

  // Subtle decorative oval pedestal
  ctx.fillStyle = isBlue ? 'rgba(30, 58, 138, 0.14)' : 'rgba(180, 83, 9, 0.15)';
  ctx.beginPath();
  ctx.ellipse(leftCenterX, 650, 132, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  const snapshot = renderAvatarSnapshotCanvas(profile, options.pose, includeRobot);
  if (snapshot) {
    ctx.drawImage(snapshot, 76, 152, 458, 560);
  } else {
    // Graceful fallback emblem if WebGL context is unavailable
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.arc(leftCenterX, leftCenterY, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.font = '900 72px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(fullName.charAt(0).toUpperCase(), leftCenterX, leftCenterY + 4);
  }

  // Subtle robot badge caption under avatar if unlocked
  if (includeRobot) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('★ BILIM-1 Robot hamrohi bilan', leftCenterX, 686);
  }

  // Vertical hairline divider
  ctx.strokeStyle = isBlue ? 'rgba(30, 58, 138, 0.18)' : 'rgba(180, 83, 9, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(535, 190);
  ctx.lineTo(535, 685);
  ctx.stroke();

  // 5. Right (~58%): Student Name & Achievements
  const rx = 575;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = labelColor;
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("USHBU FAXRIY SERTIFIKAT TAQDIM ETILADI:", rx, 224);

  // Student Name (auto-fit font size)
  let nameSize = 52;
  ctx.font = `900 ${nameSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  while (nameSize > 28 && ctx.measureText(fullName).width > 540) {
    nameSize -= 2;
    ctx.font = `900 ${nameSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  }
  ctx.fillStyle = '#0f172a';
  ctx.fillText(fullName, rx, 286);

  // Gold underline under name
  ctx.fillStyle = accentColor;
  ctx.fillRect(rx, 304, 480, 4);

  // Stat rows
  const rows: { label: string; value: string }[] = [
    { label: 'Sinfi', value: `${profile.grade}-sinf` },
    { label: 'Daraja', value: `${levelInfo.level}-daraja · ${levelInfo.title}` },
    { label: 'Jami darslar', value: `${profile.completedLessons || 0} ta` },
    { label: 'Mukofotlar', value: `Oltin: ${tiers.gold} · Kumush: ${tiers.silver} · Bronza: ${tiers.bronze}` },
    { label: "Reyting o'rni", value: `#${rank}-o'rin` },
    { label: 'Sana', value: dateLabel },
  ];

  let ry = 358;
  rows.forEach((row) => {
    ctx.fillStyle = badgeBg;
    ctx.beginPath();
    ctx.roundRect(rx, ry - 26, 528, 46, 12);
    ctx.fill();

    ctx.fillStyle = labelColor;
    ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${row.label}:`, rx + 18, ry + 3);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(row.value, rx + 168, ry + 3, 344);
    ry += 58;
  });

  // 6. Gold circular stamp seal
  drawGoldStampSeal(ctx, 1020, 668, 66);

  // Footer motto on bottom-left of right column
  ctx.fillStyle = '#475569';
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Aqilli Maktab — Bilim va odob sari', rx, 700);

  return canvas.toDataURL('image/png');
}
