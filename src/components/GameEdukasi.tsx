import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Hammer,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { GAME_WASTE_ITEMS, GameWasteItem, WasteBinType } from '../data/stemData';
import {
  buildCraftShowcaseMesh,
  buildSortingBinMesh,
  buildWasteItemMesh,
  createConveyorBeltTexture,
  createCourtyardFloorTexture,
} from '../game3d/wasteModels';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type Difficulty = 'santai' | 'tantangan' | 'kilat';
type CameraPreset = 'workshop' | 'closeup' | 'overhead';

interface ActiveBeltActor {
  uid: number;
  data: GameWasteItem;
  progress: number; // 0 to 100 along X
  laneOffsetZ: number;
  mesh: THREE.Group;
}

interface FlyingActor {
  mesh: THREE.Group;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  t: number; // 0 to 1
}

interface GameStats {
  score: number;
  combo: number;
  maxCombo: number;
  lives: number;
  timeLeft: number;
  correctCount: number;
  wrongCount: number;
  savedGrams: number;
  craftsBuilt: number;
  craftCharge: number; // 0 to 3
}

interface FeedbackToast {
  kind: 'success' | 'craft' | 'error';
  message: string;
}

const BEST_SCORE_KEY = 'misi-limbah-game3d-best-v1';

const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; duration: number; speedPerSec: number; spawnMs: number; desc: string }
> = {
  santai: {
    label: 'Santai',
    duration: 65,
    speedPerSec: 11,
    spawnMs: 2250,
    desc: 'Laju ban berjalan lambat, ideal untuk mengenal bentuk 3D limbah.',
  },
  tantangan: {
    label: 'Tantangan',
    duration: 60,
    speedPerSec: 15.5,
    spawnMs: 1700,
    desc: 'Kecepatan seimbang untuk melatih ketepatan pilah dan rakit STEM.',
  },
  kilat: {
    label: 'Kilat',
    duration: 50,
    speedPerSec: 21,
    spawnMs: 1250,
    desc: 'Laju cepat untuk menguji refleks di bengkel daur ulang 3D.',
  },
};

const BIN_OPTIONS: {
  type: WasteBinType;
  keyHint: string;
  title: string;
  subtitle: string;
  worldX: number;
  btnClass: string;
}[] = [
  {
    type: 'organik',
    keyHint: '1',
    title: 'Organik',
    subtitle: 'Kompos alami',
    worldX: -2.6,
    btnClass: 'border-emerald-500 bg-emerald-50 text-emerald-950 hover:bg-emerald-100',
  },
  {
    type: 'anorganik-lunak',
    keyHint: '2',
    title: 'Anorganik Lunak',
    subtitle: 'Plastik lentur',
    worldX: 0,
    btnClass: 'border-sky-500 bg-sky-50 text-sky-950 hover:bg-sky-100',
  },
  {
    type: 'anorganik-keras',
    keyHint: '3',
    title: 'Anorganik Keras',
    subtitle: 'Logam & kaca',
    worldX: 2.6,
    btnClass: 'border-amber-500 bg-amber-50 text-amber-950 hover:bg-amber-100',
  },
];

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; lookAt: [number, number, number] }
> = {
  workshop: {
    label: 'Sudut Bengkel',
    pos: [0, 5.4, 8.6],
    lookAt: [0, 1.0, 0.4],
  },
  closeup: {
    label: 'Fokus Jalur',
    pos: [-1.4, 3.8, 6.2],
    lookAt: [0.3, 1.1, 0.2],
  },
  overhead: {
    label: 'Dari Atas',
    pos: [0, 8.8, 4.4],
    lookAt: [0, 0.8, 0.6],
  },
};

// Module-scope reusable math objects for zero-GC animation loop
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();
const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3(0, 1.0, 0.4);

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => {
          if ('map' in m && m.map) (m.map as THREE.Texture).dispose();
          m.dispose();
        });
      } else {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat.map) mat.map.dispose();
        mat.dispose();
      }
    }
  });
}

interface GameEdukasiProps {
  onBackHome: () => void;
}

