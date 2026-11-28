import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MISSIONS } from './curriculum';
import {
  MAX_HEARTS,
  PICKUP_RADIUS,
  PORTAL_RADIUS,
  clampPlayerToZones,
  distance2D,
  findNearestUnsolvedChallenge,
  getTotalCrystalsForMission,
  isPortalUnlocked,
} from './gameLogic';
import {
  type BossRig,
  type ChallengeStationHandle,
  type HeroRig,
  type PortalGateHandle,
  createChallengeStation,
  createCrystalCluster,
  createExplorerHero,
  createPortalGate,
  createRajaPhishingBoss,
  createSecurityCrystalPickup,
  createTrapHazard,
} from './models';
import { soundEngine } from './sound';
import {
  createCaveFloorTexture,
  createContactShadowTexture,
  createRockBumpTexture,
} from './textures';
import type {
  GameState,
  HudSnapshot,
  InteractableChallenge,
  MissionDefinition,
  MissionId,
  RunStats,
} from './types';

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onOpenChallenge: (challenge: InteractableChallenge) => void;
  onMissionEnd: (stats: RunStats) => void;
  onCrystalToast: (message: string) => void;
}

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
}

const MAX_PARTICLES = 96;
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class CaveEngine {
  private container: HTMLDivElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private lastTickMs = performance.now();
  private totalElapsed = 0;
  private frameId = 0;
  private disposed = false;

  private shadowTex: THREE.CanvasTexture;
  private bumpTex: THREE.CanvasTexture;
  private hero: HeroRig;
  private worldGroup = new THREE.Group();
  private keyLight: THREE.DirectionalLight;

  // Particle ring buffer
  private particleMesh: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];
  private particleCursor = 0;

  // Game mode & mission runtime state
  private gameState: GameState = 'title';
  private challengeOpen = false;
  private currentMission: MissionDefinition = MISSIONS[1];
  private stationHandles: ChallengeStationHandle[] = [];
  private bonusCrystalMeshes: Array<{ id: string; group: THREE.Group; x: number; z: number; collected: boolean }> = [];
  private trapHandles: Array<{
    id: string;
    group: THREE.Group;
    baseX: number;
    baseZ: number;
    x: number;
    z: number;
    radius: number;
    patrolAxis?: 'x' | 'z';
    patrolRange?: number;
    speed?: number;
    label: string;
  }> = [];
  private portalHandle: PortalGateHandle | null = null;
  private bossRig: BossRig | null = null;

  // Player physics & animation
  private playerX = 0;
  private playerY = 0;
  private playerZ = 12;
  private playerVy = 0;
  private playerYaw = Math.PI;
  private grounded = true;
  private walkPhase = 0;
  private scaleY = 1;
  private scaleXZ = 1;
  private hitstopTimer = 0;
  private trauma = 0;
  private invulnTimer = 0;

  // Mission metrics
  private hearts = MAX_HEARTS;
  private crystals = 0;
  private score = 0;
  private mistakesMade = 0;
  private elapsedSeconds = 0;
  private solvedIds = new Set<string>();
  private portalUnlocked = false;
  private bossHp = 3;
  private bossMaxHp = 3;
  private nearbyChallenge: InteractableChallenge | null = null;
  private trapWarning: string | null = null;
  private lastHudEmit = 0;

  // Input state
  private keys = new Set<string>();
  private virtualMoveX = 0;
  private virtualMoveZ = 0;
  private jumpBuffered = 0;
  private coyoteTimer = 0;
  private raycaster = new THREE.Raycaster();
  private pointerVec = new THREE.Vector2();
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLDivElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1228);
    this.scene.fog = new THREE.FogExp2(0x0b1228, 0.022);

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 140);
    this.renderer.setSize(width, height, false);

    // Mandatory studio environment map for PBR reflections
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Warm/Cool lighting rig (1 shadow-casting directional key + cool hemisphere fill + subtle rim)
    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x1e1b4b, 0.85);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xffedd5, 1.45);
    this.keyLight.position.set(14, 24, 14);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 70;
    const d = 24;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-14, 12, -18);
    this.scene.add(rimLight);

    this.shadowTex = createContactShadowTexture();
    this.bumpTex = createRockBumpTexture();

    this.hero = createExplorerHero(this.shadowTex);
    this.scene.add(this.hero.root);
    this.scene.add(this.worldGroup);

    // Pre-allocated particle ring buffer
    const partGeo = new THREE.OctahedronGeometry(0.14, 0);
    const partMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.particleMesh = new THREE.InstancedMesh(partGeo, partMat, MAX_PARTICLES);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    this.scene.add(this.particleMesh);

    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        px: 0,
        py: -100,
        pz: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 0,
      });
      _dummy.position.set(0, -100, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
    }

    // Build initial title cave scene
    this.buildMissionWorld(1);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.lastTickMs = performance.now();
    this.scheduleNextFrame();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.domElement.addEventListener('pointerdown', this.onCanvasPointerDown);
  }

  private unbindEvents(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.domElement.removeEventListener('pointerdown', this.onCanvasPointerDown);
  }

  private onWindowBlur = (): void => {
    this.keys.clear();
    this.virtualMoveX = 0;
    this.virtualMoveZ = 0;
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.keys.clear();
      this.virtualMoveX = 0;
      this.virtualMoveZ = 0;
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.gameState !== 'playing' || this.challengeOpen) return;
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    const wasDown = this.keys.has(code);
    this.keys.add(code);

    if (!wasDown) {
      if (code === 'Space') {
        this.jumpBuffered = 0.14;
      } else if (code === 'KeyE' || code === 'Enter') {
        this.triggerInteract();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'Space' && this.playerVy > 0) {
      this.playerVy *= 0.48;
    }
  };

  private onCanvasPointerDown = (e: PointerEvent): void => {
    if (this.gameState !== 'playing' || this.challengeOpen) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerVec, this.camera);
    const screens = this.stationHandles.map((s) => s.screenMesh);
    const hits = this.raycaster.intersectObjects(screens, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.interactableId as string | undefined;
      const station = this.stationHandles.find((s) => s.challenge.id === id);
      if (station && !this.solvedIds.has(station.challenge.id)) {
        const dist = distance2D(
          this.playerX,
          this.playerZ,
          station.challenge.position.x,
          station.challenge.position.z,
        );
        if (dist <= 8.5) {
          soundEngine.playInteractOpen();
          this.keys.clear();
          this.callbacks.onOpenChallenge(station.challenge);
        } else {
          this.callbacks.onCrystalToast('Dekati tablet tersebut untuk memeriksanya!');
        }
      }
    }
  };

  public handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  public setGameState(state: GameState): void {
    this.gameState = state;
    if (state !== 'playing') {
      this.keys.clear();
      this.virtualMoveX = 0;
      this.virtualMoveZ = 0;
    }
  }

  public setChallengeModalOpen(open: boolean): void {
    this.challengeOpen = open;
    if (open) {
      this.keys.clear();
      this.virtualMoveX = 0;
      this.virtualMoveZ = 0;
    }
  }

  public setVirtualInput(dx: number, dz: number): void {
    this.virtualMoveX = dx;
    this.virtualMoveZ = dz;
  }

  public triggerJump(): void {
    if (this.gameState !== 'playing' || this.challengeOpen) return;
    this.jumpBuffered = 0.14;
  }

  public triggerInteract(): void {
    if (this.gameState !== 'playing' || this.challengeOpen) return;
    if (this.nearbyChallenge) {
      soundEngine.playInteractOpen();
      this.keys.clear();
      this.callbacks.onOpenChallenge(this.nearbyChallenge);
    }
  }

  public startMission(missionId: MissionId): void {
    this.buildMissionWorld(missionId);
    this.gameState = 'playing';
    this.challengeOpen = false;
    this.keys.clear();
    this.emitHudSnapshot(true);
  }

  public applyChallengeResult(
    challengeId: string,
    isCorrect: boolean,
    crystalDelta: number,
    scoreDelta: number,
    remainingHearts: number,
    triggersDefeat: boolean,
  ): void {
    if (isCorrect) {
      this.solvedIds.add(challengeId);
      this.crystals += crystalDelta;
      this.score += scoreDelta;
      const station = this.stationHandles.find((s) => s.challenge.id === challengeId);
      station?.markSolved();

      if (this.currentMission.hasBoss) {
        this.bossHp = Math.max(0, this.currentMission.challenges.length - this.solvedIds.size);
        this.hitstopTimer = 0.06;
        this.trauma = Math.min(1, this.trauma + 0.45);
      }

      if (station) {
        this.spawnBurst(station.challenge.position.x, 2.2, station.challenge.position.z, 20);
      }

      if (!this.portalUnlocked && isPortalUnlocked(this.currentMission, this.solvedIds)) {
        this.portalUnlocked = true;
        this.portalHandle?.setUnlocked(true);
        soundEngine.playPortalUnlock();
        this.callbacks.onCrystalToast(
          this.currentMission.hasBoss
            ? 'Raja Phishing kalah! Masuk ke Portal Cahaya untuk menyelesaikan petualangan!'
            : 'Portal Keamanan terbuka! Berjalanlah menuju portal di ujung gua!',
        );
      } else {
        soundEngine.playCorrect();
      }
    } else {
      this.mistakesMade += 1;
      this.hearts = remainingHearts;
      this.trauma = Math.min(1, this.trauma + 0.5);
      soundEngine.playHurt();

      if (triggersDefeat) {
        this.finishMission('defeat');
      }
    }

    this.emitHudSnapshot(true);
  }

  private finishMission(outcome: 'victory' | 'defeat'): void {
    if (this.gameState === 'gameover') return;
    this.gameState = 'gameover';
    this.keys.clear();

    if (outcome === 'victory') {
      soundEngine.playVictory();
    } else {
      soundEngine.playHurt();
    }

    const totalCrystals = getTotalCrystalsForMission(this.currentMission);
    const stats: RunStats = {
      missionId: this.currentMission.id,
      outcome,
      score: Math.round(this.score + (outcome === 'victory' ? this.hearts * 100 : 0)),
      crystalsCollected: this.crystals,
      totalCrystalsInMission: totalCrystals,
      challengesSolved: this.solvedIds.size,
      totalChallenges: this.currentMission.challenges.length,
      heartsRemaining: this.hearts,
      maxHearts: MAX_HEARTS,
      elapsedSeconds: Math.round(this.elapsedSeconds),
      mistakesMade: this.mistakesMade,
    };

    this.callbacks.onMissionEnd(stats);
  }

  private clearWorldGroup(): void {
    while (this.worldGroup.children.length > 0) {
      const child = this.worldGroup.children[0];
      this.worldGroup.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => {
              if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
              m.dispose();
            });
          } else if (mesh.material) {
            const mat = mesh.material;
            if ('map' in mat && mat.map instanceof THREE.Texture) mat.map.dispose();
            mat.dispose();
          }
        }
      });
    }
    this.stationHandles = [];
    this.bonusCrystalMeshes = [];
    this.trapHandles = [];
    this.portalHandle = null;
    this.bossRig = null;
  }

  private buildMissionWorld(missionId: MissionId): void {
    this.clearWorldGroup();
    const mission = MISSIONS[missionId];
    this.currentMission = mission;

    // Reset metrics & hero position
    this.hearts = MAX_HEARTS;
    this.crystals = 0;
    this.score = 0;
    this.mistakesMade = 0;
    this.elapsedSeconds = 0;
    this.solvedIds.clear();
    this.portalUnlocked = false;
    this.bossHp = mission.challenges.length;
    this.bossMaxHp = mission.challenges.length;
    this.nearbyChallenge = null;
    this.trapWarning = null;
    this.invulnTimer = 0;

    this.playerX = mission.spawnPosition.x;
    this.playerY = 0;
    this.playerZ = mission.spawnPosition.z;
    this.playerVy = 0;
    this.playerYaw = Math.PI; // Face -Z (into the cave toward landmarks & portal)
    this.grounded = true;
    this.scaleY = 1;
    this.scaleXZ = 1;

    this.hero.root.position.set(this.playerX, 0, this.playerZ);
    this.hero.root.rotation.y = this.playerYaw;

    // Scene atmosphere matching mission
    const fogCol = new THREE.Color(mission.fogColor);
    this.scene.background = fogCol;
    this.scene.fog = new THREE.FogExp2(fogCol, 0.02);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const floorTex = createCaveFloorTexture(mission.accentColor, maxAniso);

    // Build walkable platforms from walkableZones
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: floorTex,
      roughness: 0.78,
      metalness: 0.14,
    });

    mission.walkableZones.forEach((zone) => {
      const w = zone.maxX - zone.minX;
      const d = zone.maxZ - zone.minZ;
      const cx = (zone.minX + zone.maxX) / 2;
      const cz = (zone.minZ + zone.maxZ) / 2;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.8, d), floorMat);
      slab.position.set(cx, -0.4, cz);
      slab.receiveShadow = true;
      this.worldGroup.add(slab);

      // Glowing border edge strips (y = 0.02 to prevent Z-fighting)
      const edgeMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(mission.accentColor),
        emissive: new THREE.Color(mission.accentColor),
        emissiveIntensity: 0.6,
        roughness: 0.3,
        metalness: 0.5,
      });
      const leftEdge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, d), edgeMat);
      leftEdge.position.set(zone.minX + 0.09, 0.03, cz);
      const rightEdge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, d), edgeMat);
      rightEdge.position.set(zone.maxX - 0.09, 0.03, cz);
      this.worldGroup.add(leftEdge, rightEdge);
    });

    // If Mission 3 (bridge), add chasm glow pit below
    if (mission.id === 3) {
      const chasmGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(60, 70),
        new THREE.MeshBasicMaterial({ color: 0x3b0764 }),
      );
      chasmGlow.rotation.x = -Math.PI / 2;
      chasmGlow.position.y = -7.5;
      this.worldGroup.add(chasmGlow);
    }

    // Rock cave walls / pillars & crystal clusters framing the cavern
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x1e2544,
      bumpMap: this.bumpTex,
      bumpScale: 0.25,
      roughness: 0.88,
      metalness: 0.08,
    });

    const accentHexNum = parseInt(mission.accentColor.replace('#', ''), 16);
    const pillarPositions = [
      [-13.5, 10], [13.5, 10],
      [-13.5, 0], [13.5, 0],
      [-13.5, -10], [13.5, -10],
      [-13.5, -20], [13.5, -20],
    ];
    pillarPositions.forEach(([px, pz], idx) => {
      const h = 11 + (idx % 3) * 2.5;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.4, h, 7), rockMat);
      pillar.position.set(px, h / 2 - 1, pz);
      pillar.rotation.y = idx * 0.7;
      this.worldGroup.add(pillar);

      const cluster = createCrystalCluster(idx % 2 === 0 ? accentHexNum : 0xa855f7, 0.9 + (idx % 3) * 0.25);
      cluster.position.set(px > 0 ? px - 2.1 : px + 2.1, 0, pz + 1.2);
      this.worldGroup.add(cluster);
    });

    // Overhead cave rock arches + stalactites for cavern depth
    [-16, -8, 0, 8].forEach((az, idx) => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(13.8, 1.65, 7, 16, Math.PI), rockMat);
      arch.position.set(0, 2.2, az);
      this.worldGroup.add(arch);

      const stalactite = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.2, 6), rockMat);
      stalactite.rotation.x = Math.PI;
      stalactite.position.set(idx % 2 === 0 ? -4.5 : 4.5, 13.2, az);
      this.worldGroup.add(stalactite);
    });

    // Enclosed cavern back cliff wall behind the portal so there is no empty void
    const backWall = new THREE.Mesh(new THREE.CylinderGeometry(17, 20, 22, 10, 1, false, -Math.PI * 0.45, Math.PI * 0.9), rockMat);
    backWall.position.set(0, 8, mission.portalPosition.z - 5.5);
    backWall.rotation.y = Math.PI;
    this.worldGroup.add(backWall);

    const backCrystalLeft = createCrystalCluster(accentHexNum, 1.35);
    backCrystalLeft.position.set(-5.2, 0, mission.portalPosition.z - 2.2);
    const backCrystalRight = createCrystalCluster(0xa855f7, 1.35);
    backCrystalRight.position.set(5.2, 0, mission.portalPosition.z - 2.2);
    this.worldGroup.add(backCrystalLeft, backCrystalRight);

    // Portal Gate at mission end
    this.portalHandle = createPortalGate();
    this.portalHandle.group.position.set(mission.portalPosition.x, 0, mission.portalPosition.z);
    this.portalHandle.setUnlocked(false);
    this.worldGroup.add(this.portalHandle.group);

    // Challenge Stations
    mission.challenges.forEach((ch) => {
      const station = createChallengeStation(ch, mission.accentColor, this.shadowTex);
      this.worldGroup.add(station.group);
      this.stationHandles.push(station);
    });

    // Bonus Collectible Security Crystals
    mission.bonusCrystals.forEach((bc) => {
      const group = createSecurityCrystalPickup(this.shadowTex);
      group.position.set(bc.position.x, 0, bc.position.z);
      this.worldGroup.add(group);
      this.bonusCrystalMeshes.push({
        id: bc.id,
        group,
        x: bc.position.x,
        z: bc.position.z,
        collected: false,
      });
    });

    // Trap Hazards
    mission.traps.forEach((trap) => {
      const group = createTrapHazard(trap.radius, this.shadowTex);
      group.position.set(trap.position.x, 0, trap.position.z);
      this.worldGroup.add(group);
      this.trapHandles.push({
        id: trap.id,
        group,
        baseX: trap.position.x,
        baseZ: trap.position.z,
        x: trap.position.x,
        z: trap.position.z,
        radius: trap.radius,
        patrolAxis: trap.patrolAxis,
        patrolRange: trap.patrolRange,
        speed: trap.speed,
        label: trap.label,
      });
    });

    // Raja Phishing Boss (Mission 5)
    if (mission.hasBoss && mission.bossPosition) {
      this.bossRig = createRajaPhishingBoss(this.shadowTex);
      this.bossRig.group.position.set(mission.bossPosition.x, 0, mission.bossPosition.z);
      this.worldGroup.add(this.bossRig.group);
    }

    // Position camera immediately behind spawn
    this.camera.position.set(this.playerX, 6.2, this.playerZ + 9.5);
    this.camera.lookAt(this.playerX, 1.5, this.playerZ - 5);
  }

  private spawnBurst(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 3.8;
      slot.active = true;
      slot.life = 0;
      slot.maxLife = 0.45 + Math.random() * 0.35;
      slot.px = x;
      slot.py = y;
      slot.pz = z;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = 2.0 + Math.random() * 3.5;
      slot.vz = Math.sin(angle) * speed;
      slot.scale = 0.7 + Math.random() * 0.7;
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    if (this.disposed) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick(): void {
    if (this.disposed) return;

    const nowMs = performance.now();
    const rawDt = Math.max(0.001, (nowMs - this.lastTickMs) / 1000);
    this.lastTickMs = nowMs;
    const frameDt = Math.min(rawDt, 0.16);
    this.totalElapsed += frameDt;
    const elapsed = this.totalElapsed;

    if (this.gameState === 'title' || this.gameState === 'dashboard') {
      this.updateTitleCamera(elapsed, frameDt);
      this.animateProps(elapsed, frameDt);
    } else if (this.gameState === 'playing') {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - frameDt);
      } else if (!this.challengeOpen) {
        this.elapsedSeconds += frameDt;
        const steps = Math.ceil(frameDt / 0.04);
        const stepDt = frameDt / steps;
        for (let s = 0; s < steps; s++) {
          this.updateGameplay(elapsed, stepDt);
          if (this.gameState !== 'playing') break;
        }
      }
      this.animateProps(elapsed, frameDt);
      this.updateGameplayCamera(frameDt);
    } else {
      this.animateProps(elapsed, frameDt);
    }

    this.updateParticles(frameDt);
    this.renderer.render(this.scene, this.camera);

    if (this.gameState === 'playing' && elapsed - this.lastHudEmit > 0.12) {
      this.emitHudSnapshot(false);
    }

    this.scheduleNextFrame();
  }

  private updateTitleCamera(elapsed: number, dt: number): void {
    const orbitAngle = Math.sin(elapsed * 0.25) * 0.32;
    const targetCamX = -3.8 + Math.sin(orbitAngle) * 7.5;
    const targetCamZ = 21.0 + Math.cos(orbitAngle) * 2.0;
    const alpha = 1 - Math.exp(-3.5 * dt);
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, alpha);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, 4.8, alpha);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, alpha);
    this.camera.lookAt(-2.6, 2.0, 2);

    // Hero idle breathing at cave entrance
    this.hero.bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.04;
    this.hero.leftLeg.rotation.x = 0;
    this.hero.rightLeg.rotation.x = 0;
    this.hero.leftArm.rotation.x = 0;
    this.hero.rightArm.rotation.x = -0.15 + Math.sin(elapsed * 2.0) * 0.06;
  }

  private updateGameplay(elapsed: number, dt: number): void {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.jumpBuffered > 0) {
      this.jumpBuffered = Math.max(0, this.jumpBuffered - dt);
    }

    // Input vector
    let ix = this.virtualMoveX;
    let iz = this.virtualMoveZ;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;

    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }

    const moveSpeed = 7.6;
    const moving = len > 0.08;
    if (moving) {
      const nextX = this.playerX + ix * moveSpeed * dt;
      const nextZ = this.playerZ + iz * moveSpeed * dt;
      const clamped = clampPlayerToZones(
        this.playerX,
        this.playerZ,
        nextX,
        nextZ,
        this.currentMission.walkableZones,
      );
      this.playerX = clamped.x;
      this.playerZ = clamped.z;

      const targetYaw = Math.atan2(ix, iz);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * (1 - Math.exp(-14 * dt));

      this.walkPhase += moveSpeed * dt * 1.45;
      if (this.grounded) {
        soundEngine.playFootstep();
      }
    }

    // Coyote time & buffered jump
    if (this.grounded) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBuffered > 0 && this.coyoteTimer > 0) {
      this.playerVy = 9.2;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBuffered = 0;
      this.scaleY = 1.22;
      this.scaleXZ = 0.84;
      soundEngine.playJump();
      this.spawnBurst(this.playerX, 0.2, this.playerZ, 5);
    }

    // Gravity
    if (!this.grounded) {
      this.playerVy -= 24 * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVy = 0;
        this.grounded = true;
        this.scaleY = 0.78;
        this.scaleXZ = 1.2;
      }
    }

    // Exponential squash & stretch recovery
    const squashAlpha = 1 - Math.exp(-14 * dt);
    this.scaleY = THREE.MathUtils.lerp(this.scaleY, 1, squashAlpha);
    this.scaleXZ = THREE.MathUtils.lerp(this.scaleXZ, 1, squashAlpha);

    // Apply hero transforms
    this.hero.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.hero.root.rotation.y = this.playerYaw;
    this.hero.bodyGroup.scale.set(this.scaleXZ, this.scaleY, this.scaleXZ);

    const swing = moving && this.grounded ? Math.sin(this.walkPhase) * 0.68 : 0;
    this.hero.leftLeg.rotation.x = swing;
    this.hero.rightLeg.rotation.x = -swing;
    this.hero.leftArm.rotation.x = -swing * 0.8;
    this.hero.rightArm.rotation.x = swing * 0.6 - 0.2;
    this.hero.bodyGroup.position.y = moving && this.grounded ? Math.abs(Math.sin(this.walkPhase)) * 0.08 : 0;
    this.hero.root.visible = this.invulnTimer <= 0 || Math.floor(elapsed * 16) % 2 === 0;

    // Bonus crystals pickup check
    for (const bc of this.bonusCrystalMeshes) {
      if (bc.collected) continue;
      if (distance2D(this.playerX, this.playerZ, bc.x, bc.z) <= PICKUP_RADIUS && this.playerY < 1.8) {
        bc.collected = true;
        bc.group.visible = false;
        this.crystals += 1;
        this.score += 100;
        soundEngine.playCrystalPickup();
        this.spawnBurst(bc.x, 1.1, bc.z, 10);
        this.callbacks.onCrystalToast('+1 Kristal Keamanan Bonus!');
        this.emitHudSnapshot(true);
      }
    }

    // Patrol traps & hazard collision
    let activeWarning: string | null = null;
    for (const trap of this.trapHandles) {
      if (trap.patrolAxis && trap.patrolRange && trap.speed) {
        const offset = Math.sin(elapsed * trap.speed) * trap.patrolRange;
        trap.x = trap.baseX + (trap.patrolAxis === 'x' ? offset : 0);
        trap.z = trap.baseZ + (trap.patrolAxis === 'z' ? offset : 0);
        trap.group.position.set(trap.x, 0, trap.z);
      }

      const dist = distance2D(this.playerX, this.playerZ, trap.x, trap.z);
      if (dist <= trap.radius + 1.2) {
        activeWarning = trap.label;
      }
      if (dist <= trap.radius && this.playerY < 0.75 && this.invulnTimer <= 0) {
        this.invulnTimer = 1.6;
        this.hearts = Math.max(0, this.hearts - 1);
        this.mistakesMade += 1;
        this.hitstopTimer = 0.05;
        this.trauma = Math.min(1, this.trauma + 0.65);
        this.spawnBurst(this.playerX, 1.0, this.playerZ, 18);
        soundEngine.playHurt();
        this.callbacks.onCrystalToast(`Terkena ${trap.label}! Lompat [Spasi] atau hindari!`);
        this.emitHudSnapshot(true);

        if (this.hearts <= 0) {
          this.finishMission('defeat');
          return;
        }
      }
    }
    this.trapWarning = activeWarning;

    // Nearest unsolved challenge check
    const nearest = findNearestUnsolvedChallenge(
      this.playerX,
      this.playerZ,
      this.currentMission.challenges,
      this.solvedIds,
    );
    if (nearest?.id !== this.nearbyChallenge?.id) {
      this.nearbyChallenge = nearest;
      this.emitHudSnapshot(true);
    }

    // Portal entry check
    if (this.portalUnlocked) {
      const distPortal = distance2D(
        this.playerX,
        this.playerZ,
        this.currentMission.portalPosition.x,
        this.currentMission.portalPosition.z,
      );
      if (distPortal <= PORTAL_RADIUS) {
        this.finishMission('victory');
      }
    }
  }

  private updateGameplayCamera(dt: number): void {
    const camAlpha = 1 - Math.exp(-7.5 * dt);
    _vecA.set(this.playerX * 0.72, 6.2 + this.playerY * 0.35, this.playerZ + 9.2);
    this.camera.position.lerp(_vecA, camAlpha);

    _vecB.set(this.playerX * 0.85, 1.5 + this.playerY * 0.3, this.playerZ - 4.2);
    this.camera.lookAt(_vecB);

    if (this.trauma > 0) {
      const shake = this.trauma * this.trauma;
      this.camera.rotation.z += (Math.random() - 0.5) * 0.09 * shake;
      this.camera.rotation.x += (Math.random() - 0.5) * 0.06 * shake;
      this.trauma = Math.max(0, this.trauma - dt * 1.8);
    }
  }

  private animateProps(elapsed: number, dt: number): void {
    this.hero.shieldCore.rotation.y += dt * 1.8;

    for (const st of this.stationHandles) {
      st.ringMesh.rotation.z += dt * 1.1;
      st.beaconMesh.rotation.y += dt * 1.5;
      st.beaconMesh.position.y = 3.35 + Math.sin(elapsed * 2.4 + st.challenge.position.x) * 0.14;
      st.screenMesh.position.y = 2.25 + Math.sin(elapsed * 1.8 + st.challenge.position.z) * 0.08;
    }

    for (const bc of this.bonusCrystalMeshes) {
      if (bc.collected) continue;
      bc.group.rotation.y += dt * 1.6;
      const gem = bc.group.getObjectByName('crystalGem');
      if (gem) {
        gem.position.y = 1.05 + Math.sin(elapsed * 3.0 + bc.x) * 0.15;
      }
    }

    if (this.portalHandle) {
      this.portalHandle.outerRing.rotation.z += dt * (this.portalUnlocked ? 1.4 : 0.25);
      this.portalHandle.keystones.forEach((ks, i) => {
        ks.rotation.y += dt * (1.2 + i * 0.2);
      });
    }

    if (this.bossRig) {
      const aliveRatio = this.bossHp / Math.max(1, this.bossMaxHp);
      this.bossRig.group.position.y = Math.sin(elapsed * 2.0) * 0.22;
      this.bossRig.crown.rotation.y += dt * 0.9;
      this.bossRig.core.rotation.y -= dt * 2.2;
      this.bossRig.decoys.forEach((decoy, idx) => {
        decoy.visible = idx < this.bossHp;
        const a = elapsed * (1.5 + (1 - aliveRatio)) + (idx * Math.PI * 2) / 3;
        decoy.position.set(Math.cos(a) * 2.5, 3.0 + Math.sin(elapsed * 3 + idx) * 0.25, Math.sin(a) * 2.5);
        decoy.rotation.y += dt * 2;
      });
    }
  }

  private updateParticles(dt: number): void {
    let anyChanged = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyChanged = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummy.position.set(0, -100, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      p.vy -= 9.5 * dt;
      p.px += p.vx * dt;
      p.py += p.vy * dt;
      p.pz += p.vz * dt;
      const t = 1 - p.life / p.maxLife;
      _dummy.position.set(p.px, p.py, p.pz);
      _dummy.rotation.set(p.life * 4, p.life * 3, 0);
      _dummy.scale.setScalar(p.scale * t);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (anyChanged) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private emitHudSnapshot(force: boolean): void {
    const now = this.totalElapsed;
    if (!force && now - this.lastHudEmit < 0.12) return;
    this.lastHudEmit = now;

    this.callbacks.onHudUpdate({
      missionId: this.currentMission.id,
      missionTitle: `${this.currentMission.codeName}: ${this.currentMission.title}`,
      hearts: this.hearts,
      maxHearts: MAX_HEARTS,
      crystals: this.crystals,
      totalCrystals: getTotalCrystalsForMission(this.currentMission),
      challengesSolved: this.solvedIds.size,
      totalChallenges: this.currentMission.challenges.length,
      portalUnlocked: this.portalUnlocked,
      score: Math.round(this.score),
      elapsedSeconds: Math.round(this.elapsedSeconds),
      nearbyPrompt: this.nearbyChallenge ? this.nearbyChallenge.title : null,
      nearbyInteractableId: this.nearbyChallenge ? this.nearbyChallenge.id : null,
      bossHp: this.bossHp,
      bossMaxHp: this.bossMaxHp,
      trapWarning: this.trapWarning,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.unbindEvents();
    this.clearWorldGroup();
    this.shadowTex.dispose();
    this.bumpTex.dispose();
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as THREE.Material).dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
