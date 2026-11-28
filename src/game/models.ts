import * as THREE from 'three';
import type { InteractableChallenge } from './types';
import { createHoloScreenTexture } from './textures';

export interface HeroRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  shieldCore: THREE.Mesh;
}

export function createContactShadow(
  shadowTex: THREE.CanvasTexture,
  radius: number,
  opacity = 0.44,
): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(geo, mat);
  disc.position.y = 0.015;
  disc.renderOrder = 1;
  return disc;
}

/**
 * Composite 10-part low-poly Penjelajah Digital hero with bottom-center pivot at y=0.
 */
export function createExplorerHero(shadowTex: THREE.CanvasTexture): HeroRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const shadow = createContactShadow(shadowTex, 0.85, 0.45);
  root.add(shadow);

  const suitMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.68,
    metalness: 0.12,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.55,
    metalness: 0.35,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.78,
    metalness: 0.2,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf1c27d,
    roughness: 0.65,
    metalness: 0.02,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.85,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.72,
    metalness: 0.05,
  });

  // Legs (pivoted at hip y=0.72)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.72, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.48, 8), darkTrimMat);
    thigh.position.y = -0.24;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.34), bootMat);
    boot.position.set(0, -0.6, 0.04);
    boot.castShadow = true;
    legPivot.add(boot);

    return legPivot;
  };

  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);
  bodyGroup.add(leftLeg, rightLeg);

  // Tunic torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.78, 8), suitMat);
  torso.position.y = 1.11;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Explorer scarf / collar
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.09, 8, 14), cloakMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.48;
  bodyGroup.add(scarf);

  // Backpack & glowing digital shield core
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.26), darkTrimMat);
  backpack.position.set(0, 1.15, -0.32);
  backpack.castShadow = true;
  bodyGroup.add(backpack);

  const shieldCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.12,
      metalness: 0.3,
    }),
  );
  shieldCore.position.set(0, 1.18, -0.46);
  bodyGroup.add(shieldCore);

  // Head + Explorer Helmet + Visor
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), skinMat);
  head.position.y = 1.74;
  head.castShadow = true;
  bodyGroup.add(head);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), suitMat);
  helmet.position.set(0, 1.82, -0.01);
  helmet.scale.set(1.02, 0.92, 1.05);
  bodyGroup.add(helmet);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.12), visorMat);
  visor.position.set(0, 1.78, 0.22);
  bodyGroup.add(visor);

  // Arms
  const makeArm = (xOffset: number, withScanner: boolean) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 1.42, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.52, 8), suitMat);
    sleeve.position.y = -0.24;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), cloakMat);
    glove.position.y = -0.52;
    armPivot.add(glove);

    if (withScanner) {
      const wandHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), darkTrimMat);
      wandHandle.rotation.x = Math.PI / 2.4;
      wandHandle.position.set(0, -0.52, 0.22);
      armPivot.add(wandHandle);

      const wandTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), visorMat);
      wandTip.position.set(0, -0.44, 0.43);
      armPivot.add(wandTip);
    }

    return armPivot;
  };

  const leftArm = makeArm(-0.44, false);
  const rightArm = makeArm(0.44, true);
  bodyGroup.add(leftArm, rightArm);

  return { root, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, shieldCore };
}

export interface ChallengeStationHandle {
  group: THREE.Group;
  screenMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  beaconMesh: THREE.Mesh;
  challenge: InteractableChallenge;
  markSolved: () => void;
}

/**
 * 5-part interactive holographic message/link/verify pedestal.
 */
export function createChallengeStation(
  challenge: InteractableChallenge,
  accentHex: string,
  shadowTex: THREE.CanvasTexture,
): ChallengeStationHandle {
  const group = new THREE.Group();
  group.position.set(challenge.position.x, 0, challenge.position.z);

  group.add(createContactShadow(shadowTex, 1.35, 0.48));

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.8,
    metalness: 0.2,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.7,
  });

  // Base plinth
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.36, 8), stoneMat);
  base.position.y = 0.18;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 0.9, 8), stoneMat);
  column.position.y = 0.75;
  column.castShadow = true;
  group.add(column);

  // Orbiting rune ring
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 8, 28), trimMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 1.25;
  group.add(ringMesh);

  // Floating Holo-Screen
  const tex = createHoloScreenTexture(challenge.title, challenge.previewText, accentHex, false);
  const screenMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.75,
    roughness: 0.2,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const screenMesh = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.45, 0.08), screenMat);
  screenMesh.position.y = 2.25;
  screenMesh.userData.interactableId = challenge.id;
  group.add(screenMesh);

  // Top beacon crystal
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf97316,
    emissiveIntensity: 1.1,
    roughness: 0.15,
    metalness: 0.35,
  });
  const beaconMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), beaconMat);
  beaconMesh.position.y = 3.35;
  group.add(beaconMesh);

  const markSolved = () => {
    const solvedTex = createHoloScreenTexture(challenge.title, 'Tantangan berhasil diselesaikan!', '#34d399', true);
    screenMat.map?.dispose();
    screenMat.map = solvedTex;
    screenMat.emissiveMap = solvedTex;
    screenMat.needsUpdate = true;

    trimMat.color.setHex(0x34d399);
    trimMat.emissive.setHex(0x10b981);
    beaconMat.color.setHex(0x34d399);
    beaconMat.emissive.setHex(0x10b981);
  };

  return { group, screenMesh, ringMesh, beaconMesh, challenge, markSolved };
}

