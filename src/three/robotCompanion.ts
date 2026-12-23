import * as THREE from 'three';
import { AvatarEmote } from '../types';

export interface RobotCompanionUpdateParams {
  dt: number;
  elapsed: number;
  enabled: boolean;
  hideForPoster: boolean;
  playerPos: THREE.Vector3;
  playerYaw: number;
  isMoving: boolean;
  activeEmote: AvatarEmote | null;
}

export interface RobotCompanionHandle {
  group: THREE.Group;
  update: (params: RobotCompanionUpdateParams) => void;
  dispose: () => void;
}

// Local-space shoulder offset matching avatar coordinate convention (+Z forward, +Y up)
const SHOULDER_OFFSET_X = 0.92;
const SHOULDER_OFFSET_Y = 2.35;
const SHOULDER_OFFSET_Z = -0.35;
const TELEPORT_SNAP_DIST_SQ = 36; // 6^2 units

// Module-level scratch objects so per-frame updates allocate zero garbage
const _targetWorldPos = new THREE.Vector3();
const _offsetVec = new THREE.Vector3();

function createThrusterGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx);
    grad.addColorStop(0, 'rgba(186, 230, 253, 0.95)');
    grad.addColorStop(0.28, 'rgba(56, 189, 248, 0.65)');
    grad.addColorStop(0.62, 'rgba(2, 132, 199, 0.22)');
    grad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedVisorShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function shortestAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function createRobotCompanion(castShadow = true): RobotCompanionHandle {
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

  // Root sits in world space and glides beside the player's shoulder
  const root = new THREE.Group();
  root.name = 'bilim_1_robot_companion';
  root.visible = false;

  // Inner body pivot receives hover bob, bow nod, forward pitch, and celebratory spin
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Materials (varied roughness & metalness for crisp ceramic/gold/visor separation)
  const ceramicMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.24,
      metalness: 0.1,
    })
  );
  const darkTitaniumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.42,
      metalness: 0.58,
    })
  );
  const goldTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.22,
      metalness: 0.86,
      emissive: 0x78350f,
      emissiveIntensity: 0.16,
    })
  );
  const goldOrbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfcd34d,
      roughness: 0.18,
      metalness: 0.65,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.35,
    })
  );
  const blueAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.34,
      metalness: 0.36,
    })
  );
  const visorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      roughness: 0.12,
      metalness: 0.68,
    })
  );
  const cyanEyeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.6,
      roughness: 0.18,
      metalness: 0.1,
    })
  );
  const cyanAccentMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      toneMapped: false,
    })
  );
  const thrusterGlowTex = trackTex(createThrusterGlowTexture());
  const thrusterRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );
  const thrusterConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );
  const thrusterSpriteMat = trackMat(
    new THREE.SpriteMaterial({
      map: thrusterGlowTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );

  // 1) Sleek Rounded Lower Torso (LatheGeometry capsule-egg pod)
  const torsoProfile = [
    new THREE.Vector2(0.0, -0.28),
    new THREE.Vector2(0.08, -0.275),
    new THREE.Vector2(0.145, -0.235),
    new THREE.Vector2(0.195, -0.15),
    new THREE.Vector2(0.215, -0.04),
    new THREE.Vector2(0.205, 0.045),
    new THREE.Vector2(0.165, 0.095),
    new THREE.Vector2(0.0, 0.1),
  ];
  const torsoMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(torsoProfile, 22)), ceramicMat);
  torsoMesh.position.y = -0.08;
  torsoMesh.castShadow = castShadow;
  torsoMesh.receiveShadow = false;
  bodyPivot.add(torsoMesh);

  // Dark titanium waist/neck collar ring uniting torso and head
  const collarMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.155, 0.165, 0.06, 20)),
    darkTitaniumMat
  );
  collarMesh.position.y = 0.025;
  bodyPivot.add(collarMesh);

  // Champion gold belt trim hugging the torso
  const beltRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.206, 0.017, 10, 28)),
    goldTrimMat
  );
  beltRing.rotation.x = Math.PI / 2;
  beltRing.position.y = -0.085;
  bodyPivot.add(beltRing);

  // Front chest emblem (#1 gold medallion ring + glowing cyan STEM core)
  const crestFrame = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.056, 0.011, 8, 20)),
    goldTrimMat
  );
  crestFrame.position.set(0, -0.105, 0.21);
  bodyPivot.add(crestFrame);

  const crestCore = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.045, 16)),
    cyanAccentMat
  );
  crestCore.position.set(0, -0.105, 0.212);
  bodyPivot.add(crestCore);

  // Sleek royal-blue & gold backpack core (looks crisp from behind in third-person follow camera!)
  const backPack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.2, 0.11)),
    blueAccentMat
  );
  backPack.position.set(0, -0.05, -0.185);
  backPack.castShadow = castShadow;
  bodyPivot.add(backPack);

  const backTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.062, 0.011, 8, 18)),
    goldTrimMat
  );
  backTrim.position.set(0, -0.05, -0.242);
  bodyPivot.add(backTrim);

  const backCore = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.05, 16)),
    cyanAccentMat
  );
  backCore.rotation.y = Math.PI;
  backCore.position.set(0, -0.05, -0.244);
  bodyPivot.add(backCore);

  // 2) Royal-Blue Hovering Shoulder Wing-Pods + Gold Trim
  const wingPodGeo = trackGeo(new THREE.CapsuleGeometry(0.046, 0.11, 6, 12));
  const wingFinGeo = trackGeo(new THREE.BoxGeometry(0.028, 0.09, 0.12));
  const wingStripGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.018, 0.09));

  for (const side of [-1, 1] as const) {
    const podGroup = new THREE.Group();
    podGroup.position.set(side * 0.275, -0.045, -0.01);
    podGroup.rotation.z = side * -0.24;

    const pod = new THREE.Mesh(wingPodGeo, blueAccentMat);
    pod.castShadow = castShadow;
    podGroup.add(pod);

    const fin = new THREE.Mesh(wingFinGeo, goldTrimMat);
    fin.position.set(side * 0.042, 0.03, -0.025);
    fin.rotation.x = 0.22;
    podGroup.add(fin);

    const strip = new THREE.Mesh(wingStripGeo, cyanAccentMat);
    strip.position.set(side * 0.044, -0.01, 0.02);
    podGroup.add(strip);

    bodyPivot.add(podGroup);
  }

  // Tiny floating hand-pods on each side
  const leftHand = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.044, 12, 10)),
    ceramicMat
  );
  leftHand.scale.set(0.85, 1.15, 0.95);
  leftHand.position.set(-0.275, -0.2, 0.08);
  bodyPivot.add(leftHand);

  const rightHand = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.044, 12, 10)),
    ceramicMat
  );
  rightHand.scale.set(0.85, 1.15, 0.95);
  rightHand.position.set(0.275, -0.2, 0.08);
  bodyPivot.add(rightHand);

  // 3) Sleek Rounded Head Dome + Gold Ear Trims + Dark Visor Face Screen
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.225;
  bodyPivot.add(headGroup);

  const headShell = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.225, 22, 18)),
    ceramicMat
  );
  headShell.scale.set(1.16, 0.88, 1.02);
  headShell.castShadow = castShadow;
  headGroup.add(headShell);

  // Subtle royal-blue rear cranial accent band for 360° readability
  const headBackStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.2, 0.08)),
    blueAccentMat
  );
  headBackStripe.position.set(0, 0.02, -0.2);
  headGroup.add(headBackStripe);

  // Gold-rimmed ear receiver discs
  const earBaseGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.048, 18));
  const earTrimGeo = trackGeo(new THREE.TorusGeometry(0.072, 0.012, 8, 20));
  const earGlowGeo = trackGeo(new THREE.CircleGeometry(0.036, 14));

  for (const side of [-1, 1] as const) {
    const ear = new THREE.Group();
    ear.position.set(side * 0.268, 0.005, 0);
    ear.rotation.z = side * (Math.PI / 2);

    ear.add(new THREE.Mesh(earBaseGeo, darkTitaniumMat));
    const rim = new THREE.Mesh(earTrimGeo, goldTrimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    ear.add(rim);

    const glow = new THREE.Mesh(earGlowGeo, cyanAccentMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.026;
    ear.add(glow);

    headGroup.add(ear);
  }

  // Beveled dark visor face plate + thin gold bezel frame
  const visorBezelShape = createRoundedVisorShape(0.39, 0.225, 0.072);
  const visorBezel = new THREE.Mesh(
    trackGeo(
      new THREE.ExtrudeGeometry(visorBezelShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    ),
    goldTrimMat
  );
  visorBezel.position.set(0, 0.005, 0.168);
  headGroup.add(visorBezel);

  const visorScreenShape = createRoundedVisorShape(0.352, 0.19, 0.056);
  const visorScreen = new THREE.Mesh(
    trackGeo(
      new THREE.ExtrudeGeometry(visorScreenShape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.005,
        bevelSegments: 2,
      })
    ),
    visorMat
  );
  visorScreen.position.set(0, 0.005, 0.198);
  headGroup.add(visorScreen);

  // Expressive glowing cyan pixel eyes (rounded rectangles that blink smoothly)
  const eyeShape = createRoundedVisorShape(0.068, 0.088, 0.022);
  const eyeGeo = trackGeo(new THREE.ShapeGeometry(eyeShape, 8));

  const leftEye = new THREE.Mesh(eyeGeo, cyanEyeMat);
  leftEye.position.set(-0.082, 0.016, 0.228);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, cyanEyeMat);
  rightEye.position.set(0.082, 0.016, 0.228);
  headGroup.add(rightEye);

  // Tiny bright white specular glint pixels on the eyes
  const glintGeo = trackGeo(new THREE.CircleGeometry(0.013, 10));
  const glintMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, toneMapped: false }));
  const leftGlint = new THREE.Mesh(glintGeo, glintMat);
  leftGlint.position.set(-0.065, 0.042, 0.23);
  headGroup.add(leftGlint);

  const rightGlint = new THREE.Mesh(glintGeo, glintMat);
  rightGlint.position.set(0.099, 0.042, 0.23);
  headGroup.add(rightGlint);

  // Friendly pixel smile bar
  const smileBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.072, 0.014, 0.006)),
    cyanEyeMat
  );
  smileBar.position.set(0, -0.048, 0.228);
  headGroup.add(smileBar);

  // 4) Cute Top Antenna with Champion Gold Orb & Micro-Crown Tip
  const antennaGroup = new THREE.Group();
  antennaGroup.position.set(0, 0.195, -0.015);
  headGroup.add(antennaGroup);

  const antBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.036, 0.052, 0.038, 16)),
    goldTrimMat
  );
  antennaGroup.add(antBase);

  const antStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.012, 0.016, 0.16, 10)),
    darkTitaniumMat
  );
  antStem.position.y = 0.095;
  antennaGroup.add(antStem);

  // Micro-crown band seated right below the glowing orb
  const crownBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.042, 0.009, 8, 16)),
    goldTrimMat
  );
  crownBand.rotation.x = Math.PI / 2;
  crownBand.position.y = 0.175;
  antennaGroup.add(crownBand);

  const spikeGeo = trackGeo(new THREE.ConeGeometry(0.013, 0.042, 6));
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const spike = new THREE.Mesh(spikeGeo, goldTrimMat);
    spike.position.set(Math.cos(angle) * 0.038, 0.198, Math.sin(angle) * 0.038);
    spike.rotation.z = -Math.cos(angle) * 0.22;
    spike.rotation.x = Math.sin(angle) * 0.22;
    antennaGroup.add(spike);
  }

  const antOrb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.036, 14, 12)),
    goldOrbMat
  );
  antOrb.position.y = 0.21;
  antennaGroup.add(antOrb);

  // 5) Underside Hover Thruster Ring & Soft Additive Glow (Zero PointLights!)
  const thrusterBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.082, 0.045, 18)),
    darkTitaniumMat
  );
  thrusterBase.position.y = -0.355;
  bodyPivot.add(thrusterBase);

  const thrusterRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.096, 0.018, 8, 22)),
    thrusterRingMat
  );
  thrusterRing.rotation.x = Math.PI / 2;
  thrusterRing.position.y = -0.382;
  bodyPivot.add(thrusterRing);

  const thrusterCone = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.115, 0.24, 16, 1, true)),
    thrusterConeMat
  );
  thrusterCone.position.y = -0.495;
  bodyPivot.add(thrusterCone);

  const thrusterSprite = new THREE.Sprite(thrusterSpriteMat);
  thrusterSprite.position.set(0, -0.43, 0);
  thrusterSprite.scale.set(0.56, 0.42, 1);
  bodyPivot.add(thrusterSprite);

  // Animation state
  let wasVisible = false;
  let currentYaw = 0;
  let currentPitch = 0;
  let spinAngle = 0;
  let prevEmote: AvatarEmote | null = null;
  let emoteReactElapsed = 0;
  let nextBlinkTimer = 2.8;
  let blinkElapsed = -1;

  const update = ({
    dt,
    elapsed,
    enabled,
    hideForPoster,
    playerPos,
    playerYaw,
    isMoving,
    activeEmote,
  }: RobotCompanionUpdateParams) => {
    const isGymAcro =
      activeEmote === 'somersault' ||
      activeEmote === 'bar_hang' ||
      activeEmote === 'ladder_climb';
    const shouldShow = enabled && !hideForPoster && !isGymAcro;

    if (!shouldShow) {
      root.visible = false;
      wasVisible = false;
      prevEmote = activeEmote;
      return;
    }

    // Compute world-space right-shoulder offset rotated by player's current yaw
    const sinY = Math.sin(playerYaw);
    const cosY = Math.cos(playerYaw);
    _offsetVec.set(
      SHOULDER_OFFSET_X * cosY + SHOULDER_OFFSET_Z * sinY,
      SHOULDER_OFFSET_Y,
      -SHOULDER_OFFSET_X * sinY + SHOULDER_OFFSET_Z * cosY
    );
    _targetWorldPos.copy(playerPos).add(_offsetVec);

    const distSq = root.position.distanceToSquared(_targetWorldPos);
    const shouldSnap = !wasVisible || distSq > TELEPORT_SNAP_DIST_SQ;

    if (shouldSnap) {
      root.position.copy(_targetWorldPos);
      currentYaw = playerYaw;
      currentPitch = 0;
      spinAngle = 0;
      root.visible = true;
      wasVisible = true;
    } else {
      const posAlpha = 1 - Math.exp(-7.5 * dt);
      root.position.lerp(_targetWorldPos, posAlpha);
      currentYaw += shortestAngleDiff(playerYaw, currentYaw) * (1 - Math.exp(-8.5 * dt));
    }

    // Track emote transitions for fresh bow / celebratory spin reactions
    if (activeEmote !== prevEmote) {
      prevEmote = activeEmote;
      emoteReactElapsed = 0;
      if (activeEmote === 'quvonch' || activeEmote === 'qarsak') {
        spinAngle = Math.PI * 2;
      }
    } else if (activeEmote !== null) {
      emoteReactElapsed += dt;
    }

    // Celebratory 360° spin decay on 'quvonch' / 'qarsak'
    let spinBoostBob = 0;
    const isCelebrating = activeEmote === 'quvonch' || activeEmote === 'qarsak';
    if (spinAngle > 0.001) {
      const spinStep = Math.min(spinAngle, dt * 7.8);
      spinAngle -= spinStep;
      spinBoostBob = Math.sin((1 - spinAngle / (Math.PI * 2)) * Math.PI) * 0.22;
    } else {
      spinAngle = 0;
    }

    // Polite forward bow/nod on 'salom'
    let bowPitch = 0;
    if (activeEmote === 'salom') {
      const bowWave = Math.sin(Math.min(1, emoteReactElapsed / 1.35) * Math.PI);
      bowPitch = bowWave * 0.44;
    }

    const movePitch = isMoving ? 0.16 : 0;
    const targetPitch = movePitch + bowPitch;
    currentPitch = THREE.MathUtils.damp(currentPitch, targetPitch, 9, dt);

    // Smooth vertical hover bob (Math.sin(t * 2.8) * 0.1) + tiny sway
    const bobY = Math.sin(elapsed * 2.8) * 0.1 + spinBoostBob;
    const rollZ = Math.sin(elapsed * 1.9) * 0.045;
    bodyPivot.position.y = bobY;
    bodyPivot.rotation.set(currentPitch, spinAngle, rollZ);
    root.rotation.y = currentYaw;

    // Gentle floating hands bob opposite to torso
    const handBob = Math.sin(elapsed * 2.8 + Math.PI * 0.65) * 0.032;
    leftHand.position.y = -0.2 + handBob;
    rightHand.position.y = -0.2 - handBob * 0.65;

    // Subtle antenna sway
    antennaGroup.rotation.x = Math.sin(elapsed * 3.4) * 0.05 - currentPitch * 0.45;
    antennaGroup.rotation.z = -rollZ * 0.8;

    // Eye blinking every ~3.2–4.8s + happy glow pulse on celebrate
    nextBlinkTimer -= dt;
    if (nextBlinkTimer <= 0 && blinkElapsed < 0) {
      blinkElapsed = 0;
      nextBlinkTimer = 3.2 + Math.random() * 1.6;
    }

    let eyeScaleY = isCelebrating ? 1.18 : 1;
    let eyeScaleX = isCelebrating ? 1.12 : 1;
    if (blinkElapsed >= 0) {
      blinkElapsed += dt;
      const blinkDur = 0.16;
      if (blinkElapsed >= blinkDur) {
        blinkElapsed = -1;
      } else {
        const blinkPhase = Math.sin((blinkElapsed / blinkDur) * Math.PI);
        eyeScaleY = Math.max(0.12, eyeScaleY * (1 - blinkPhase * 0.92));
      }
    }
    leftEye.scale.set(eyeScaleX, eyeScaleY, 1);
    rightEye.scale.set(eyeScaleX, eyeScaleY, 1);
    const glintsVisible = eyeScaleY > 0.42;
    leftGlint.visible = glintsVisible;
    rightGlint.visible = glintsVisible;

    cyanEyeMat.emissiveIntensity = isCelebrating
      ? 2.0 + Math.sin(elapsed * 14) * 0.25
      : 1.6;
    goldOrbMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 4.2) * 0.25;

    // Soft hover thruster breathing pulse
    const thrustPulse = 0.9 + Math.sin(elapsed * 11) * 0.1;
    thrusterCone.scale.set(thrustPulse, 0.92 + Math.sin(elapsed * 13) * 0.12, thrustPulse);
    thrusterSpriteMat.opacity = 0.62 + Math.sin(elapsed * 10) * 0.12;
  };

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return {
    group: root,
    update,
    dispose,
  };
}
