import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  AvatarEmote,
  BookHuntHudState,
  CafeteriaPromptState,
  CampusBuildingId,
  CourtyardTrafficState,
  EmoteRequest,
  EquippedAccessories,
  FloorNumber,
  GymGameSnapshot,
  LeaderboardRow,
  LibraryPromptState,
  PlayerGender,
  SubjectId,
  TeacherGreetingPrompt,
  TrashKind,
  TrashPickupPrompt,
  VirtualControlsState,
  WorldZone,
  ZoneId,
} from '../types';
import { ELEVATOR_TRIGGER, getZonesForFloor } from '../data/curriculum';
import { createRobloxAvatar, RobloxAvatarRig } from '../three/avatar';
import {
  buildSchoolWorld,
  SchoolWallPosterHandle,
  SchoolWorldHandle,
} from '../three/schoolWorld';
import { clearPosterImageCache } from '../three/textures';
import type { GymWorldHandle } from '../three/gymWorld';
import type { CourtyardWorldHandle } from '../three/courtyardWorld';
import type { LibraryStepCallbacks, LibraryWorldHandle } from '../three/libraryWorld';
import type { CafeteriaStepCallbacks, CafeteriaWorldHandle } from '../three/cafeteriaWorld';
import { soundEngine } from '../utils/sound';
import {
  NpcDoorRequests,
  NpcUpdateFn,
  SchoolNPCs,
  TeacherGreetingOutcome,
} from './SchoolNPCs';

export interface TrashOutcome {
  kind: 'deposited' | 'expired';
  trashId: string;
  trashLabel: string;
}

interface SchoolCanvas3DProps {
  currentFloor: FloorNumber;
  grade: number;
  gender: PlayerGender;
  shirtColor: string;
  equipped: EquippedAccessories;
  activeSubject: SubjectId;
  inGym: boolean;
  inCourtyard?: boolean;
  inLibrary?: boolean;
  inCafeteria?: boolean;
  courtyardSpawnAtStreetSide?: boolean;
  courtyardSpawnOrigin?: CampusBuildingId | 'street';
  courtyardSpawnToken?: number;
  courtyardActionToken?: number;
  libraryActionToken?: number;
  cafeteriaActionToken?: number;
  gymWearEquipped: boolean;
  gymFreeMode?: boolean;
  activePeLessonIndex: number;
  gymActionToken: number;
  gymSpaceToken: number;
  leaderboardRows: LeaderboardRow[];
  isPaused: boolean;
  nudgeToken: number;
  elevatorTeleportToken: number;
  emoteRequest: EmoteRequest | null;
  greetTriggerToken: number;
  trashPickupToken: number;
  bookHuntActive?: boolean;
  bookHuntStartToken?: number;
  bookCollectToken?: number;
  activeInspectPoster?: SubjectId | null;
  virtualControlsRef: React.MutableRefObject<VirtualControlsState>;
  onEnterZone: (zone: ZoneId) => void;
  onEnterCampusBuilding?: (building: CampusBuildingId) => void;
  onNearbyZoneChange?: (zone: WorldZone | null) => void;
  onNearbyInactiveZone: (zone: ZoneId | null) => void;
  onNearbyComingSoon: (zone: WorldZone | null) => void;
  onTeacherGreetingPromptChange: (prompt: TeacherGreetingPrompt | null) => void;
  onTeacherGreetingOutcome: (outcome: TeacherGreetingOutcome) => void;
  onTrashPromptChange: (prompt: TrashPickupPrompt | null) => void;
  onTrashOutcome: (outcome: TrashOutcome) => void;
  onBookHuntStateChange?: (state: BookHuntHudState) => void;
  onBookHuntOutcome?: (outcome: {
    collected: number;
    total: number;
    reason: 'completed' | 'expired';
  }) => void;
  onPosterPromptChange?: (subject: SubjectId | null) => void;
  onCourtyardTrafficChange?: (state: CourtyardTrafficState | null) => void;
  onCrosswalkReward?: () => void;
  onCrosswalkPenalty?: (reason: 'red_light' | 'jaywalking') => void;
  onLibraryPromptChange?: (prompt: LibraryPromptState | null) => void;
  onLibraryOpenBookReader?: () => void;
  onLibraryShelveComplete?: () => void;
  onLibraryQuietViolation?: (isPenalty: boolean) => void;
  onCafeteriaPromptChange?: (prompt: CafeteriaPromptState | null) => void;
  onCafeteriaOpenMenu?: () => void;
  speedMultiplier?: number;
  sinkTriggerToken?: number;
  onSinkPromptChange?: (near: boolean) => void;
  onWashHands?: () => void;
  onGymSnapshot: (snapshot: GymGameSnapshot) => void;
  onGymPlayerEmote?: (emote: AvatarEmote, durationSec?: number) => void;
  onEmoteEnded?: () => void;
}

const _moveVec = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _camLookAt = new THREE.Vector3();
const _prevLookAt = new THREE.Vector3();
const _deltaLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 1.85, 5.5);
const _savedInspectOffset = new THREE.Vector3(0, 5.2, 9.4);
const _inspectTargetCam = new THREE.Vector3();
const _inspectTargetLook = new THREE.Vector3();