/**
 * 3-part Security Crystal pickup.
 */
export function createSecurityCrystalPickup(shadowTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(shadowTex, 0.75, 0.4));

  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.25,
    roughness: 0.12,
    metalness: 0.3,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), gemMat);
  gem.position.y = 1.05;
  gem.scale.set(0.85, 1.35, 0.85);
  gem.name = 'crystalGem';
  group.add(gem);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.04, 8, 24),
    new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.6,
    }),
  );
  halo.position.y = 1.05;
  halo.rotation.x = Math.PI / 3;
  halo.name = 'crystalHalo';
  group.add(halo);

  return group;
}

/**
 * 5-part Digital Corruption Trap hazard with warning ring and spikes.
 */
export function createTrapHazard(radius: number, shadowTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  group.add(createContactShadow(shadowTex, radius * 1.05, 0.45));

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.85, radius * 0.95, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0x27132b, roughness: 0.7, metalness: 0.3 }),
  );
  base.position.y = 0.07;
  group.add(base);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.72, radius * 0.94, 24),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.16;
  group.add(ring);

  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.8,
    roughness: 0.35,
    metalness: 0.4,
  });

  const offsets = [
    [0, 0],
    [radius * 0.42, 0],
    [-radius * 0.42, 0],
    [0, radius * 0.42],
    [0, -radius * 0.42],
  ];
  offsets.forEach(([ox, oz], idx) => {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(idx === 0 ? 0.28 : 0.18, idx === 0 ? 0.95 : 0.65, 6),
      spikeMat,
    );
    spike.position.set(ox, idx === 0 ? 0.52 : 0.36, oz);
    group.add(spike);
  });

  return group;
}

export interface PortalGateHandle {
  group: THREE.Group;
  vortex: THREE.Mesh;
  outerRing: THREE.Mesh;
  keystones: THREE.Mesh[];
  setUnlocked: (unlocked: boolean) => void;
}

/**
 * 7-part carved stone Portal Gate with glowing keystone crystals and swirling vortex.
 */
export function createPortalGate(): PortalGateHandle {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x24304f,
    roughness: 0.82,
    metalness: 0.18,
  });

  // Left & Right stepped pillars
  const pillarGeo = new THREE.BoxGeometry(1.1, 4.6, 1.1);
  const leftPillar = new THREE.Mesh(pillarGeo, stoneMat);
  leftPillar.position.set(-2.2, 2.3, 0);
  leftPillar.castShadow = true;
  group.add(leftPillar);

  const rightPillar = new THREE.Mesh(pillarGeo, stoneMat);
  rightPillar.position.set(2.2, 2.3, 0);
  rightPillar.castShadow = true;
  group.add(rightPillar);

  // Lintel arch
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.05, 1.35), stoneMat);
  lintel.position.set(0, 4.95, 0);
  lintel.castShadow = true;
  group.add(lintel);

  // Keystones
  const keystones: THREE.Mesh[] = [];
  [-1.5, 0, 1.5].forEach((kx) => {
    const ksMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.7,
      roughness: 0.2,
      metalness: 0.4,
    });
    const ks = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), ksMat);
    ks.position.set(kx, 5.0, 0.72);
    group.add(ks);
    keystones.push(ks);
  });

  const outerRingMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: 0x334155,
    emissiveIntensity: 0.5,
    roughness: 0.25,
    metalness: 0.7,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.16, 12, 32), outerRingMat);
  outerRing.position.set(0, 2.25, 0);
  group.add(outerRing);

  const vortexMat = new THREE.MeshBasicMaterial({
    color: 0x475569,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
  });
  const vortex = new THREE.Mesh(new THREE.CircleGeometry(1.58, 28), vortexMat);
  vortex.position.set(0, 2.25, 0);
  group.add(vortex);

  const setUnlocked = (unlocked: boolean) => {
    if (unlocked) {
      outerRingMat.color.setHex(0x22d3ee);
      outerRingMat.emissive.setHex(0x06b6d4);
      outerRingMat.emissiveIntensity = 1.4;
      vortexMat.color.setHex(0x38bdf8);
      vortexMat.opacity = 0.78;
      keystones.forEach((ks) => {
        const m = ks.material as THREE.MeshStandardMaterial;
        m.color.setHex(0x34d399);
        m.emissive.setHex(0x10b981);
        m.emissiveIntensity = 1.4;
      });
    } else {
      outerRingMat.color.setHex(0x64748b);
      outerRingMat.emissive.setHex(0x334155);
      outerRingMat.emissiveIntensity = 0.5;
      vortexMat.color.setHex(0x475569);
      vortexMat.opacity = 0.3;
    }
  };

  return { group, vortex, outerRing, keystones, setUnlocked };
}