export function GameEdukasi({ onBackHome }: GameEdukasiProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('tantangan');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('workshop');
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [activeTargetInfo, setActiveTargetInfo] = useState<{
    name: string;
    massGrams: number;
  } | null>(null);
  const [feedback, setFeedback] = useState<FeedbackToast | null>(null);

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    combo: 1,
    maxCombo: 1,
    lives: 3,
    timeLeft: DIFFICULTY_CONFIG.tantangan.duration,
    correctCount: 0,
    wrongCount: 0,
    savedGrams: 0,
    craftsBuilt: 0,
    craftCharge: 0,
  });

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Mutable simulation refs so Three.js loop never tears down on React UI updates
  const gameStateRef = useRef<GameState>(gameState);
  const difficultyRef = useRef<Difficulty>(difficulty);
  const cameraPresetRef = useRef<CameraPreset>(cameraPreset);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  useEffect(() => {
    difficultyRef.current = difficulty;
  }, [difficulty]);
  useEffect(() => {
    cameraPresetRef.current = cameraPreset;
  }, [cameraPreset]);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Bridge refs into the Three.js scene manager
  const sceneOpsRef = useRef<{
    spawnInitial: () => void;
    clearItems: () => void;
    sortActiveIntoBin: (bin: WasteBinType) => void;
  } | null>(null);

  const playTone = useCallback((type: 'good' | 'craft' | 'bad' | 'over') => {
    if (!soundEnabledRef.current) return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'good') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.09);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'craft') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
        osc.frequency.setValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
      } else if (type === 'bad') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.linearRampToValueAtTime(145, now + 0.16);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554.37, now + 0.1);
        osc.frequency.setValueAtTime(659.25, now + 0.2);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.42);
      }
    } catch {
      // Ignore Web Audio errors
    }
  }, []);

  const finishGame = useCallback(
    (finalScore: number) => {
      setGameState('GAME_OVER');
      playTone('over');
      setBestScore((prev) => {
        const nextBest = Math.max(prev, finalScore);
        try {
          window.localStorage.setItem(BEST_SCORE_KEY, String(nextBest));
        } catch {
          // Ignore storage errors
        }
        return nextBest;
      });
    },
    [playTone]
  );

  // Mount Three.js scene once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    // 1. Software-WebGL Detection
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = mount.clientWidth || 960;
    const height = mount.clientHeight || 540;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    // 2. Scene, Fog & Studio Environment Reflections
    const scene = new THREE.Scene();
    const skyColor = new THREE.Color(0xdce8f2);
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2(0xdce8f2, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.workshop.pos);
    camera.lookAt(...CAMERA_PRESETS.workshop.lookAt);

    // 4. Three-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x64748b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(5.5, 9.5, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.7);
    rimLight.position.set(-6, 5, -6);
    scene.add(rimLight);

    // 5. School Courtyard Floor & Natural Perimeter Trees
    const floorTex = createCourtyardFloorTexture(maxAnisotropy);
    const floorGeo = new THREE.PlaneGeometry(54, 54);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.88,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Background courtyard planters / trees (composite 2-3 parts, grounded)
    const treeGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
    const treeCoords: [number, number][] = [
      [-7.5, -5.2],
      [-4.2, -6.5],
      [4.5, -6.2],
      [8.0, -4.8],
      [-8.5, 1.5],
      [8.5, 1.8],
    ];
    treeCoords.forEach(([tx, tz]) => {
      const t = new THREE.Group();
      t.position.set(tx, 0, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.6, 8), trunkMat);
      trunk.position.y = 0.8;
      trunk.castShadow = true;
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), canopyMat);
      c1.position.y = 2.0;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), canopyMat);
      c2.position.set(0.35, 2.5, -0.2);
      t.add(trunk, c1, c2);
      treeGroup.add(t);
    });
    scene.add(treeGroup);

    // 6. 3D Motorized Conveyor Belt Assembly (grounded at y = 0)
    const conveyorGroup = new THREE.Group();
    conveyorGroup.position.set(0, 0, -1.25);

    const beltTex = createConveyorBeltTexture(maxAnisotropy);
    const beltMat = new THREE.MeshStandardMaterial({
      map: beltTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.45,
      metalness: 0.55,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x059669,
      roughness: 0.4,
      metalness: 0.25,
    });

    // Belt top surface (y = 1.15)
    const beltSurface = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.14, 1.55), beltMat);
    beltSurface.position.set(0, 1.08, 0);
    beltSurface.receiveShadow = true;
    conveyorGroup.add(beltSurface);

    // Side rails
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.22, 0.1), railMat);
    frontRail.position.set(0, 1.14, 0.82);
    frontRail.castShadow = true;
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.22, 0.1), railMat);
    backRail.position.set(0, 1.14, -0.82);
    backRail.castShadow = true;
    conveyorGroup.add(frontRail, backRail);

    // 4 steel support legs (grounded y = 0 to y = 1.08)
    const legPositions: [number, number][] = [
      [-4.2, -0.68],
      [-4.2, 0.68],
      [4.2, -0.68],
      [4.2, 0.68],
    ];
    legPositions.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.08, 10), frameMat);
      leg.position.set(lx, 0.54, lz);
      leg.castShadow = true;
      conveyorGroup.add(leg);
    });

    // End rollers
    const rollers: THREE.Mesh[] = [];
    [-4.85, 4.85].forEach((rx) => {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.58, 14), frameMat);
      roller.rotation.x = Math.PI / 2;
      roller.position.set(rx, 1.08, 0);
      rollers.push(roller);
      conveyorGroup.add(roller);
    });
    scene.add(conveyorGroup);

    // 7. Three 3D Sorting Bins in front of Conveyor
    const binEntries: Record<
      WasteBinType,
      { group: THREE.Group; lid: THREE.Group; worldPos: THREE.Vector3; lidTargetX: number }
    > = {} as Record<
      WasteBinType,
      { group: THREE.Group; lid: THREE.Group; worldPos: THREE.Vector3; lidTargetX: number }
    >;

    const clickableBinMeshes: THREE.Object3D[] = [];
    BIN_OPTIONS.forEach((b) => {
      const built = buildSortingBinMesh(b.type, maxAnisotropy);
      built.group.position.set(b.worldX, 0, 1.65);
      scene.add(built.group);
      clickableBinMeshes.push(built.group);
      binEntries[b.type] = {
        group: built.group,
        lid: built.lid,
        worldPos: new THREE.Vector3(b.worldX, 1.55, 1.65),
        lidTargetX: -0.28,
      };
    });

    // 8. Craft Showcase Trophy Pedestal (right side of conveyor)
    const craftTrophy = buildCraftShowcaseMesh();
    craftTrophy.position.set(5.45, 0, 1.2);
    craftTrophy.scale.setScalar(0.01);
    craftTrophy.visible = false;
    scene.add(craftTrophy);
    let trophyTimer = 0;

    // 9. Active Target Selection Ring on Conveyor
    const ringGeo = new THREE.RingGeometry(0.36, 0.45, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
    });
    const targetRing = new THREE.Mesh(ringGeo, ringMat);
    targetRing.rotation.x = -Math.PI / 2;
    targetRing.position.set(0, 1.16, -1.25);
    targetRing.visible = false;
    scene.add(targetRing);

    // 10. Dynamic Actor Lists
    let uidCounter = 1;
    let beltActors: ActiveBeltActor[] = [];
    let flyingActors: FlyingActor[] = [];
    let targetedUid: number | null = null;
    let spawnAccumMs = 0;
    let secondAccumMs = 0;

    const getTargetedActor = (): ActiveBeltActor | null => {
      if (beltActors.length === 0) return null;
      const byUid = beltActors.find((a) => a.uid === targetedUid);
      if (byUid) return byUid;
      return [...beltActors].sort((a, b) => b.progress - a.progress)[0];
    };

    const syncTargetHud = () => {
      const t = getTargetedActor();
      if (t) {
        targetedUid = t.uid;
        setActiveTargetInfo({ name: t.data.name, massGrams: t.data.massGrams });
      } else {
        targetedUid = null;
        setActiveTargetInfo(null);
      }
    };

    const spawnOneActor = () => {
      const data = GAME_WASTE_ITEMS[Math.floor(Math.random() * GAME_WASTE_ITEMS.length)];
      const uid = uidCounter++;
      const mesh = buildWasteItemMesh(data.visualKind, isSoftwareGl);
      const laneOffsetZ = uid % 2 === 0 ? -0.24 : 0.24;
      mesh.position.set(-4.5, 1.15, -1.25 + laneOffsetZ);
      mesh.userData.actorUid = uid;
      mesh.traverse((c) => {
        c.userData.actorUid = uid;
      });
      scene.add(mesh);

      beltActors.push({
        uid,
        data,
        progress: 2,
        laneOffsetZ,
        mesh,
      });
      syncTargetHud();
    };

    const clearAllActors = () => {
      beltActors.forEach((a) => {
        scene.remove(a.mesh);
        disposeObject3D(a.mesh);
      });
      flyingActors.forEach((f) => {
        scene.remove(f.mesh);
        disposeObject3D(f.mesh);
      });
      beltActors = [];
      flyingActors = [];
      targetedUid = null;
      targetRing.visible = false;
      spawnAccumMs = 0;
      secondAccumMs = 0;
      setActiveTargetInfo(null);
    };

    const sortActiveIntoBin = (bin: WasteBinType) => {
      if (gameStateRef.current !== 'PLAYING') return;
      const actor = getTargetedActor();
      if (!actor) return;

      // Remove from active belt and send flying in a 3D parabolic arc into the bin
      beltActors = beltActors.filter((a) => a.uid !== actor.uid);
      syncTargetHud();

      const targetBin = binEntries[bin];
      targetBin.lidTargetX = -0.95; // fling lid open briefly
      flyingActors.push({
        mesh: actor.mesh,
        startPos: actor.mesh.position.clone(),
        endPos: targetBin.worldPos.clone(),
        t: 0,
      });

      if (actor.data.bin === bin) {
        setStats((prev) => {
          const gainedPoints = 100 * prev.combo;
          const nextCombo = Math.min(prev.combo + 1, 5);
          const isInorganic = actor.data.bin !== 'organik';
          const nextChargeRaw = isInorganic ? prev.craftCharge + 1 : prev.craftCharge;
          const craftedNow = nextChargeRaw >= 3;
          const nextScore = prev.score + gainedPoints + (craftedNow ? 250 : 0);

          if (craftedNow) {
            playTone('craft');
            craftTrophy.visible = true;
            trophyTimer = 3.2;
            setFeedback({
              kind: 'craft',
              message: `Karya 3D dirakit: ${actor.data.craftIdea}! (+250 poin & +3 dtk)`,
            });
          } else {
            playTone('good');
            setFeedback({
              kind: 'success',
              message: `Tepat! ${actor.data.name} (+${gainedPoints} poin)`,
            });
          }

          return {
            ...prev,
            score: nextScore,
            combo: nextCombo,
            maxCombo: Math.max(prev.maxCombo, nextCombo),
            timeLeft: craftedNow ? Math.min(prev.timeLeft + 3, 99) : prev.timeLeft,
            correctCount: prev.correctCount + 1,
            savedGrams: prev.savedGrams + actor.data.massGrams,
            craftsBuilt: prev.craftsBuilt + (craftedNow ? 1 : 0),
            craftCharge: craftedNow ? 0 : nextChargeRaw,
          };
        });
      } else {
        playTone('bad');
        setFeedback({
          kind: 'error',
          message: `Kurang tepat: ${actor.data.lessonTip}`,
        });
        setStats((prev) => {
          const nextLives = prev.lives - 1;
          if (nextLives <= 0) {
            setTimeout(() => finishGame(prev.score), 0);
          }
          return {
            ...prev,
            combo: 1,
            lives: Math.max(0, nextLives),
            wrongCount: prev.wrongCount + 1,
          };
        });
      }
    };

    sceneOpsRef.current = {
      spawnInitial: () => {
        clearAllActors();
        spawnOneActor();
      },
      clearItems: clearAllActors,
      sortActiveIntoBin,
    };

    // 11. Click / Tap Raycasting inside 3D Viewport (click waste items OR click 3D bins)
    const onPointerDown = (ev: PointerEvent) => {
      if (gameStateRef.current !== 'PLAYING') return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);

      // First check 3D waste items
      const wasteMeshes = beltActors.map((a) => a.mesh);
      const wasteHits = _raycaster.intersectObjects(wasteMeshes, true);
      if (wasteHits.length > 0) {
        const hitUid = wasteHits[0].object.userData.actorUid as number | undefined;
        if (hitUid !== undefined) {
          targetedUid = hitUid;
          syncTargetHud();
          return;
        }
      }

      // Then check 3D sorting bins
      const binHits = _raycaster.intersectObjects(clickableBinMeshes, true);
      if (binHits.length > 0) {
        const binType = binHits[0].object.userData.binType as WasteBinType | undefined;
        if (binType) {
          sortActiveIntoBin(binType);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // 12. Resize & WebGL Context Lost Handlers
    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 960;
      const h = mount.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 13. Animation Loop with Software-WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.elapsedTime;

      // Smooth damped camera preset transitions
      const preset = CAMERA_PRESETS[cameraPresetRef.current];
      _camTargetPos.set(preset.pos[0], preset.pos[1], preset.pos[2]);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5, delta);
      _camLookAt.set(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
      camera.lookAt(_camLookAt);

      // Animate bin lids back to resting open angle
      (Object.keys(binEntries) as WasteBinType[]).forEach((k) => {
        const entry = binEntries[k];
        entry.lidTargetX = THREE.MathUtils.damp(entry.lidTargetX, -0.28, 6, delta);
        entry.lid.rotation.x = THREE.MathUtils.damp(entry.lid.rotation.x, entry.lidTargetX, 12, delta);
      });

      // Animate craft trophy showcase
      if (trophyTimer > 0) {
        trophyTimer = Math.max(0, trophyTimer - delta);
        craftTrophy.scale.setScalar(THREE.MathUtils.damp(craftTrophy.scale.x, 1.15, 7, delta));
        craftTrophy.rotation.y += delta * 2.2;
        if (trophyTimer <= 0.05) {
          craftTrophy.visible = false;
          craftTrophy.scale.setScalar(0.01);
        }
      }

      if (gameStateRef.current === 'PLAYING') {
        const cfg = DIFFICULTY_CONFIG[difficultyRef.current];
        const deltaMs = delta * 1000;

        // Conveyor motion
        beltTex.offset.x -= (cfg.speedPerSec * delta) / 24;
        rollers.forEach((r) => {
          r.rotation.y -= delta * 3.2;
        });

        // Countdown seconds
        secondAccumMs += deltaMs;
        if (secondAccumMs >= 1000) {
          secondAccumMs -= 1000;
          setStats((prev) => {
            const nextTime = prev.timeLeft - 1;
            if (nextTime <= 0) {
              setTimeout(() => finishGame(prev.score), 0);
              return { ...prev, timeLeft: 0 };
            }
            return { ...prev, timeLeft: nextTime };
          });
        }

        // Advance belt items along X (-4.5 to +4.5)
        let missedActor: ActiveBeltActor | null = null;
        beltActors.forEach((actor) => {
          actor.progress += cfg.speedPerSec * delta;
          const worldX = THREE.MathUtils.lerp(-4.5, 4.5, actor.progress / 100);
          actor.mesh.position.x = worldX;
          actor.mesh.position.y = 1.15 + Math.sin(elapsed * 3.5 + actor.uid) * 0.02;
          actor.mesh.rotation.y += delta * 0.7;
          if (actor.progress >= 98 && !missedActor) {
            missedActor = actor;
          }
        });

        if (missedActor) {
          const missed = missedActor as ActiveBeltActor;
          beltActors = beltActors.filter((a) => a.uid !== missed.uid);
          scene.remove(missed.mesh);
          disposeObject3D(missed.mesh);
          syncTargetHud();

          playTone('bad');
          setFeedback({
            kind: 'error',
            message: `Terlewat! ${missed.data.name} jatuh di ujung jalur. ${missed.data.lessonTip}`,
          });
          setStats((prev) => {
            const nextLives = prev.lives - 1;
            if (nextLives <= 0) {
              setTimeout(() => finishGame(prev.score), 0);
            }
            return {
              ...prev,
              combo: 1,
              lives: Math.max(0, nextLives),
              wrongCount: prev.wrongCount + 1,
            };
          });
        }

        // Spawn next waste item
        spawnAccumMs += deltaMs;
        if (spawnAccumMs >= cfg.spawnMs) {
          spawnAccumMs = 0;
          if (beltActors.length < 4) {
            spawnOneActor();
          }
        }
      }

      // Highlight active target ring
      const currentTarget = getTargetedActor();
      if (currentTarget && gameStateRef.current === 'PLAYING') {
        targetRing.visible = true;
        targetRing.position.x = currentTarget.mesh.position.x;
        targetRing.position.z = currentTarget.mesh.position.z;
        const pulseScale = 1 + Math.sin(elapsed * 5) * 0.06;
        targetRing.scale.setScalar(pulseScale);
      } else {
        targetRing.visible = false;
      }

      // Animate flying parabolic arcs into sorting bins
      for (let i = flyingActors.length - 1; i >= 0; i--) {
        const fly = flyingActors[i];
        fly.t = Math.min(1, fly.t + delta * 3.4);
        fly.mesh.position.lerpVectors(fly.startPos, fly.endPos, fly.t);
        fly.mesh.position.y += Math.sin(fly.t * Math.PI) * 1.45;
        fly.mesh.rotation.x += delta * 6;
        fly.mesh.scale.setScalar(1 - fly.t * 0.45);
        if (fly.t >= 1) {
          scene.remove(fly.mesh);
          disposeObject3D(fly.mesh);
          flyingActors.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      clearAllActors();
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [finishGame, playTone]);

  const startGame = () => {
    const cfg = DIFFICULTY_CONFIG[difficulty];
    setFeedback(null);
    setStats({
      score: 0,
      combo: 1,
      maxCombo: 1,
      lives: 3,
      timeLeft: cfg.duration,
      correctCount: 0,
      wrongCount: 0,
      savedGrams: 0,
      craftsBuilt: 0,
      craftCharge: 0,
    });
    setGameState('PLAYING');
    sceneOpsRef.current?.spawnInitial();
  };

  // Keyboard shortcuts (1, 2, 3 to sort; Space to pause/resume; H to toggle bottom dock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h') {
        setDockExpanded((v) => !v);
        return;
      }
      if (gameState === 'PLAYING') {
        if (e.key === '1') sceneOpsRef.current?.sortActiveIntoBin('organik');
        else if (e.key === '2') sceneOpsRef.current?.sortActiveIntoBin('anorganik-lunak');
        else if (e.key === '3') sceneOpsRef.current?.sortActiveIntoBin('anorganik-keras');
        else if (e.key === ' ') {
          e.preventDefault();
          setGameState('PAUSED');
        }
      } else if (gameState === 'PAUSED' && e.key === ' ') {
        e.preventDefault();
        setGameState('PLAYING');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState]);

  const totalAttempts = stats.correctCount + stats.wrongCount;
  const accuracy = totalAttempts > 0 ? Math.round((stats.correctCount / totalAttempts) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Aktivitas Interaktif · Game Edukasi 3D WebGL
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pilah & Rakit 3D
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Klik langsung tong sampah 3D di bengkel, gunakan panel bawah, atau tekan tombol angka{' '}
            <strong className="font-mono-tabular">1 · 2 · 3</strong> untuk memilah sampah dan merakit
            karya kerajinan STEM 3D!
          </p>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>

      {/* 3D Viewport Stage Container (Unobstructed Center) */}
      <div className="relative h-[560px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-[620px]">
        {/* Isolated WebGL Mount Node */}
        <div
          ref={canvasMountRef}
          className="h-full w-full cursor-pointer"
          aria-label="Arena Bengkel Daur Ulang 3D"
        />

        {webglUnavailable && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
            <Gamepad2 className="h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-base font-bold text-slate-900">
              Tampilan WebGL 3D Tidak Tersedia di Perangkat Ini
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-600">
              Peramban saat ini menonaktifkan akselerasi WebGL. Coba aktifkan akselerasi perangkat
              keras pada pengaturan peramban untuk memainkan mode 3D.
            </p>
          </div>
        )}

        {/* Top-Left Compact HUD (Only during PLAYING / PAUSED; solid surface without backdrop-blur) */}
        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-wrap items-start justify-between gap-3">
            <div className="pointer-events-auto flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm">
              <div>
                <p className="text-[10px] font-medium text-slate-500">Skor</p>
                <p className="font-mono-tabular text-base font-extrabold text-slate-900">
                  {stats.score.toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium text-slate-500">Kombo</p>
                <p className="font-mono-tabular text-base font-extrabold text-sky-700">
                  {stats.combo}x
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium text-slate-500">Waktu</p>
                <p
                  className={`font-mono-tabular text-base font-extrabold ${
                    stats.timeLeft <= 10 ? 'text-rose-700' : 'text-slate-900'
                  }`}
                >
                  {stats.timeLeft} dtk
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium text-slate-500">Nyawa ({stats.lives}/3)</p>
                <div className="mt-0.5 flex items-center gap-1">
                  {[1, 2, 3].map((n) => (
                    <Heart
                      key={n}
                      className={`h-3.5 w-3.5 ${
                        n <= stats.lives ? 'fill-rose-600 text-rose-600' : 'text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-medium text-slate-500">Rakitan 3D</p>
                <div className="mt-1 flex items-center gap-1.5">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-2 w-4 rounded-xs ${
                        step <= stats.craftCharge ? 'bg-emerald-600' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                  <span className="font-mono-tabular text-xs font-bold text-emerald-800">
                    {stats.craftsBuilt}
                  </span>
                </div>
              </div>
            </div>

            {/* Target & Action Buttons */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              {activeTargetInfo && (
                <div className="rounded-xl border border-emerald-300 bg-white/95 px-3.5 py-2 text-xs shadow-sm">
                  <span className="text-slate-500">Target: </span>
                  <strong className="text-slate-900">{activeTargetInfo.name}</strong>
                  <span className="font-mono-tabular ml-1.5 text-emerald-700">
                    ({activeTargetInfo.massGrams} g)
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-slate-700 shadow-sm hover:bg-slate-50"
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setGameState((s) => (s === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
              >
                {gameState === 'PLAYING' ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Lanjut</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Instant Educational Feedback Banner */}
        {feedback && (gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <div className="pointer-events-none absolute inset-x-4 top-24 z-10 flex justify-center sm:top-20">
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold shadow-sm ${
                feedback.kind === 'craft'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                  : feedback.kind === 'success'
                    ? 'border-sky-400 bg-sky-50 text-sky-950'
                    : 'border-rose-400 bg-rose-50 text-rose-950'
              }`}
            >
              {feedback.kind === 'craft' ? (
                <Hammer className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              ) : feedback.kind === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          </div>
        )}

        {/* Collapsible Unified Bottom Control Dock (Zero Mid-Screen Occlusion) */}
        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockExpanded((v) => !v)}
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white/95 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              {dockExpanded ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sembunyikan Panel (H)</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tampilkan Panel (H)</span>
                </>
              )}
            </button>

            <div
              className={`pointer-events-auto w-full max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-md transition-transform duration-200 ${
                dockExpanded ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-24 opacity-0'
              }`}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                {/* 3 Sorting Bin Buttons */}
                <div className="grid flex-1 grid-cols-3 gap-2">
                  {BIN_OPTIONS.map((bin) => (
                    <button
                      key={bin.type}
                      type="button"
                      disabled={gameState !== 'PLAYING' || !activeTargetInfo}
                      onClick={() => sceneOpsRef.current?.sortActiveIntoBin(bin.type)}
                      className={`flex min-h-[54px] items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left transition-transform active:scale-[0.98] disabled:opacity-55 ${bin.btnClass}`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold sm:text-sm">{bin.title}</p>
                        <p className="hidden truncate text-[11px] opacity-80 sm:block">
                          {bin.subtitle}
                        </p>
                      </div>
                      <span className="font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-current/25 bg-white text-xs font-bold">
                        {bin.keyHint}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Camera Angle Presets */}
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 shrink-0">
                  {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((presetKey) => (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => setCameraPreset(presetKey)}
                      className={`min-h-[34px] rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        cameraPreset === presetKey
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {CAMERA_PRESETS[presetKey].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TITLE MENU OVERLAY */}
        {gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/65 p-4">
            <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                    <Gamepad2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Bengkel Daur Ulang 3D
                    </h2>
                    <p className="text-xs text-slate-600">
                      Rekor Tertinggi:{' '}
                      <strong className="font-mono-tabular text-emerald-700">
                        {bestScore.toLocaleString('id-ID')} poin
                      </strong>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>Suara Aktif</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>Suara Mati</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-slate-600 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="font-bold text-slate-900">1. Pilah Objek 3D</p>
                  <p className="mt-1 leading-relaxed">
                    Klik tong 3D langsung di layar, panel bawah, atau tekan tombol{' '}
                    <strong className="font-mono-tabular">1 / 2 / 3</strong>.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="font-bold text-slate-900">2. Rakit Karya STEM</p>
                  <p className="mt-1 leading-relaxed">
                    3 limbah anorganik yang benar memunculkan karya 3D (+250 poin & +3 dtk).
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="font-bold text-slate-900">3. Pertahankan 3 Nyawa</p>
                  <p className="mt-1 leading-relaxed">
                    Jangan biarkan sampah jatuh di ujung jalur atau salah masuk tong.
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <p className="text-xs font-bold text-slate-900">Pilih Kecepatan Jalur 3D:</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(['santai', 'tantangan', 'kilat'] as Difficulty[]).map((lvl) => {
                    const cfg = DIFFICULTY_CONFIG[lvl];
                    const active = difficulty === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={`rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-emerald-600 bg-emerald-50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-900">{cfg.label}</span>
                          <span className="font-mono-tabular text-xs font-semibold text-emerald-700">
                            {cfg.duration} dtk
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-600">{cfg.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-700 px-8 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Mulai Game 3D</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/65 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl">
              <h2 className="text-lg font-bold text-slate-900">Permainan 3D Dijeda</h2>
              <p className="mt-1 text-xs text-slate-600">
                Tekan tombol di bawah atau Spasi untuk melanjutkan simulasi.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sceneOpsRef.current?.clearItems();
                    setGameState('TITLE_MENU');
                  }}
                  className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Menu Utama
                </button>
                <button
                  type="button"
                  onClick={() => setGameState('PLAYING')}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Lanjutkan</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GAME OVER OVERLAY */}
        {gameState === 'GAME_OVER' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-4">
            <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                    <Award className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">Sesi 3D Selesai</p>
                    <h2 className="text-xl font-bold text-slate-900">
                      {stats.score >= 1000
                        ? 'Hebat! Ahli Pengelola Limbah 3D'
                        : 'Bagus! Coba Lagi untuk Skor Lebih Tinggi'}
                    </h2>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500">Skor Akhir</p>
                  <p className="font-mono-tabular text-2xl font-extrabold text-emerald-700">
                    {stats.score.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Akurasi Pilah</p>
                  <p className="font-mono-tabular mt-0.5 text-lg font-bold text-slate-900">
                    {accuracy}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Karya 3D Dirakit</p>
                  <p className="font-mono-tabular mt-0.5 text-lg font-bold text-emerald-700">
                    {stats.craftsBuilt} unit
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Limbah Terpilah</p>
                  <p className="font-mono-tabular mt-0.5 text-lg font-bold text-sky-700">
                    {stats.savedGrams} g
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Rekor Tertinggi</p>
                  <p className="font-mono-tabular mt-0.5 text-lg font-bold text-slate-900">
                    {bestScore.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Kembali ke Beranda</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sceneOpsRef.current?.clearItems();
                      setGameState('TITLE_MENU');
                    }}
                    className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Pilih Mode
                  </button>
                  <button
                    type="button"
                    onClick={startGame}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Main Lagi</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Back-to-Home Bar */}
      <div className="flex justify-start border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>
    </div>
  );
}