const MIN_POLAR_ANGLE = THREE.MathUtils.degToRad(15);
const MAX_POLAR_ANGLE = THREE.MathUtils.degToRad(75);
const DEFAULT_PITCH = THREE.MathUtils.degToRad(29);
const MIN_ZOOM_DIST = 6;
const MAX_ZOOM_DIST = 16;
const DEFAULT_ZOOM_DIST = 10.8;

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const SchoolCanvas3D: React.FC<SchoolCanvas3DProps> = ({
  currentFloor,
  grade,
  gender,
  shirtColor,
  equipped,
  activeSubject,
  inGym,
  inCourtyard = false,
  inLibrary = false,
  inCafeteria = false,
  courtyardSpawnAtStreetSide = false,
  courtyardSpawnOrigin = 'school',
  courtyardSpawnToken = 0,
  courtyardActionToken = 0,
  libraryActionToken = 0,
  cafeteriaActionToken = 0,
  gymWearEquipped,
  gymFreeMode = false,
  activePeLessonIndex,
  gymActionToken,
  gymSpaceToken,
  leaderboardRows,
  isPaused,
  nudgeToken,
  elevatorTeleportToken,
  emoteRequest,
  greetTriggerToken,
  trashPickupToken,
  bookHuntActive = false,
  bookHuntStartToken = 0,
  bookCollectToken = 0,
  activeInspectPoster = null,
  virtualControlsRef,
  onEnterZone,
  onEnterCampusBuilding,
  onNearbyZoneChange,
  onNearbyInactiveZone,
  onNearbyComingSoon,
  onTeacherGreetingPromptChange,
  onTeacherGreetingOutcome,
  onTrashPromptChange,
  onTrashOutcome,
  onBookHuntStateChange,
  onBookHuntOutcome,
  onPosterPromptChange,
  onCourtyardTrafficChange,
  onCrosswalkReward,
  onCrosswalkPenalty,
  onLibraryPromptChange,
  onLibraryOpenBookReader,
  onLibraryShelveComplete,
  onLibraryQuietViolation,
  onCafeteriaPromptChange,
  onCafeteriaOpenMenu,
  speedMultiplier = 1,
  sinkTriggerToken = 0,
  onSinkPromptChange,
  onWashHands,
  onGymSnapshot,
  onGymPlayerEmote,
  onEmoteEnded,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [sceneHandle, setSceneHandle] = useState<{
    scene: THREE.Scene;
    castShadow: boolean;
    maxAnisotropy: number;
  } | null>(null);
  const npcUpdateRef = useRef<NpcUpdateFn | null>(null);

  // Refs synced with React props so WebGL canvas NEVER tears down on state or floor changes
  const currentFloorRef = useRef<FloorNumber>(currentFloor);
  const gradeRef = useRef<number>(grade);
  const activeSubjectRef = useRef<SubjectId>(activeSubject);
  const isPausedRef = useRef<boolean>(isPaused);
  const genderRef = useRef<PlayerGender>(gender);
  const equippedRef = useRef<EquippedAccessories>(equipped);
  const gymWearRef = useRef<boolean>(gymWearEquipped);
  const gymFreeModeRef = useRef<boolean>(gymFreeMode);
  const activePeLessonIndexRef = useRef<number>(activePeLessonIndex);
  const gymActionTokenRef = useRef<number>(gymActionToken);
  const gymSpaceTokenRef = useRef<number>(gymSpaceToken);
  const leaderboardRowsRef = useRef<LeaderboardRow[]>(leaderboardRows);
  const trashPickupTokenRef = useRef<number>(trashPickupToken);
  const bookHuntActiveRef = useRef<boolean>(bookHuntActive);
  const bookHuntStartTokenRef = useRef<number>(bookHuntStartToken);
  const bookCollectTokenRef = useRef<number>(bookCollectToken);
  const activeInspectPosterRef = useRef<SubjectId | null>(activeInspectPoster);
  const speedMultiplierRef = useRef<number>(speedMultiplier);
  const sinkTriggerTokenRef = useRef<number>(sinkTriggerToken);
  const onEnterZoneRef = useRef(onEnterZone);
  const onEnterCampusBuildingRef = useRef(onEnterCampusBuilding);
  const onNearbyZoneChangeRef = useRef(onNearbyZoneChange);
  const onNearbyRef = useRef(onNearbyInactiveZone);
  const onComingSoonRef = useRef(onNearbyComingSoon);
  const onTrashPromptChangeRef = useRef(onTrashPromptChange);
  const onTrashOutcomeRef = useRef(onTrashOutcome);
  const onBookHuntStateChangeRef = useRef(onBookHuntStateChange);
  const onBookHuntOutcomeRef = useRef(onBookHuntOutcome);
  const onPosterPromptChangeRef = useRef(onPosterPromptChange);
  const onCourtyardTrafficChangeRef = useRef(onCourtyardTrafficChange);
  const onCrosswalkRewardRef = useRef(onCrosswalkReward);
  const onCrosswalkPenaltyRef = useRef(onCrosswalkPenalty);
  const onLibraryPromptChangeRef = useRef(onLibraryPromptChange);
  const onLibraryOpenBookReaderRef = useRef(onLibraryOpenBookReader);
  const onLibraryShelveCompleteRef = useRef(onLibraryShelveComplete);
  const onLibraryQuietViolationRef = useRef(onLibraryQuietViolation);
  const onCafeteriaPromptChangeRef = useRef(onCafeteriaPromptChange);
  const onCafeteriaOpenMenuRef = useRef(onCafeteriaOpenMenu);
  const onSinkPromptChangeRef = useRef(onSinkPromptChange);
  const onWashHandsRef = useRef(onWashHands);
  const onGymSnapshotRef = useRef(onGymSnapshot);
  const onGymPlayerEmoteRef = useRef(onGymPlayerEmote);
  const onEmoteEndedRef = useRef(onEmoteEnded);
  const avatarRef = useRef<RobloxAvatarRig | null>(null);
  const worldRef = useRef<SchoolWorldHandle | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 5.5));
  const facingYawRef = useRef<number>(Math.PI);
  const greetTargetPosRef = useRef<{ x: number; z: number } | null>(null);
  const zoneCooldownRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    currentFloorRef.current = currentFloor;
  }, [currentFloor]);

  useEffect(() => {
    gradeRef.current = grade;
  }, [grade]);

  useEffect(() => {
    activeSubjectRef.current = activeSubject;
  }, [activeSubject]);

  useEffect(() => {
    isPausedRef.current = isPaused;
    if (controlsRef.current) {
      controlsRef.current.enabled = !isPaused;
    }
    if (isPaused) {
      keysRef.current = {};
    }
  }, [isPaused]);

  useEffect(() => {
    genderRef.current = gender;
    avatarRef.current?.setGender(gender);
  }, [gender]);

  useEffect(() => {
    equippedRef.current = equipped;
    avatarRef.current?.applyAccessories(equipped);
  }, [equipped]);

  useEffect(() => {
    avatarRef.current?.setShirtColor(shirtColor);
  }, [shirtColor]);

  useEffect(() => {
    trashPickupTokenRef.current = trashPickupToken;
  }, [trashPickupToken]);

  useEffect(() => {
    bookHuntActiveRef.current = bookHuntActive;
  }, [bookHuntActive]);

  useEffect(() => {
    bookHuntStartTokenRef.current = bookHuntStartToken;
  }, [bookHuntStartToken]);

  useEffect(() => {
    bookCollectTokenRef.current = bookCollectToken;
  }, [bookCollectToken]);

  useEffect(() => {
    onBookHuntStateChangeRef.current = onBookHuntStateChange;
  }, [onBookHuntStateChange]);

  useEffect(() => {
    onBookHuntOutcomeRef.current = onBookHuntOutcome;
  }, [onBookHuntOutcome]);

  useEffect(() => {
    activeInspectPosterRef.current = activeInspectPoster;
  }, [activeInspectPoster]);

  useEffect(() => {
    onPosterPromptChangeRef.current = onPosterPromptChange;
  }, [onPosterPromptChange]);

  useEffect(() => {
    onCourtyardTrafficChangeRef.current = onCourtyardTrafficChange;
  }, [onCourtyardTrafficChange]);

  useEffect(() => {
    onCrosswalkRewardRef.current = onCrosswalkReward;
  }, [onCrosswalkReward]);

  useEffect(() => {
    onCrosswalkPenaltyRef.current = onCrosswalkPenalty;
  }, [onCrosswalkPenalty]);

  useEffect(() => {
    onEnterZoneRef.current = onEnterZone;
  }, [onEnterZone]);

  useEffect(() => {
    onNearbyZoneChangeRef.current = onNearbyZoneChange;
  }, [onNearbyZoneChange]);

  useEffect(() => {
    onNearbyRef.current = onNearbyInactiveZone;
  }, [onNearbyInactiveZone]);

  useEffect(() => {
    onComingSoonRef.current = onNearbyComingSoon;
  }, [onNearbyComingSoon]);

  useEffect(() => {
    onTrashPromptChangeRef.current = onTrashPromptChange;
  }, [onTrashPromptChange]);

  useEffect(() => {
    onTrashOutcomeRef.current = onTrashOutcome;
  }, [onTrashOutcome]);

  useEffect(() => {
    onGymSnapshotRef.current = onGymSnapshot;
  }, [onGymSnapshot]);

  useEffect(() => {
    onGymPlayerEmoteRef.current = onGymPlayerEmote;
  }, [onGymPlayerEmote]);

  useEffect(() => {
    onEmoteEndedRef.current = onEmoteEnded;
  }, [onEmoteEnded]);

  useEffect(() => {
    if (!emoteRequest) return;
    avatarRef.current?.triggerEmote(emoteRequest.emote, emoteRequest.durationSec);
  }, [emoteRequest]);

  const inGymRef = useRef<boolean>(inGym);
  const prevInGymSwapRef = useRef<boolean>(inGym);
  const gymHandleRef = useRef<GymWorldHandle | null>(null);
  const inCourtyardRef = useRef<boolean>(inCourtyard);
  const prevInCourtyardSwapRef = useRef<boolean>(inCourtyard);
  const courtyardHandleRef = useRef<CourtyardWorldHandle | null>(null);
  const courtyardSpawnAtStreetSideRef = useRef<boolean>(courtyardSpawnAtStreetSide);
  const courtyardSpawnOriginRef = useRef<CampusBuildingId | 'street'>(courtyardSpawnOrigin);
  const courtyardActionTokenRef = useRef<number>(courtyardActionToken);
  const inLibraryRef = useRef<boolean>(inLibrary);
  const prevInLibrarySwapRef = useRef<boolean>(inLibrary);
  const libraryHandleRef = useRef<LibraryWorldHandle | null>(null);
  const libraryActionTokenRef = useRef<number>(libraryActionToken);
  const inCafeteriaRef = useRef<boolean>(inCafeteria);
  const prevInCafeteriaSwapRef = useRef<boolean>(inCafeteria);
  const cafeteriaHandleRef = useRef<CafeteriaWorldHandle | null>(null);
  const cafeteriaActionTokenRef = useRef<number>(cafeteriaActionToken);

  useEffect(() => {
    onEnterCampusBuildingRef.current = onEnterCampusBuilding;
  }, [onEnterCampusBuilding]);

  useEffect(() => {
    onLibraryPromptChangeRef.current = onLibraryPromptChange;
  }, [onLibraryPromptChange]);

  useEffect(() => {
    onLibraryOpenBookReaderRef.current = onLibraryOpenBookReader;
  }, [onLibraryOpenBookReader]);

  useEffect(() => {
    onLibraryShelveCompleteRef.current = onLibraryShelveComplete;
  }, [onLibraryShelveComplete]);

  useEffect(() => {
    onLibraryQuietViolationRef.current = onLibraryQuietViolation;
  }, [onLibraryQuietViolation]);

  useEffect(() => {
    onCafeteriaPromptChangeRef.current = onCafeteriaPromptChange;
  }, [onCafeteriaPromptChange]);

  useEffect(() => {
    onCafeteriaOpenMenuRef.current = onCafeteriaOpenMenu;
  }, [onCafeteriaOpenMenu]);

  useEffect(() => {
    speedMultiplierRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    sinkTriggerTokenRef.current = sinkTriggerToken;
  }, [sinkTriggerToken]);

  useEffect(() => {
    onSinkPromptChangeRef.current = onSinkPromptChange;
  }, [onSinkPromptChange]);

  useEffect(() => {
    onWashHandsRef.current = onWashHands;
  }, [onWashHands]);

  useEffect(() => {
    inGymRef.current = inGym;
  }, [inGym]);

  useEffect(() => {
    inCourtyardRef.current = inCourtyard;
  }, [inCourtyard]);

  useEffect(() => {
    inLibraryRef.current = inLibrary;
  }, [inLibrary]);

  useEffect(() => {
    inCafeteriaRef.current = inCafeteria;
  }, [inCafeteria]);

  useEffect(() => {
    courtyardSpawnAtStreetSideRef.current = courtyardSpawnAtStreetSide;
  }, [courtyardSpawnAtStreetSide]);

  useEffect(() => {
    courtyardSpawnOriginRef.current = courtyardSpawnOrigin;
  }, [courtyardSpawnOrigin]);

  useEffect(() => {
    courtyardActionTokenRef.current = courtyardActionToken;
  }, [courtyardActionToken]);

  useEffect(() => {
    libraryActionTokenRef.current = libraryActionToken;
  }, [libraryActionToken]);

  useEffect(() => {
    cafeteriaActionTokenRef.current = cafeteriaActionToken;
  }, [cafeteriaActionToken]);

  useEffect(() => {
    gymWearRef.current = gymWearEquipped;
    avatarRef.current?.setGymWear(inGym && gymWearEquipped);
  }, [inGym, gymWearEquipped]);

  useEffect(() => {
    gymFreeModeRef.current = gymFreeMode;
    if (inGym && gymHandleRef.current) {
      if (gymFreeMode) {
        gymHandleRef.current.setFreeMode?.(true);
      } else {
        gymHandleRef.current.setFreeMode?.(false);
        gymHandleRef.current.setLessonIndex(activePeLessonIndexRef.current);
      }
      onGymSnapshotRef.current(gymHandleRef.current.getSnapshot());
    }
  }, [inGym, gymFreeMode]);

  useEffect(() => {
    activePeLessonIndexRef.current = activePeLessonIndex;
    if (inGym && gymHandleRef.current && !gymFreeModeRef.current) {
      gymHandleRef.current.setFreeMode?.(false);
      gymHandleRef.current.setLessonIndex(activePeLessonIndex);
      onGymSnapshotRef.current(gymHandleRef.current.getSnapshot());
    }
  }, [inGym, activePeLessonIndex]);

  useEffect(() => {
    gymActionTokenRef.current = gymActionToken;
  }, [gymActionToken]);

  useEffect(() => {
    gymSpaceTokenRef.current = gymSpaceToken;
  }, [gymSpaceToken]);

  useEffect(() => {
    leaderboardRowsRef.current = leaderboardRows;
    if (!inGym && !inCourtyard && !inLibrary && !inCafeteria) {
      worldRef.current?.updateLeaderboardBoard?.(leaderboardRows);
    }
  }, [leaderboardRows, inGym, inCourtyard, inLibrary, inCafeteria, currentFloor, sceneHandle]);

  // Swap active world (school floor vs gymnasium vs outdoor campus vs library vs cafeteria)
  useEffect(() => {
    if (!sceneHandle) return;
    let cancelled = false;
    const { scene, castShadow, maxAnisotropy } = sceneHandle;
    const wasInGym = prevInGymSwapRef.current;
    const wasInCourtyard = prevInCourtyardSwapRef.current;
    const wasInLibrary = prevInLibrarySwapRef.current;
    const wasInCafeteria = prevInCafeteriaSwapRef.current;
    prevInGymSwapRef.current = inGym;
    prevInCourtyardSwapRef.current = inCourtyard;
    prevInLibrarySwapRef.current = inLibrary;
    prevInCafeteriaSwapRef.current = inCafeteria;

    if (worldRef.current) {
      scene.remove(worldRef.current.group);
      worldRef.current.dispose();
      worldRef.current = null;
      gymHandleRef.current = null;
      courtyardHandleRef.current = null;
      libraryHandleRef.current = null;
      cafeteriaHandleRef.current = null;
    }

    if (inGym) {
      clearPosterImageCache();
      scene.background = new THREE.Color(0xcbe5ff);
      scene.fog = new THREE.Fog(0xcbe5ff, 38, 78);
      onCourtyardTrafficChangeRef.current?.(null);
      onLibraryPromptChangeRef.current?.(null);
      onCafeteriaPromptChangeRef.current?.(null);

      void (async () => {
        const { buildGymWorld } = await import('../three/gymWorld');
        if (cancelled || !inGymRef.current) return;

        const gym = buildGymWorld(maxAnisotropy, castShadow);
        if (cancelled || !inGymRef.current) {
          gym.dispose();
          return;
        }

        if (gymFreeModeRef.current) {
          gym.setFreeMode?.(true);
        } else {
          gym.setLessonIndex(activePeLessonIndexRef.current);
        }
        scene.add(gym.group);
        worldRef.current = gym;
        gymHandleRef.current = gym;

        const pos = playerPosRef.current;
        pos.set(0, 0, 6.0);
        facingYawRef.current = Math.PI;
        zoneCooldownRef.current = 1.1;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(gymWearRef.current);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (controlsRef.current) {
          controlsRef.current.maxDistance = 14.5;
          controlsRef.current.maxPolarAngle = THREE.MathUtils.degToRad(70);
        }
        if (cameraRef.current) {
          const gymSpawnDist = 9.8;
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = gymSpawnDist * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x,
            _currentLookAt.y + gymSpawnDist * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z + horiz
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
        onNearbyZoneChangeRef.current?.(null);
        onNearbyRef.current(null);
        onComingSoonRef.current(null);
        onPosterPromptChangeRef.current?.(null);
        onGymSnapshotRef.current(gym.getSnapshot());
      })();
    } else if (inCourtyard) {
      clearPosterImageCache();
      scene.background = new THREE.Color(0x7dd3fc);
      scene.fog = new THREE.Fog(0xbae6fd, 62, 132);
      onLibraryPromptChangeRef.current?.(null);
      onCafeteriaPromptChangeRef.current?.(null);

      void (async () => {
        const { buildCourtyardWorld, getCourtyardSpawnForOrigin } = await import(
          '../three/courtyardWorld'
        );
        if (cancelled || !inCourtyardRef.current) return;

        const courtyard = buildCourtyardWorld(maxAnisotropy, castShadow);
        if (cancelled || !inCourtyardRef.current) {
          courtyard.dispose();
          return;
        }

        scene.add(courtyard.group);
        worldRef.current = courtyard;
        courtyardHandleRef.current = courtyard;

        const pos = playerPosRef.current;
        const spawnOrigin: CampusBuildingId | 'street' = courtyardSpawnAtStreetSideRef.current
          ? 'street'
          : courtyardSpawnOriginRef.current;
        const spawn = getCourtyardSpawnForOrigin(spawnOrigin);
        pos.set(spawn.x, 0, spawn.z);
        facingYawRef.current = spawn.yaw;
        zoneCooldownRef.current = 1.4;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(false);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (controlsRef.current) {
          controlsRef.current.maxDistance = 18.0;
          controlsRef.current.maxPolarAngle = MAX_POLAR_ANGLE;
        }
        if (cameraRef.current) {
          const campusDist = spawnOrigin === 'street' ? 9.8 : 10.6;
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = campusDist * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x - Math.sin(spawn.yaw) * horiz,
            _currentLookAt.y + campusDist * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z - Math.cos(spawn.yaw) * horiz
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
        onNearbyZoneChangeRef.current?.(null);
        onNearbyRef.current(null);
        onComingSoonRef.current(null);
        onPosterPromptChangeRef.current?.(null);
        onLibraryPromptChangeRef.current?.(null);
        onCafeteriaPromptChangeRef.current?.(null);
        onCourtyardTrafficChangeRef.current?.(courtyard.getTrafficLightState());
      })();
    } else if (inLibrary) {
      clearPosterImageCache();
      scene.background = new THREE.Color(0xfef3c7);
      scene.fog = new THREE.Fog(0xfef3c7, 34, 72);
      onCourtyardTrafficChangeRef.current?.(null);
      onCafeteriaPromptChangeRef.current?.(null);

      void (async () => {
        const { buildLibraryWorld } = await import('../three/libraryWorld');
        if (cancelled || !inLibraryRef.current) return;

        const lib = buildLibraryWorld(maxAnisotropy, castShadow);
        if (cancelled || !inLibraryRef.current) {
          lib.dispose();
          return;
        }

        scene.add(lib.group);
        worldRef.current = lib;
        libraryHandleRef.current = lib;

        const pos = playerPosRef.current;
        pos.set(0, 0, 5.8);
        facingYawRef.current = Math.PI;
        zoneCooldownRef.current = 1.3;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(false);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (controlsRef.current) {
          controlsRef.current.maxDistance = 14.5;
          controlsRef.current.maxPolarAngle = THREE.MathUtils.degToRad(70);
        }
        if (cameraRef.current) {
          const libZoom = 9.8;
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = libZoom * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x,
            _currentLookAt.y + libZoom * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z + horiz
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
        onNearbyZoneChangeRef.current?.(null);
        onNearbyRef.current(null);
        onComingSoonRef.current(null);
        onPosterPromptChangeRef.current?.(null);
        onLibraryPromptChangeRef.current?.({
          kind: null,
          shelvedCount: 0,
          totalBooks: 3,
          carryingBook: false,
        });
      })();
    } else if (inCafeteria) {
      clearPosterImageCache();
      scene.background = new THREE.Color(0xfff7ed);
      scene.fog = new THREE.Fog(0xfff7ed, 34, 72);
      onCourtyardTrafficChangeRef.current?.(null);
      onLibraryPromptChangeRef.current?.(null);

      void (async () => {
        const { buildCafeteriaWorld } = await import('../three/cafeteriaWorld');
        if (cancelled || !inCafeteriaRef.current) return;

        const cafe = buildCafeteriaWorld(maxAnisotropy, castShadow);
        if (cancelled || !inCafeteriaRef.current) {
          cafe.dispose();
          return;
        }

        scene.add(cafe.group);
        worldRef.current = cafe;
        cafeteriaHandleRef.current = cafe;

        const pos = playerPosRef.current;
        pos.set(0, 0, 5.8);
        facingYawRef.current = Math.PI;
        zoneCooldownRef.current = 1.3;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(false);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (controlsRef.current) {
          controlsRef.current.maxDistance = 14.5;
          controlsRef.current.maxPolarAngle = THREE.MathUtils.degToRad(70);
        }
        if (cameraRef.current) {
          const cafeZoom = 9.8;
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = cafeZoom * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x,
            _currentLookAt.y + cafeZoom * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z + horiz
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
        onNearbyZoneChangeRef.current?.(null);
        onNearbyRef.current(null);
        onComingSoonRef.current(null);
        onPosterPromptChangeRef.current?.(null);
        onCafeteriaPromptChangeRef.current?.({ kind: null });
      })();
    } else {
      scene.background = new THREE.Color(0xcbe5ff);
      scene.fog = new THREE.Fog(0xcbe5ff, 38, 78);
      onCourtyardTrafficChangeRef.current?.(null);
      onLibraryPromptChangeRef.current?.(null);
      onCafeteriaPromptChangeRef.current?.(null);

      if (controlsRef.current) {
        controlsRef.current.maxDistance = MAX_ZOOM_DIST;
        controlsRef.current.maxPolarAngle = MAX_POLAR_ANGLE;
      }
      const nextWorld = buildSchoolWorld(currentFloor, maxAnisotropy, castShadow, grade);
      nextWorld.updateLeaderboardBoard?.(leaderboardRowsRef.current);
      scene.add(nextWorld.group);
      worldRef.current = nextWorld;

      if (wasInGym) {
        const pos = playerPosRef.current;
        pos.set(-12.0, 0, 5.4);
        facingYawRef.current = Math.PI / 2;
        zoneCooldownRef.current = 1.4;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(false);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (cameraRef.current) {
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = DEFAULT_ZOOM_DIST * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x - horiz,
            _currentLookAt.y + DEFAULT_ZOOM_DIST * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
      } else if (wasInLibrary) {
        const pos = playerPosRef.current;
        pos.set(-11.4, 0, 6.8);
        facingYawRef.current = Math.PI / 2;
        zoneCooldownRef.current = 1.4;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(false);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (cameraRef.current) {
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = DEFAULT_ZOOM_DIST * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x - horiz,
            _currentLookAt.y + DEFAULT_ZOOM_DIST * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
      } else if (wasInCafeteria) {
        const pos = playerPosRef.current;
        pos.set(11.2, 0, 6.8);
        facingYawRef.current = -Math.PI / 2;
        zoneCooldownRef.current = 1.4;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(false);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (cameraRef.current) {
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = DEFAULT_ZOOM_DIST * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x + horiz,
            _currentLookAt.y + DEFAULT_ZOOM_DIST * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
      } else if (wasInCourtyard) {
        const pos = playerPosRef.current;
        pos.set(0, 0, 8.6);
        facingYawRef.current = Math.PI;
        zoneCooldownRef.current = 1.4;
        if (avatarRef.current) {
          avatarRef.current.setGymWear(false);
          avatarRef.current.root.position.copy(pos);
          avatarRef.current.root.rotation.y = facingYawRef.current;
        }
        if (cameraRef.current) {
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = DEFAULT_ZOOM_DIST * Math.cos(DEFAULT_PITCH);
          cameraRef.current.position.set(
            _currentLookAt.x,
            _currentLookAt.y + DEFAULT_ZOOM_DIST * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z + horiz
          );
          if (controlsRef.current) {
            controlsRef.current.target.copy(_currentLookAt);
            controlsRef.current.update();
          }
        }
      } else {
        avatarRef.current?.setGymWear(false);
      }
      onNearbyZoneChangeRef.current?.(null);
      onNearbyRef.current(null);
      onComingSoonRef.current(null);
      onPosterPromptChangeRef.current?.(null);
    }

    return () => {
      cancelled = true;
    };
  }, [sceneHandle, inGym, inCourtyard, inLibrary, inCafeteria, currentFloor, grade]);

  // Teleport player right in front of the Lift facing into the corridor when switching floors
  useEffect(() => {
    if (elevatorTeleportToken === 0) return;
    const pos = playerPosRef.current;
    pos.set(ELEVATOR_TRIGGER.spawnX, 0, ELEVATOR_TRIGGER.spawnZ);
    facingYawRef.current = 0; // Facing South (+Z) into the new floor corridor
    zoneCooldownRef.current = 1.25;

    if (avatarRef.current) {
      avatarRef.current.root.position.copy(pos);
      avatarRef.current.root.rotation.y = 0;
    }

    // Place OrbitControls behind the player (inside north wall) looking South (+Z) into the new floor corridor
    // so pressing W immediately walks forward out of the lift
    if (cameraRef.current) {
      _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
      const exitZoomDist = 6.6;
      const exitHoriz = exitZoomDist * Math.cos(DEFAULT_PITCH);
      cameraRef.current.position.set(
        _currentLookAt.x,
        _currentLookAt.y + exitZoomDist * Math.sin(DEFAULT_PITCH),
        _currentLookAt.z - exitHoriz
      );
      if (controlsRef.current) {
        controlsRef.current.target.copy(_currentLookAt);
        controlsRef.current.update();
      } else {
        cameraRef.current.lookAt(_currentLookAt);
      }
    }
  }, [elevatorTeleportToken]);

  // Reposition player to far street-side sidewalk if already in courtyard when a new morning starts
  useEffect(() => {
    if (courtyardSpawnToken === 0 || !inCourtyardRef.current || !courtyardHandleRef.current) return;
    const pos = playerPosRef.current;
    pos.set(0, 0, 15.5);
    facingYawRef.current = Math.PI;
    zoneCooldownRef.current = 1.3;
    if (avatarRef.current) {
      avatarRef.current.root.position.copy(pos);
      avatarRef.current.root.rotation.y = Math.PI;
    }
    if (cameraRef.current) {
      _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
      cameraRef.current.position.set(2.4, 5.4, 21.8);
      if (controlsRef.current) {
        controlsRef.current.target.copy(_currentLookAt);
        controlsRef.current.update();
      } else {
        cameraRef.current.lookAt(_currentLookAt);
      }
    }
  }, [courtyardSpawnToken]);

  // Nudge player gently back toward hall center when a modal closes so they don't re-trigger instantly
  useEffect(() => {
    if (nudgeToken === 0) return;
    const pos = playerPosRef.current;
    const toCenterX = 0 - pos.x;
    const toCenterZ = 1.5 - pos.z;
    const len = Math.hypot(toCenterX, toCenterZ);
    if (len > 0.1) {
      pos.x += (toCenterX / len) * 2.4;
      pos.z += (toCenterZ / len) * 2.4;
    }
    zoneCooldownRef.current = 1.15;
  }, [nudgeToken]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcbe5ff);
    scene.fog = new THREE.Fog(0xcbe5ff, 38, 78);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      54,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      185
    );
    const initPos = playerPosRef.current;
    _currentLookAt.set(initPos.x, initPos.y + 1.85, initPos.z);
    const initHoriz = DEFAULT_ZOOM_DIST * Math.cos(DEFAULT_PITCH);
    camera.position.set(
      _currentLookAt.x,
      _currentLookAt.y + DEFAULT_ZOOM_DIST * Math.sin(DEFAULT_PITCH),
      _currentLookAt.z + initHoriz
    );
    camera.lookAt(_currentLookAt);
    cameraRef.current = camera;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0xfef3c7, 0.55);
    hemiLight.position.set(0, 24, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
    sunLight.position.set(14, 24, 16);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 65;
    sunLight.shadow.camera.left = -20;
    sunLight.shadow.camera.right = 20;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -20;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.32);
    fillLight.position.set(-14, 12, -10);
    scene.add(fillLight);

    // Build initial active floor & player avatar
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const initialWorld = buildSchoolWorld(
      currentFloorRef.current,
      maxAnisotropy,
      !isSoftwareGl,
      gradeRef.current
    );
    initialWorld.updateLeaderboardBoard?.(leaderboardRowsRef.current);
    scene.add(initialWorld.group);
    worldRef.current = initialWorld;

    const avatar = createRobloxAvatar(shirtColor, equippedRef.current, !isSoftwareGl, {
      gender: genderRef.current,
    });
    avatar.root.position.copy(playerPosRef.current);
    avatar.root.rotation.y = facingYawRef.current;
    scene.add(avatar.root);
    avatarRef.current = avatar;
    setSceneHandle({ scene, castShadow: !isSoftwareGl, maxAnisotropy });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isPausedRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
        keysRef.current[code] = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
      renderer.domElement.style.cursor = 'grab';
    };

    // Official Three.js OrbitControls configured for Roblox-style 360° mouse/touch orbit & wheel zoom
    const canvasEl = renderer.domElement;
    const controls = new OrbitControls(camera, canvasEl);
    controls.target.copy(_currentLookAt);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.0;
    controls.minDistance = MIN_ZOOM_DIST;
    controls.maxDistance = MAX_ZOOM_DIST;
    controls.minPolarAngle = MIN_POLAR_ANGLE;
    controls.maxPolarAngle = MAX_POLAR_ANGLE;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.enabled = !isPausedRef.current;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      canvasEl.style.cursor = 'grabbing';
    };
    const onControlEnd = () => {
      canvasEl.style.cursor = 'grab';
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onCanvasPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onCanvasPointerUp = (e: PointerEvent) => {
      if (isPausedRef.current || !inGymRef.current || !gymHandleRef.current) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) return;
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      gymHandleRef.current.handlePointerClick(raycaster);
    };

    canvasEl.addEventListener('pointerdown', onCanvasPointerDown);
    canvasEl.addEventListener('pointerup', onCanvasPointerUp);

    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);
    canvasEl.addEventListener('contextmenu', onContextMenu);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let verticalVel = 0;
    let isGrounded = true;
    let stepSoundTimer = 0;
    let lastNearbyZoneKey = 'none';
    let lastNearbyInactive: ZoneId | null = null;
    let lastComingSoonId: ZoneId | null = null;
    let lastPosterPrompt: SubjectId | null = null;
    let lastSinkPrompt = false;
    let jumpLatch = false;
    let prevWantSpace = false;
    let lastGymActionToken = gymActionTokenRef.current;
    let lastGymSpaceToken = gymSpaceTokenRef.current;
    let lastCourtyardActionToken = courtyardActionTokenRef.current;
    let lastLibraryActionToken = libraryActionTokenRef.current;
    let lastCafeteriaActionToken = cafeteriaActionTokenRef.current;
    let lastSinkTriggerToken = sinkTriggerTokenRef.current;
    let lastNearReqPost = false;

    const libraryCallbacks: LibraryStepCallbacks = {
      onPromptChange: (prompt) => {
        onLibraryPromptChangeRef.current?.(prompt);
      },
      onOpenBookReader: () => {
        onLibraryOpenBookReaderRef.current?.();
      },
      onMiniQuestComplete: () => {
        onLibraryShelveCompleteRef.current?.();
      },
      onQuietViolation: (isPenalty) => {
        onLibraryQuietViolationRef.current?.(isPenalty);
      },
    };

    const cafeteriaCallbacks: CafeteriaStepCallbacks = {
      onPromptChange: (prompt) => {
        onCafeteriaPromptChangeRef.current?.(prompt);
      },
      onOpenMenu: () => {
        onCafeteriaOpenMenuRef.current?.();
      },
      onWashHands: () => {
        onWashHandsRef.current?.();
      },
    };
    let wasCameraOverridden = false;
    let wasInspectingView = false;
    let inspectReturnBlend = 0;
    let wasEmoteActive = false;

    const MOVE_SPEED = 8.4;
    const GRAVITY = -26.0;
    const PLAYER_RADIUS = 0.55;

    let lastTime = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;
    const npcDoorRequests: NpcDoorRequests = {};

    // 2-Stage Single-Trash Cleanliness Cycle (Spawn 1 -> 20s lifetime -> Pick up -> Carry to Bin 1.8m -> 35-45s respawn)
    const TRASH_PICKUP_DIST = 2.0;
    const TRASH_BIN_DROP_DIST = 1.8;
    const TRASH_LIFETIME_SEC = 20.0;
    const TRASH_INITIAL_DELAY_SEC = 4.0;
    const TRASH_RESPAWN_MIN_SEC = 35.0;
    const TRASH_RESPAWN_MAX_SEC = 45.0;

    const trashCycle: {
      phase: 'cooldown' | 'on_floor' | 'holding';
      activeFloor: FloorNumber;
      respawnTimer: number;
      heldTrash: { id: string; kind: TrashKind; label: string } | null;
      lastHandledToken: number;
      lastPromptSig: string;
    } = {
      phase: 'cooldown',
      activeFloor: currentFloorRef.current,
      respawnTimer: TRASH_INITIAL_DELAY_SEC,
      heldTrash: null,
      lastHandledToken: trashPickupTokenRef.current,
      lastPromptSig: '',
    };

    const emitTrashPrompt = (next: TrashPickupPrompt | null) => {
      const sig = next
        ? `${next.mode}:${next.trashId}:${Math.ceil(next.timeRemainingSec * 5)}`
        : 'none';
      if (sig !== trashCycle.lastPromptSig) {
        trashCycle.lastPromptSig = sig;
        onTrashPromptChangeRef.current(next);
      }
    };

    const clearTrashPrompt = () => {
      emitTrashPrompt(null);
    };

    const bookHuntCycle: {
      running: boolean;
      activeFloor: FloorNumber;
      timeRemaining: number;
      collected: number;
      total: number;
      lastStartToken: number;
      lastCollectToken: number;
      lastHudSig: string;
    } = {
      running: false,
      activeFloor: currentFloorRef.current,
      timeRemaining: 0,
      collected: 0,
      total: 5,
      lastStartToken: bookHuntStartTokenRef.current,
      lastCollectToken: bookCollectTokenRef.current,
      lastHudSig: '',
    };

    const emitBookHuntHud = (next: BookHuntHudState) => {
      const sig = next.active
        ? `on:${next.collected}:${next.total}:${Math.ceil(next.timeRemainingSec)}:${next.nearbyBookId ?? ''}`
        : 'off';
      if (sig !== bookHuntCycle.lastHudSig) {
        bookHuntCycle.lastHudSig = sig;
        onBookHuntStateChangeRef.current?.(next);
      }
    };

    const emitNearbyZone = (zone: WorldZone | null) => {
      const key = zone ? `${zone.floor}:${zone.id}:${zone.title}` : 'none';
      if (key !== lastNearbyZoneKey) {
        lastNearbyZoneKey = key;
        onNearbyZoneChangeRef.current?.(zone);
      }
    };

    const emitPosterPrompt = (subj: SubjectId | null) => {
      if (subj !== lastPosterPrompt) {
        lastPosterPrompt = subj;
        onPosterPromptChangeRef.current?.(subj);
      }
    };

    const emitSinkPrompt = (near: boolean) => {
      if (near !== lastSinkPrompt) {
        lastSinkPrompt = near;
        onSinkPromptChangeRef.current?.(near);
      }
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.08);
      elapsed += dt;

      const pos = playerPosRef.current;
      const activeWorld = worldRef.current;

      const camOverride =
        inGymRef.current && gymHandleRef.current ? gymHandleRef.current.getCameraOverride() : null;

      let inspectPoster: SchoolWallPosterHandle | null = null;
      if (!inGymRef.current && activeWorld && activeInspectPosterRef.current) {
        const targetPosterSubj = activeInspectPosterRef.current;
        for (let i = 0; i < activeWorld.posters.length; i++) {
          if (activeWorld.posters[i].subject === targetPosterSubj) {
            inspectPoster = activeWorld.posters[i];
            break;
          }
        }
      }
      avatar.root.visible = !inspectPoster;
      const movementLocked = Boolean(camOverride || inspectPoster);

      // Apply OrbitControls rotation/zoom/damping FIRST so camera-relative WASD uses the exact current frame's orientation
      if (!isPausedRef.current && !movementLocked && inspectReturnBlend <= 0) {
        controls.update();
      }

      if (!isPausedRef.current && activeWorld) {
        if (zoneCooldownRef.current > 0) {
          zoneCooldownRef.current = Math.max(0, zoneCooldownRef.current - dt);
        }

        const keys = keysRef.current;
        const vCtrl = virtualControlsRef.current;

        const moveForward = movementLocked
          ? 0
          : (keys['KeyW'] || keys['ArrowUp'] || vCtrl.up ? 1 : 0) -
            (keys['KeyS'] || keys['ArrowDown'] || vCtrl.down ? 1 : 0);
        const moveRight = movementLocked
          ? 0
          : (keys['KeyD'] || keys['ArrowRight'] || vCtrl.right ? 1 : 0) -
            (keys['KeyA'] || keys['ArrowLeft'] || vCtrl.left ? 1 : 0);

        // Camera-relative horizontal basis vectors:
        // W always moves forward along the camera's gaze projected onto the XZ floor plane,
        // D moves to the camera's right (forward × up), A to the left, S backward.
        camera.getWorldDirection(_camForward);
        _camForward.y = 0;
        if (_camForward.lengthSq() > 0.0001) {
          _camForward.normalize();
        } else {
          _camForward.set(0, 0, -1);
        }
        _camRight.crossVectors(_camForward, _upAxis).normalize();

        _moveVec
          .set(0, 0, 0)
          .addScaledVector(_camForward, moveForward)
          .addScaledVector(_camRight, moveRight);
        const moving = _moveVec.lengthSq() > 0.001;

        if (moving) {
          _moveVec.normalize();
          const effectiveMoveSpeed = MOVE_SPEED * Math.max(0.5, speedMultiplierRef.current);
          pos.x += _moveVec.x * effectiveMoveSpeed * dt;
          pos.z += _moveVec.z * effectiveMoveSpeed * dt;

          const targetYaw = Math.atan2(_moveVec.x, _moveVec.z);
          let angleDiff = targetYaw - facingYawRef.current;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          facingYawRef.current += angleDiff * (1 - Math.exp(-14 * dt));

          if (isGrounded) {
            stepSoundTimer -= dt;
            if (stepSoundTimer <= 0) {
              soundEngine.playStep();
              stepSoundTimer = 0.34;
            }
          }
        } else {
          stepSoundTimer = 0.08;
          // Gently orient avatar toward Ustoz when greeting them, otherwise toward camera during polite emotes
          if (isGrounded && avatar.isEmoteActive()) {
            const greetTarget = greetTargetPosRef.current;
            const desiredYaw = greetTarget
              ? Math.atan2(greetTarget.x - pos.x, greetTarget.z - pos.z)
              : Math.atan2(-_camForward.x, -_camForward.z);
            let angleDiff = desiredYaw - facingYawRef.current;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            facingYawRef.current += angleDiff * (1 - Math.exp(-9 * dt));
          }
        }

        const wantJump = movementLocked ? false : Boolean(keys['Space'] || vCtrl.jump);
        let gymConsumedSpace = false;

        if (inGymRef.current && gymHandleRef.current) {
          if (gymActionTokenRef.current !== lastGymActionToken) {
            lastGymActionToken = gymActionTokenRef.current;
            gymHandleRef.current.handleActionKey(pos);
          }

          const hudSpaceTap = gymSpaceTokenRef.current !== lastGymSpaceToken;
          if (hudSpaceTap) {
            lastGymSpaceToken = gymSpaceTokenRef.current;
          }
          const isSpacePressed = wantJump || hudSpaceTap;
          const justPressed = (wantJump && !prevWantSpace) || hudSpaceTap;
          const justReleased = !wantJump && prevWantSpace;
          prevWantSpace = wantJump;

          const spaceResult = gymHandleRef.current.handleSpaceInput(
            isSpacePressed,
            justPressed,
            justReleased,
            pos,
            isGrounded
          );

          if (spaceResult?.handled) {
            gymConsumedSpace = true;
          }
          if (spaceResult?.triggerPlayerEmote) {
            const { emote, duration } = spaceResult.triggerPlayerEmote;
            avatar.triggerEmote(emote, duration);
            onGymPlayerEmoteRef.current?.(emote, duration);
          }
          if (typeof spaceResult?.launchJumpVel === 'number' && isGrounded) {
            verticalVel = spaceResult.launchJumpVel;
            isGrounded = false;
            jumpLatch = true;
          }
        } else {
          lastGymActionToken = gymActionTokenRef.current;
          lastGymSpaceToken = gymSpaceTokenRef.current;
          prevWantSpace = wantJump;
        }

        if (!gymConsumedSpace) {
          if (wantJump && isGrounded && !jumpLatch) {
            verticalVel = 9.4;
            isGrounded = false;
            jumpLatch = true;
            soundEngine.playJump(false);
            if (inLibraryRef.current && libraryHandleRef.current) {
              libraryHandleRef.current.notifyPlayerJump(libraryCallbacks);
            }
          } else if (!wantJump) {
            jumpLatch = false;
          }
        }

        if (!isGrounded || pos.y > 0) {
          verticalVel += GRAVITY * dt;
          pos.y += verticalVel * dt;
          if (pos.y <= 0) {
            pos.y = 0;
            verticalVel = 0;
            isGrounded = true;
          }
        }

        // Clamp within current floor walls
        pos.x = THREE.MathUtils.clamp(pos.x, activeWorld.bounds.minX, activeWorld.bounds.maxX);
        pos.z = THREE.MathUtils.clamp(pos.z, activeWorld.bounds.minZ, activeWorld.bounds.maxZ);

        // Push out from current floor AABB colliders
        for (let i = 0; i < activeWorld.colliders.length; i++) {
          const box = activeWorld.colliders[i];
          const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
          const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
          const dx = pos.x - closestX;
          const dz = pos.z - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const overlap = PLAYER_RADIUS - dist;
              pos.x += (dx / dist) * overlap;
              pos.z += (dz / dist) * overlap;
            } else {
              pos.z = box.maxZ + PLAYER_RADIUS;
            }
          }
        }

        // Prevent walking through moving or stopped cars/school bus in courtyard
        if (inCourtyardRef.current && courtyardHandleRef.current) {
          courtyardHandleRef.current.resolveDynamicCollisions(pos, PLAYER_RADIUS);
          pos.x = THREE.MathUtils.clamp(pos.x, activeWorld.bounds.minX, activeWorld.bounds.maxX);
          pos.z = THREE.MathUtils.clamp(pos.z, activeWorld.bounds.minZ, activeWorld.bounds.maxZ);
        }

        avatar.root.position.copy(pos);
        avatar.root.rotation.y = facingYawRef.current;
        avatar.updateAnimation(dt, moving ? 1 : 0, !isGrounded, pos.y);

        // Check interactive zones (Gym exit vs Courtyard vs School Floor zones)
        if (inGymRef.current && gymHandleRef.current) {
          const ez = gymHandleRef.current.exitZone;
          const dist = Math.hypot(pos.x - ez.x, pos.z - ez.z);
          if (dist <= ez.radius && zoneCooldownRef.current <= 0) {
            zoneCooldownRef.current = 1.4;
            onEnterZoneRef.current('exit_gym');
          }

          gymHandleRef.current.stepGymGameplay(
            dt,
            elapsed,
            pos,
            moving,
            !isGrounded,
            facingYawRef.current,
            onGymSnapshotRef.current,
            (emote, dur) => {
              avatar.triggerEmote(emote, dur);
              onGymPlayerEmoteRef.current?.(emote, dur);
            }
          );
          clearTrashPrompt();
          emitPosterPrompt(null);
          emitNearbyZone(null);
          emitSinkPrompt(false);
          lastSinkTriggerToken = sinkTriggerTokenRef.current;
          lastCourtyardActionToken = courtyardActionTokenRef.current;
          lastCafeteriaActionToken = cafeteriaActionTokenRef.current;
        } else if (inCourtyardRef.current && courtyardHandleRef.current) {
          const cWorld = courtyardHandleRef.current;
          const nearReq = cWorld.isNearRequestPost(pos.x, pos.z);

          if (courtyardActionTokenRef.current !== lastCourtyardActionToken) {
            lastCourtyardActionToken = courtyardActionTokenRef.current;
            if (nearReq && cWorld.requestGreenLight()) {
              const snap = cWorld.getTrafficLightState();
              snap.nearRequestPost = true;
              onCourtyardTrafficChangeRef.current?.(snap);
            }
          }

          cWorld.stepCourtyard(dt, elapsed, pos, {
            onTrafficChange: (snap) => {
              snap.nearRequestPost = nearReq;
              lastNearReqPost = nearReq;
              onCourtyardTrafficChangeRef.current?.(snap);
            },
            onCrosswalkReward: () => {
              onCrosswalkRewardRef.current?.();
            },
            onCrosswalkPenalty: (reason) => {
              onCrosswalkPenaltyRef.current?.(reason);
            },
            onResetPlayerPos: (rx, rz) => {
              pos.set(rx, 0, rz);
              avatar.root.position.copy(pos);
            },
            onEnterBuilding: (building) => {
              if (zoneCooldownRef.current > 0) return;
              zoneCooldownRef.current = 1.4;
              if (onEnterCampusBuildingRef.current) {
                onEnterCampusBuildingRef.current(building);
              } else if (building === 'school') {
                onEnterZoneRef.current('exit_courtyard');
              }
            },
          });

          if (nearReq !== lastNearReqPost) {
            lastNearReqPost = nearReq;
            const snap = cWorld.getTrafficLightState();
            snap.nearRequestPost = nearReq;
            onCourtyardTrafficChangeRef.current?.(snap);
          }

          clearTrashPrompt();
          emitPosterPrompt(null);
          emitNearbyZone(null);
          emitSinkPrompt(false);
          lastSinkTriggerToken = sinkTriggerTokenRef.current;
          lastLibraryActionToken = libraryActionTokenRef.current;
          lastCafeteriaActionToken = cafeteriaActionTokenRef.current;
        } else if (inLibraryRef.current && libraryHandleRef.current) {
          const libWorld = libraryHandleRef.current;
          const ez = libWorld.exitTrigger;
          const distToExit = Math.hypot(pos.x - ez.x, pos.z - ez.z);
          if (distToExit <= ez.radius && zoneCooldownRef.current <= 0) {
            zoneCooldownRef.current = 1.4;
            onEnterZoneRef.current('exit_library');
          }

          if (libraryActionTokenRef.current !== lastLibraryActionToken) {
            lastLibraryActionToken = libraryActionTokenRef.current;
            libWorld.handleAction(libraryCallbacks);
          }

          libWorld.stepLibrary(dt, elapsed, pos, libraryCallbacks);
          clearTrashPrompt();
          emitPosterPrompt(null);
          emitNearbyZone(null);
          emitSinkPrompt(false);
          lastSinkTriggerToken = sinkTriggerTokenRef.current;
          lastCourtyardActionToken = courtyardActionTokenRef.current;
          lastCafeteriaActionToken = cafeteriaActionTokenRef.current;
        } else if (inCafeteriaRef.current && cafeteriaHandleRef.current) {
          const cafeWorld = cafeteriaHandleRef.current;
          const ez = cafeWorld.exitTrigger;
          const distToExit = Math.hypot(pos.x - ez.x, pos.z - ez.z);
          if (distToExit <= ez.radius && zoneCooldownRef.current <= 0) {
            zoneCooldownRef.current = 1.4;
            onEnterZoneRef.current('exit_cafeteria');
          }

          if (cafeteriaActionTokenRef.current !== lastCafeteriaActionToken) {
            lastCafeteriaActionToken = cafeteriaActionTokenRef.current;
            cafeWorld.handleAction(cafeteriaCallbacks);
          }

          cafeWorld.stepCafeteria(dt, elapsed, pos, cafeteriaCallbacks);
          clearTrashPrompt();
          emitPosterPrompt(null);
          emitNearbyZone(null);
          emitSinkPrompt(false);
          lastSinkTriggerToken = sinkTriggerTokenRef.current;
          lastCourtyardActionToken = courtyardActionTokenRef.current;
          lastLibraryActionToken = libraryActionTokenRef.current;
        } else {
          lastCourtyardActionToken = courtyardActionTokenRef.current;
          lastLibraryActionToken = libraryActionTokenRef.current;
          lastCafeteriaActionToken = cafeteriaActionTokenRef.current;
          const floorZones = getZonesForFloor(currentFloorRef.current, gradeRef.current);
          let foundActiveZone: WorldZone | null = null;
          let foundComingSoon: WorldZone | null = null;
          let foundInactive: ZoneId | null = null;

          if (!inspectPoster) {
            let closestZone: WorldZone | null = null;
            let closestDist = Infinity;
            for (let i = 0; i < floorZones.length; i++) {
              const z = floorZones[i];
              const dist = Math.hypot(pos.x - z.triggerX, pos.z - z.triggerZ);
              if (dist <= z.triggerRadius && dist < closestDist) {
                closestDist = dist;
                closestZone = z;
              }
            }

            if (closestZone) {
              if (closestZone.comingSoon) {
                foundComingSoon = closestZone;
              } else if (
                closestZone.id === 'elevator' ||
                closestZone.id === 'shop' ||
                closestZone.id === 'schedule' ||
                closestZone.id === 'leaderboard' ||
                closestZone.id === 'pe' ||
                closestZone.id === 'courtyard' ||
                closestZone.id === 'library' ||
                closestZone.id === activeSubjectRef.current
              ) {
                foundActiveZone = closestZone;
              } else {
                foundInactive = closestZone.id;
              }
            }
          }

          emitNearbyZone(foundActiveZone);
          if (foundInactive !== lastNearbyInactive) {
            lastNearbyInactive = foundInactive;
            onNearbyRef.current(foundInactive);
          }
          const nextCsId = foundComingSoon?.id ?? null;
          if (nextCsId !== lastComingSoonId) {
            lastComingSoonId = nextCsId;
            onComingSoonRef.current(foundComingSoon);
          }

          // Detect nearest Uzbek School Wall Poster within 2.45 units
          let nearestPoster: SubjectId | null = null;
          if (!inspectPoster && activeWorld.posters.length > 0) {
            let nearestPosterDist = 2.45;
            for (let i = 0; i < activeWorld.posters.length; i++) {
              const p = activeWorld.posters[i];
              const d = Math.hypot(pos.x - p.triggerX, pos.z - p.triggerZ);
              if (d <= nearestPosterDist) {
                nearestPosterDist = d;
                nearestPoster = p.subject;
              }
            }
          }
          emitPosterPrompt(nearestPoster);
          emitSinkPrompt(false);
          lastSinkTriggerToken = sinkTriggerTokenRef.current;

          const timersFrozen = Boolean(inspectPoster || activeInspectPosterRef.current);

          if (!timersFrozen) {

          // 2-Stage Single-Trash Cleanliness Cycle (only inside school corridors)
          if (trashCycle.activeFloor !== activeWorld.floor) {
            trashCycle.activeFloor = activeWorld.floor;
            if (trashCycle.phase === 'on_floor') {
              trashCycle.phase = 'cooldown';
              trashCycle.respawnTimer = 4.0;
              clearTrashPrompt();
            }
            trashCycle.lastHandledToken = trashPickupTokenRef.current;
          }

          if (trashCycle.phase === 'cooldown') {
            trashCycle.lastHandledToken = trashPickupTokenRef.current;
            clearTrashPrompt();
            trashCycle.respawnTimer -= dt;
            if (trashCycle.respawnTimer <= 0) {
              activeWorld.spawnRandomTrash(pos);
              trashCycle.phase = 'on_floor';
            }
          } else if (trashCycle.phase === 'on_floor') {
            const activeTrash = activeWorld.getActiveTrash();
            if (!activeTrash) {
              trashCycle.phase = 'cooldown';
              trashCycle.respawnTimer =
                TRASH_RESPAWN_MIN_SEC +
                Math.random() * (TRASH_RESPAWN_MAX_SEC - TRASH_RESPAWN_MIN_SEC);
              clearTrashPrompt();
            } else {
              activeTrash.lifetimeRemaining -= dt;
              const distToTrash = Math.hypot(pos.x - activeTrash.x, pos.z - activeTrash.z);
              const pickupTriggered = trashPickupTokenRef.current !== trashCycle.lastHandledToken;

              if (pickupTriggered) {
                trashCycle.lastHandledToken = trashPickupTokenRef.current;
                if (distToTrash <= TRASH_PICKUP_DIST + 0.35) {
                  const picked = {
                    id: activeTrash.id,
                    kind: activeTrash.kind,
                    label: activeTrash.label,
                  };
                  activeWorld.clearActiveTrash();
                  trashCycle.phase = 'holding';
                  trashCycle.heldTrash = picked;
                  avatar.setHeldTrash(picked.kind);
                  soundEngine.playEquip();
                  emitTrashPrompt({
                    mode: 'carrying',
                    trashId: picked.id,
                    trashKind: picked.kind,
                    trashLabel: picked.label,
                    timeRemainingSec: 0,
                    totalTimeSec: TRASH_LIFETIME_SEC,
                  });
                }
              } else if (activeTrash.lifetimeRemaining <= 0) {
                const expiredId = activeTrash.id;
                const expiredLabel = activeTrash.label;
                activeWorld.clearActiveTrash();
                trashCycle.phase = 'cooldown';
                trashCycle.respawnTimer =
                  TRASH_RESPAWN_MIN_SEC +
                  Math.random() * (TRASH_RESPAWN_MAX_SEC - TRASH_RESPAWN_MIN_SEC);
                clearTrashPrompt();
                onTrashOutcomeRef.current({
                  kind: 'expired',
                  trashId: expiredId,
                  trashLabel: expiredLabel,
                });
              } else if (distToTrash <= TRASH_PICKUP_DIST) {
                emitTrashPrompt({
                  mode: 'pickup',
                  trashId: activeTrash.id,
                  trashKind: activeTrash.kind,
                  trashLabel: activeTrash.label,
                  timeRemainingSec: Math.max(0, activeTrash.lifetimeRemaining),
                  totalTimeSec: activeTrash.totalLifetime,
                });
              } else {
                clearTrashPrompt();
              }
            }
          } else if (trashCycle.phase === 'holding') {
            const held = trashCycle.heldTrash;
            if (!held) {
              trashCycle.phase = 'cooldown';
              trashCycle.respawnTimer =
                TRASH_RESPAWN_MIN_SEC +
                Math.random() * (TRASH_RESPAWN_MAX_SEC - TRASH_RESPAWN_MIN_SEC);
              avatar.setHeldTrash(null);
              clearTrashPrompt();
            } else {
              let minBinDist = Infinity;
              for (let i = 0; i < activeWorld.trashBins.length; i++) {
                const bin = activeWorld.trashBins[i];
                const d = Math.hypot(pos.x - bin.x, pos.z - bin.z);
                if (d < minBinDist) minBinDist = d;
              }
              const nearBin = minBinDist <= TRASH_BIN_DROP_DIST;
              const dropTriggered = trashPickupTokenRef.current !== trashCycle.lastHandledToken;

              if (dropTriggered) {
                trashCycle.lastHandledToken = trashPickupTokenRef.current;
                if (nearBin) {
                  trashCycle.heldTrash = null;
                  trashCycle.phase = 'cooldown';
                  trashCycle.respawnTimer =
                    TRASH_RESPAWN_MIN_SEC +
                    Math.random() * (TRASH_RESPAWN_MAX_SEC - TRASH_RESPAWN_MIN_SEC);
                  avatar.setHeldTrash(null);
                  clearTrashPrompt();
                  onTrashOutcomeRef.current({
                    kind: 'deposited',
                    trashId: held.id,
                    trashLabel: held.label,
                  });
                }
              } else {
                emitTrashPrompt({
                  mode: nearBin ? 'dropoff' : 'carrying',
                  trashId: held.id,
                  trashKind: held.kind,
                  trashLabel: held.label,
                  timeRemainingSec: 0,
                  totalTimeSec: TRASH_LIFETIME_SEC,
                });
              }
            }
          }

          npcUpdateRef.current?.(dt, elapsed, activeSubjectRef.current, pos, npcDoorRequests);

          // 3D "Yo'qolgan Kitoblarni Yig'ish" Break-Time Mini-Game Loop
          if (
            bookHuntStartTokenRef.current !== bookHuntCycle.lastStartToken &&
            activeWorld.startBookHunt
          ) {
            bookHuntCycle.lastStartToken = bookHuntStartTokenRef.current;
            bookHuntCycle.lastCollectToken = bookCollectTokenRef.current;
            const spawned = activeWorld.startBookHunt(pos);
            bookHuntCycle.running = spawned.length > 0;
            bookHuntCycle.activeFloor = activeWorld.floor;
            bookHuntCycle.timeRemaining = 60.0;
            bookHuntCycle.collected = 0;
            bookHuntCycle.total = spawned.length;
            emitBookHuntHud({
              active: true,
              collected: 0,
              total: spawned.length,
              timeRemainingSec: 60.0,
              nearbyBookId: null,
            });
          } else if (bookHuntCycle.running) {
            if (!bookHuntActiveRef.current || bookHuntCycle.activeFloor !== activeWorld.floor) {
              activeWorld.clearBookHunt?.();
              bookHuntCycle.running = false;
              emitBookHuntHud({
                active: false,
                collected: 0,
                total: 5,
                timeRemainingSec: 0,
                nearbyBookId: null,
              });
            } else {
              bookHuntCycle.timeRemaining = Math.max(0, bookHuntCycle.timeRemaining - dt);
              const books = activeWorld.getActiveBooks?.() ?? [];
              let nearestId: string | null = null;
              let nearestDist = 2.15;
              for (let i = 0; i < books.length; i++) {
                const b = books[i];
                if (b.collected) continue;
                const d = Math.hypot(pos.x - b.x, pos.z - b.z);
                if (d <= nearestDist) {
                  nearestDist = d;
                  nearestId = b.id;
                }
              }

              if (bookCollectTokenRef.current !== bookHuntCycle.lastCollectToken) {
                bookHuntCycle.lastCollectToken = bookCollectTokenRef.current;
                if (nearestId && activeWorld.collectBook?.(nearestId)) {
                  bookHuntCycle.collected += 1;
                  soundEngine.playTrashCollect();
                  if (bookHuntCycle.collected >= bookHuntCycle.total) {
                    const doneCollected = bookHuntCycle.collected;
                    const doneTotal = bookHuntCycle.total;
                    activeWorld.clearBookHunt?.();
                    bookHuntCycle.running = false;
                    emitBookHuntHud({
                      active: false,
                      collected: doneCollected,
                      total: doneTotal,
                      timeRemainingSec: 0,
                      nearbyBookId: null,
                    });
                    onBookHuntOutcomeRef.current?.({
                      collected: doneCollected,
                      total: doneTotal,
                      reason: 'completed',
                    });
                    nearestId = null;
                  }
                }
              }

              if (bookHuntCycle.running) {
                if (bookHuntCycle.timeRemaining <= 0) {
                  const expCollected = bookHuntCycle.collected;
                  const expTotal = bookHuntCycle.total;
                  activeWorld.clearBookHunt?.();
                  bookHuntCycle.running = false;
                  emitBookHuntHud({
                    active: false,
                    collected: expCollected,
                    total: expTotal,
                    timeRemainingSec: 0,
                    nearbyBookId: null,
                  });
                  onBookHuntOutcomeRef.current?.({
                    collected: expCollected,
                    total: expTotal,
                    reason: 'expired',
                  });
                } else {
                  emitBookHuntHud({
                    active: true,
                    collected: bookHuntCycle.collected,
                    total: bookHuntCycle.total,
                    timeRemainingSec: bookHuntCycle.timeRemaining,
                    nearbyBookId: nearestId,
                  });
                }
              }
            }
          }
          } else {
            trashCycle.lastHandledToken = trashPickupTokenRef.current;
            bookHuntCycle.lastStartToken = bookHuntStartTokenRef.current;
            bookHuntCycle.lastCollectToken = bookCollectTokenRef.current;
          }
        }
      } else {
        trashCycle.lastHandledToken = trashPickupTokenRef.current;
        bookHuntCycle.lastStartToken = bookHuntStartTokenRef.current;
        bookHuntCycle.lastCollectToken = bookCollectTokenRef.current;
        avatar.updateAnimation(dt, 0, false, pos.y);
      }

      const nowEmoteActive = avatar.isEmoteActive();
      if (wasEmoteActive && !nowEmoteActive) {
        greetTargetPosRef.current = null;
        onEmoteEndedRef.current?.();
      }
      wasEmoteActive = nowEmoteActive;

      if (activeWorld) {
        activeWorld.updateWorld(
          dt,
          elapsed,
          activeSubjectRef.current,
          pos,
          npcDoorRequests,
          trashCycle.phase === 'holding'
        );
      }

      // Camera handling: Shashka 3D board override vs Wall Poster close-up vs normal third-person follow
      if (camOverride) {
        wasCameraOverridden = true;
        wasInspectingView = false;
        inspectReturnBlend = 0;
        controls.enabled = false;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camOverride.position.x, 9, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camOverride.position.y, 9, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camOverride.position.z, 9, dt);
        _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, camOverride.target.x, 9, dt);
        _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, camOverride.target.y, 9, dt);
        _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, camOverride.target.z, 9, dt);
        controls.target.copy(_currentLookAt);
        camera.lookAt(_currentLookAt);
      } else if (inspectPoster) {
        if (!wasInspectingView) {
          _savedInspectOffset.subVectors(camera.position, _currentLookAt);
          if (_savedInspectOffset.lengthSq() < 4) {
            const horiz = DEFAULT_ZOOM_DIST * Math.cos(DEFAULT_PITCH);
            _savedInspectOffset.set(0, DEFAULT_ZOOM_DIST * Math.sin(DEFAULT_PITCH), horiz);
          }
        }
        wasInspectingView = true;
        inspectReturnBlend = 0;
        controls.enabled = false;

        // Place camera perpendicularly centered in front of the framed poster, scaling distance cleanly for narrow viewports
        const normDx = inspectPoster.camX - inspectPoster.lookAtX;
        const normDz = inspectPoster.camZ - inspectPoster.lookAtZ;
        const normLen = Math.hypot(normDx, normDz) || 1;
        const nx = normDx / normLen;
        const nz = normDz / normLen;
        const paddedHalfW = 1.3;
        const paddedHalfH = 0.92;
        const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        const safeAspect = Math.max(0.45, camera.aspect);
        const neededDist = Math.max(
          paddedHalfH / tanHalfFov,
          paddedHalfW / (tanHalfFov * safeAspect)
        );
        const camDist = THREE.MathUtils.clamp(neededDist, 2.0, 5.4);

        _inspectTargetLook.set(inspectPoster.lookAtX, inspectPoster.lookAtY, inspectPoster.lookAtZ);
        _inspectTargetCam.set(
          inspectPoster.lookAtX + nx * camDist,
          inspectPoster.lookAtY,
          inspectPoster.lookAtZ + nz * camDist
        );

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _inspectTargetCam.x, 7.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _inspectTargetCam.y, 7.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _inspectTargetCam.z, 7.5, dt);
        _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _inspectTargetLook.x, 8.5, dt);
        _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _inspectTargetLook.y, 8.5, dt);
        _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _inspectTargetLook.z, 8.5, dt);
        controls.target.copy(_currentLookAt);
        camera.lookAt(_currentLookAt);
      } else {
        if (wasInspectingView) {
          wasInspectingView = false;
          inspectReturnBlend = 0.55;
        }

        if (wasCameraOverridden) {
          wasCameraOverridden = false;
          controls.enabled = !isPausedRef.current;
          _currentLookAt.set(pos.x, pos.y + 1.85, pos.z);
          const horiz = DEFAULT_ZOOM_DIST * Math.cos(DEFAULT_PITCH);
          camera.position.set(
            _currentLookAt.x,
            _currentLookAt.y + DEFAULT_ZOOM_DIST * Math.sin(DEFAULT_PITCH),
            _currentLookAt.z + horiz
          );
          controls.target.copy(_currentLookAt);
          controls.update();
        } else if (inspectReturnBlend > 0) {
          inspectReturnBlend = Math.max(0, inspectReturnBlend - dt);
          controls.enabled = false;
          _camLookAt.set(pos.x, pos.y + 1.85, pos.z);
          _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _camLookAt.x, 9, dt);
          _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _camLookAt.y, 9, dt);
          _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _camLookAt.z, 9, dt);
          _inspectTargetCam.copy(_camLookAt).add(_savedInspectOffset);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _inspectTargetCam.x, 9, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _inspectTargetCam.y, 9, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _inspectTargetCam.z, 9, dt);
          controls.target.copy(_currentLookAt);
          camera.lookAt(_currentLookAt);
          if (inspectReturnBlend <= 0 || camera.position.distanceToSquared(_inspectTargetCam) < 0.008) {
            inspectReturnBlend = 0;
            controls.enabled = !isPausedRef.current;
            controls.update();
          }
        } else {
          // Smoothly follow moving player avatar by translating camera + OrbitControls target together
          _prevLookAt.copy(_currentLookAt);
          _camLookAt.set(pos.x, pos.y + 1.85, pos.z);
          _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _camLookAt.x, 10, dt);
          _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _camLookAt.y, 10, dt);
          _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _camLookAt.z, 10, dt);
          _deltaLookAt.subVectors(_currentLookAt, _prevLookAt);

          camera.position.add(_deltaLookAt);
          controls.target.copy(_currentLookAt);
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      clearTrashPrompt();
      emitNearbyZone(null);
      emitPosterPrompt(null);
      emitBookHuntHud({
        active: false,
        collected: 0,
        total: 5,
        timeRemainingSec: 0,
        nearbyBookId: null,
      });
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      controlsRef.current = null;
      canvasEl.removeEventListener('pointerdown', onCanvasPointerDown);
      canvasEl.removeEventListener('pointerup', onCanvasPointerUp);
      canvasEl.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      avatar.dispose();
      if (worldRef.current) {
        scene.remove(worldRef.current.group);
        worldRef.current.dispose();
        worldRef.current = null;
      }
      clearPosterImageCache();
      envTarget.dispose();
      renderer.dispose();
      avatarRef.current = null;
      cameraRef.current = null;
      setSceneHandle(null);
    };
  }, [virtualControlsRef]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-sky-100 text-slate-800 p-6">
        <div className="max-w-md bg-white rounded-2xl p-6 shadow-lg border border-slate-200 text-center">
          <h2 className="text-xl font-bold mb-2">3D Grafika yuklanmadi</h2>
          <p className="text-sm text-slate-600">
            Brauzeringizda WebGL qo‘llab-quvvatlanmayapti. Iltimos, zamonaviy brauzerda qayta urinib ko‘ring.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-sky-100" />
      <SchoolNPCs
        scene={sceneHandle?.scene ?? null}
        castShadow={sceneHandle?.castShadow ?? false}
        currentFloor={currentFloor}
        grade={grade}
        inGym={inGym}
        inCourtyard={inCourtyard}
        inLibrary={inLibrary}
        inCafeteria={inCafeteria}
        paused={isPaused || activeInspectPoster !== null}
        npcUpdateRef={npcUpdateRef}
        greetTriggerToken={greetTriggerToken}
        onTeacherGreetingPromptChange={onTeacherGreetingPromptChange}
        onTeacherGreetingOutcome={(outcome) => {
          if (outcome.kind === 'reward') {
            greetTargetPosRef.current = { x: outcome.teacherX, z: outcome.teacherZ };
          }
          onTeacherGreetingOutcome(outcome);
        }}
      />
    </>
  );
};