export interface BossRig {
  group: THREE.Group;
  decoys: THREE.Mesh[];
  crown: THREE.Group;
  core: THREE.Mesh;
}

/**
 * 9-part Raja Phishing final boss with crown, cloak, mask, staff, and orbiting decoy masks.
 */
export function createRajaPhishingBoss(shadowTex: THREE.CanvasTexture): BossRig {
  const group = new THREE.Group();
  group.add(createContactShadow(shadowTex, 2.4, 0.55));

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x2e1065,
    roughness: 0.4,
    metalness: 0.65,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: 0x4c1d95,
    roughness: 0.78,
    metalness: 0.15,
  });
  const glowOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.4,
  });

  // Floating cloak skirt
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.8, 8), cloakMat);
  cloak.position.y = 1.8;
  cloak.castShadow = true;
  group.add(cloak);

  // Chest armor
  const chest = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), armorMat);
  chest.position.y = 3.1;
  chest.scale.set(1.1, 1.25, 0.85);
  group.add(chest);

  // Glowing deceit core
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), glowOrange);
  core.position.set(0, 3.1, 0.75);
  group.add(core);

  // Head / Deceit Mask
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.9), armorMat);
  head.position.y = 4.55;
  group.add(head);

  const maskVisor = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 0.15), glowOrange);
  maskVisor.position.set(0, 4.58, 0.45);
  group.add(maskVisor);

  // Spiked Crown
  const crown = new THREE.Group();
  crown.position.y = 5.2;
  const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.25, 8), glowOrange);
  crown.add(crownBand);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 5), glowOrange);
    spike.position.set(Math.cos(angle) * 0.44, 0.4, Math.sin(angle) * 0.44);
    crown.add(spike);
  }
  group.add(crown);

  // Staff of Fake Links
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 4.4, 8), armorMat);
  staff.position.set(1.45, 2.6, 0.35);
  staff.rotation.z = -0.14;
  group.add(staff);

  const staffOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), glowOrange);
  staffOrb.position.set(1.75, 4.85, 0.35);
  group.add(staffOrb);

  // Orbiting decoy masks
  const decoys: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const decoy = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x7e22ce,
        emissiveIntensity: 1.0,
        roughness: 0.2,
        metalness: 0.5,
      }),
    );
    const a = (i / 3) * Math.PI * 2;
    decoy.position.set(Math.cos(a) * 2.4, 3.0, Math.sin(a) * 2.4);
    group.add(decoy);
    decoys.push(decoy);
  }

  return { group, decoys, crown, core };
}

/**
 * Decorative multi-spire digital crystal cluster grounded at y=0.
 */
export function createCrystalCluster(colorHex: number, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
    metalness: 0.15,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.55,
    roughness: 0.18,
    metalness: 0.25,
  });

  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), baseMat);
  rock.scale.set(1.2, 0.45, 1.2);
  rock.position.y = 0.22;
  group.add(rock);

  const spires = [
    { x: 0, z: 0, h: 2.1, r: 0.28, rx: 0.05, rz: -0.05 },
    { x: 0.32, z: 0.18, h: 1.45, r: 0.2, rx: 0.18, rz: -0.24 },
    { x: -0.28, z: 0.22, h: 1.25, r: 0.18, rx: 0.2, rz: 0.22 },
    { x: 0.05, z: -0.3, h: 1.55, r: 0.22, rx: -0.24, rz: 0.08 },
  ];
  spires.forEach((s) => {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(s.r, s.h, 6), crystalMat);
    spire.position.set(s.x, s.h * 0.48, s.z);
    spire.rotation.set(s.rx, 0, s.rz);
    group.add(spire);
  });

  group.scale.setScalar(scale);
  return group;
}
