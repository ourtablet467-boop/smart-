import * as THREE from 'three';
import type { TapComponentId, TapTypeId } from '../types/domain';

export interface TapRig {
  tapId: TapTypeId;
  root: THREE.Group;
  focusPosition: THREE.Vector3;
  selectionRing: THREE.Mesh;
  waterStream: THREE.Mesh;
  rippleRing: THREE.Mesh;
  handleGroup?: THREE.Group;
  leverGroup?: THREE.Group;
  sensorLed?: THREE.Mesh;
  aeratorExit: THREE.Vector3;
}

export interface TapLabWorld {
  root: THREE.Group;
  taps: Record<TapTypeId, TapRig>;
  interactiveMeshes: THREE.Object3D[];
  ownedTextures: THREE.Texture[];
}

function tagInteractive(obj: THREE.Object3D, tapId: TapTypeId, componentId: TapComponentId): void {
  obj.userData.tapId = tapId;
  obj.userData.componentId = componentId;
  obj.traverse((child) => {
    child.userData.tapId = tapId;
    child.userData.componentId = componentId;
  });
}

function createTileWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#9DB2C0';
    ctx.fillRect(0, 0, 512, 512);

    const tileW = 128;
    const tileH = 64;
    for (let row = 0; row < 512 / tileH; row++) {
      const offsetX = row % 2 === 0 ? 0 : tileW / 2;
      for (let col = -1; col <= 512 / tileW; col++) {
        const x = col * tileW + offsetX;
        const y = row * tileH;
        const shade = ((row * 7 + col * 13) & 3) * 4;
        ctx.fillStyle = `rgb(${214 - shade}, ${224 - shade}, ${231 - shade})`;
        ctx.fillRect(x + 3, y + 3, tileW - 6, tileH - 6);

        // Subtle ceramic bevel highlight
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.fillRect(x + 3, y + 3, tileW - 6, 4);
      }
    }

    // Crisp slate grout lines
    ctx.strokeStyle = '#738A9B';
    ctx.lineWidth = 4;
    for (let y = 0; y <= 512; y += tileH) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    for (let row = 0; row < 512 / tileH; row++) {
      const offsetX = row % 2 === 0 ? 0 : tileW / 2;
      for (let col = 0; col <= 512 / tileW; col++) {
        const x = col * tileW + offsetX;
        ctx.beginPath();
        ctx.moveTo(x, row * tileH);
        ctx.lineTo(x, (row + 1) * tileH);
        ctx.stroke();
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 1.4);
  texture.anisotropy = 4;
  return texture;
}

function createTerrazzoCounterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#C6BFAE';
    ctx.fillRect(0, 0, 512, 256);

    // Deterministic warm terrazzo mineral flecks for crisp contrast against white basins
    const colors = ['#9CA3AF', '#64748B', '#8C8273', '#E7E2D8', '#525F6C'];
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 460; i++) {
      const x = rand() * 512;
      const y = rand() * 256;
      const r = 1.6 + rand() * 4.2;
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.5 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.4, 1);
  texture.anisotropy = 4;
  return texture;
}

function createWaterPair(
  aeratorExit: THREE.Vector3,
  basinFloorY: number,
  colorHex: number,
): { stream: THREE.Mesh; ripple: THREE.Mesh } {
  const streamHeight = Math.max(0.25, aeratorExit.y - basinFloorY);
  const streamGeo = new THREE.CylinderGeometry(0.028, 0.044, streamHeight, 14, 1, false);
  const streamMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.68,
    roughness: 0.08,
    metalness: 0.0,
    emissive: new THREE.Color('#0EA5E9'),
    emissiveIntensity: 0.18,
  });
  const stream = new THREE.Mesh(streamGeo, streamMat);
  stream.position.set(aeratorExit.x, basinFloorY + streamHeight / 2, aeratorExit.z);
  stream.visible = false;

  const rippleGeo = new THREE.TorusGeometry(0.14, 0.012, 8, 28);
  rippleGeo.rotateX(Math.PI / 2);
  const rippleMat = new THREE.MeshBasicMaterial({
    color: '#BAE6FD',
    transparent: true,
    opacity: 0.75,
  });
  const ripple = new THREE.Mesh(rippleGeo, rippleMat);
  ripple.position.set(aeratorExit.x, basinFloorY + 0.018, aeratorExit.z);
  ripple.visible = false;

  return { stream, ripple };
}

function buildBasinBowl(x: number, ceramicMat: THREE.Material, drainMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, 0.16);

  // Outer raised rim
  const rimGeo = new THREE.TorusGeometry(0.58, 0.055, 16, 40);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, ceramicMat);
  rim.position.y = 0.045;
  rim.scale.set(1.18, 1, 0.88);
  rim.castShadow = true;
  rim.receiveShadow = true;
  group.add(rim);

  // Inner curved basin wall (open top cylinder tapered down)
  const wallGeo = new THREE.CylinderGeometry(0.57, 0.42, 0.34, 36, 1, true);
  const innerMat = ceramicMat.clone();
  innerMat.side = THREE.DoubleSide;
  const wall = new THREE.Mesh(wallGeo, innerMat);
  wall.position.y = -0.125;
  wall.scale.set(1.18, 1, 0.88);
  wall.receiveShadow = true;
  group.add(wall);

  // Basin floor
  const floorGeo = new THREE.CircleGeometry(0.425, 36);
  floorGeo.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(floorGeo, ceramicMat);
  floor.position.y = -0.29;
  floor.scale.set(1.18, 1, 0.88);
  floor.receiveShadow = true;
  group.add(floor);

  // Chrome drain strainer ring
  const drainRing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.018, 20), drainMat);
  drainRing.position.set(0, -0.285, 0);
  group.add(drainRing);

  const drainHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.058, 20).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.9 }),
  );
  drainHole.position.set(0, -0.274, 0);
  group.add(drainHole);

  return group;
}

function buildSelectionRing(accentHex: string): THREE.Mesh {
  const geo = new THREE.RingGeometry(0.29, 0.37, 40);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: accentHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
  });
  const ring = new THREE.Mesh(geo, mat);
  ring.position.set(0, 0.012, -0.46);
  return ring;
}

export function buildTapLabWorld(): TapLabWorld {
  const root = new THREE.Group();
  const ownedTextures: THREE.Texture[] = [];
  const interactiveMeshes: THREE.Object3D[] = [];

  const tileTex = createTileWallTexture();
  const counterTex = createTerrazzoCounterTexture();
  ownedTextures.push(tileTex, counterTex);

  // Shared calibrated PBR materials with distinct metallic/matte contrast
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#CBD5E1',
    metalness: 0.94,
    roughness: 0.14,
  });
  const brushedNickelMat = new THREE.MeshStandardMaterial({
    color: '#94A3B8',
    metalness: 0.85,
    roughness: 0.28,
  });
  const satinSteelMat = new THREE.MeshStandardMaterial({
    color: '#64748B',
    metalness: 0.86,
    roughness: 0.24,
  });
  const aeratorMat = new THREE.MeshStandardMaterial({
    color: '#1E293B',
    metalness: 0.72,
    roughness: 0.42,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: '#F1F5F9',
    metalness: 0.03,
    roughness: 0.22,
  });
  const counterMat = new THREE.MeshStandardMaterial({
    map: counterTex,
    roughness: 0.48,
    metalness: 0.04,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: '#1E293B',
    roughness: 0.68,
    metalness: 0.12,
  });
  const backsplashMat = new THREE.MeshStandardMaterial({
    map: tileTex,
    roughness: 0.36,
    metalness: 0.03,
  });

  // Countertop deck (y = 0 top surface)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 2.05), counterMat);
  deck.position.set(0, -0.09, -0.02);
  deck.receiveShadow = true;
  deck.castShadow = true;
  root.add(deck);

  // Under-counter apron cabinet
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(6.95, 1.35, 1.8), cabinetMat);
  cabinet.position.set(0, -0.85, -0.08);
  cabinet.receiveShadow = true;
  root.add(cabinet);

  // Soft front trim strip
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(7.02, 0.045, 0.05),
    new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.5, roughness: 0.35 }),
  );
  trim.position.set(0, -0.22, 0.84);
  root.add(trim);

  // Backsplash tiled wall
  const backsplash = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.6, 0.16), backsplashMat);
  backsplash.position.set(0, 1.18, -1.04);
  backsplash.receiveShadow = true;
  root.add(backsplash);

  // Subtle top ledge trim on backsplash
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(7.64, 0.07, 0.24), ceramicMat);
  ledge.position.set(0, 2.5, -1.02);
  root.add(ledge);

  // Subtle painted bathroom wall panels flanking backsplash
  const sideWallMat = new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.9 });
  const floorMat = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.85 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 12).rotateX(-Math.PI / 2), floorMat);
  floor.position.y = -1.52;
  floor.receiveShadow = true;
  root.add(floor);

  const upperWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), sideWallMat);
  upperWall.position.set(0, 2.5, -1.16);
  root.add(upperWall);

  // Build 3 recessed basins + 3 distinct composite taps
  const basinXs: Record<TapTypeId, number> = {
    twist_tap: -2.2,
    lever_mixer: 0,
    sensor_tap: 2.2,
  };

  Object.values(basinXs).forEach((bx) => {
    root.add(buildBasinBowl(bx, ceramicMat, chromeMat));
  });

  // ---------------------------------------------------------------------------
  // 1. TRADITIONAL TWIST-HANDLE TAP (Left)
  // ---------------------------------------------------------------------------
  const twistGroup = new THREE.Group();
  twistGroup.position.set(basinXs.twist_tap, 0, 0);

  const twistBase = new THREE.Group();
  const twistEscutcheon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.06, 28), chromeMat);
  twistEscutcheon.position.set(0, 0.03, -0.46);
  twistEscutcheon.castShadow = true;
  const twistBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.44, 24), chromeMat);
  twistBody.position.set(0, 0.26, -0.46);
  twistBody.castShadow = true;
  twistBase.add(twistEscutcheon, twistBody);
  tagInteractive(twistBase, 'twist_tap', 'base');
  twistGroup.add(twistBase);
  interactiveMeshes.push(twistBase);

  const twistSpoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.34, -0.46),
    new THREE.Vector3(0, 0.49, -0.28),
    new THREE.Vector3(0, 0.52, -0.02),
    new THREE.Vector3(0, 0.42, 0.12),
  ]);
  const twistSpout = new THREE.Mesh(new THREE.TubeGeometry(twistSpoutCurve, 24, 0.052, 16, false), chromeMat);
  twistSpout.castShadow = true;
  tagInteractive(twistSpout, 'twist_tap', 'spout');
  twistGroup.add(twistSpout);
  interactiveMeshes.push(twistSpout);

  const twistAerator = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.055, 20), aeratorMat);
  twistAerator.position.set(0, 0.4, 0.13);
  twistAerator.rotation.x = 0.25;
  tagInteractive(twistAerator, 'twist_tap', 'aerator');
  twistGroup.add(twistAerator);
  interactiveMeshes.push(twistAerator);

  // Classic 4-arm cross handle on top of valve stem
  const handleGroup = new THREE.Group();
  handleGroup.position.set(0, 0.55, -0.46);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 18), brushedNickelMat);
  stem.position.y = -0.04;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.065, 20), chromeMat);
  handleGroup.add(stem, hub);
  const armCapMat = new THREE.MeshStandardMaterial({ color: '#0284C7', roughness: 0.35, metalness: 0.2 });
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.018, 16), armCapMat);
  topCap.position.y = 0.038;
  handleGroup.add(topCap);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.21, 14), chromeMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(Math.cos(angle) * 0.13, 0, Math.sin(angle) * 0.13);
    arm.rotation.y = -angle;
    arm.castShadow = true;

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), chromeMat);
    knob.position.set(Math.cos(angle) * 0.23, 0, Math.sin(angle) * 0.23);
    handleGroup.add(arm, knob);
  }
  tagInteractive(handleGroup, 'twist_tap', 'handle');
  twistGroup.add(handleGroup);
  interactiveMeshes.push(handleGroup);

  const twistSelection = buildSelectionRing('#38BDF8');
  twistGroup.add(twistSelection);
  const twistExit = new THREE.Vector3(0, 0.38, 0.13);
  const twistWater = createWaterPair(twistExit, -0.28, 0x38bdf8);
  twistGroup.add(twistWater.stream, twistWater.ripple);
  root.add(twistGroup);

  // ---------------------------------------------------------------------------
  // 2. SINGLE-LEVER MIXER TAP (Center)
  // ---------------------------------------------------------------------------
  const mixerGroup = new THREE.Group();
  mixerGroup.position.set(basinXs.lever_mixer, 0, 0);

  const mixerBase = new THREE.Group();
  const mixerFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.055, 32), brushedNickelMat);
  mixerFoot.position.set(0, 0.028, -0.46);
  const mixerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.56, 32), brushedNickelMat);
  mixerBody.position.set(0, 0.32, -0.46);
  mixerBody.castShadow = true;
  mixerBase.add(mixerFoot, mixerBody);
  tagInteractive(mixerBase, 'lever_mixer', 'base');
  mixerGroup.add(mixerBase);
  interactiveMeshes.push(mixerBase);

  // Sleek rectangular/beveled spout angled gently forward
  const mixerSpoutGroup = new THREE.Group();
  const mixerSpoutBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.62), brushedNickelMat);
  mixerSpoutBar.position.set(0, 0.44, -0.15);
  mixerSpoutBar.rotation.x = 0.09;
  mixerSpoutBar.castShadow = true;
  mixerSpoutGroup.add(mixerSpoutBar);
  tagInteractive(mixerSpoutGroup, 'lever_mixer', 'spout');
  mixerGroup.add(mixerSpoutGroup);
  interactiveMeshes.push(mixerSpoutGroup);

  const mixerAerator = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 20), aeratorMat);
  mixerAerator.position.set(0, 0.39, 0.13);
  tagInteractive(mixerAerator, 'lever_mixer', 'aerator');
  mixerGroup.add(mixerAerator);
  interactiveMeshes.push(mixerAerator);

  // Red / Blue hot & cold indicators mounted clearly on front collar below spout
  const hotColdGroup = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.052, 0.026),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.45 }),
  );
  plate.position.set(0, 0.63, -0.31);
  const redDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.032, 16).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: '#EF4444',
      emissive: new THREE.Color('#DC2626'),
      emissiveIntensity: 0.35,
      roughness: 0.3,
    }),
  );
  redDot.position.set(-0.055, 0.63, -0.3);
  const blueDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.032, 16).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: '#3B82F6',
      emissive: new THREE.Color('#2563EB'),
      emissiveIntensity: 0.35,
      roughness: 0.3,
    }),
  );
  blueDot.position.set(0.055, 0.63, -0.3);
  hotColdGroup.add(plate, redDot, blueDot);
  tagInteractive(hotColdGroup, 'lever_mixer', 'hot_cold_mark');
  mixerGroup.add(hotColdGroup);
  interactiveMeshes.push(hotColdGroup);

  // Sculpted single lifting/swiveling lever on top
  const leverGroup = new THREE.Group();
  leverGroup.position.set(0, 0.66, -0.46);
  const leverCap = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.146, 0.1, 28), chromeMat);
  leverCap.castShadow = true;
  const leverArm = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.038, 0.39), chromeMat);
  leverArm.position.set(0, 0.045, 0.16);
  leverArm.castShadow = true;
  const leverTip = new THREE.Mesh(
    new THREE.BoxGeometry(0.115, 0.036, 0.06),
    new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.9, roughness: 0.15 }),
  );
  leverTip.position.set(0, 0.048, 0.35);
  leverGroup.add(leverCap, leverArm, leverTip);
  tagInteractive(leverGroup, 'lever_mixer', 'lever');
  mixerGroup.add(leverGroup);
  interactiveMeshes.push(leverGroup);

  const mixerSelection = buildSelectionRing('#8B5CF6');
  mixerGroup.add(mixerSelection);
  const mixerExit = new THREE.Vector3(0, 0.37, 0.13);
  const mixerWater = createWaterPair(mixerExit, -0.28, 0x60a5fa);
  mixerGroup.add(mixerWater.stream, mixerWater.ripple);
  root.add(mixerGroup);

  // ---------------------------------------------------------------------------
  // 3. TOUCHLESS SENSOR TAP (Right)
  // ---------------------------------------------------------------------------
  const sensorGroup = new THREE.Group();
  sensorGroup.position.set(basinXs.sensor_tap, 0, 0);

  const sensorBase = new THREE.Group();
  const sensorFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.05, 28), satinSteelMat);
  sensorFoot.position.set(0, 0.025, -0.46);
  const sensorPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.42, 24), chromeMat);
  sensorPillar.position.set(0, 0.24, -0.46);
  sensorPillar.castShadow = true;
  sensorBase.add(sensorFoot, sensorPillar);
  tagInteractive(sensorBase, 'sensor_tap', 'base');
  sensorGroup.add(sensorBase);
  interactiveMeshes.push(sensorBase);

  // Tall curved gooseneck spout
  const sensorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.4, -0.46),
    new THREE.Vector3(0, 0.86, -0.44),
    new THREE.Vector3(0, 1.04, -0.18),
    new THREE.Vector3(0, 0.88, 0.08),
    new THREE.Vector3(0, 0.62, 0.13),
  ]);
  const sensorSpout = new THREE.Mesh(new THREE.TubeGeometry(sensorCurve, 32, 0.048, 18, false), chromeMat);
  sensorSpout.castShadow = true;
  tagInteractive(sensorSpout, 'sensor_tap', 'spout');
  sensorGroup.add(sensorSpout);
  interactiveMeshes.push(sensorSpout);

  const sensorAerator = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.054, 0.05, 20), aeratorMat);
  sensorAerator.position.set(0, 0.6, 0.13);
  tagInteractive(sensorAerator, 'sensor_tap', 'aerator');
  sensorGroup.add(sensorAerator);
  interactiveMeshes.push(sensorAerator);

  // Dark IR sensor window housing on lower front face
  const sensorWindowGroup = new THREE.Group();
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.155, 0.11, 0.04),
    new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.65, roughness: 0.3 }),
  );
  bezel.position.set(0, 0.21, -0.345);
  const irGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.125, 0.075, 0.025),
    new THREE.MeshStandardMaterial({
      color: '#020617',
      roughness: 0.08,
      metalness: 0.9,
      emissive: new THREE.Color('#064E3B'),
      emissiveIntensity: 0.25,
    }),
  );
  irGlass.position.set(0, 0.21, -0.328);
  const sensorLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.015, 12, 10),
    new THREE.MeshStandardMaterial({
      color: '#10B981',
      emissive: new THREE.Color('#10B981'),
      emissiveIntensity: 0.6,
    }),
  );
  sensorLed.position.set(0.038, 0.21, -0.312);
  sensorWindowGroup.add(bezel, irGlass, sensorLed);
  tagInteractive(sensorWindowGroup, 'sensor_tap', 'sensor_window');
  sensorGroup.add(sensorWindowGroup);
  interactiveMeshes.push(sensorWindowGroup);

  const sensorSelection = buildSelectionRing('#10B981');
  sensorGroup.add(sensorSelection);
  const sensorExit = new THREE.Vector3(0, 0.58, 0.13);
  const sensorWater = createWaterPair(sensorExit, -0.28, 0x34d399);
  sensorGroup.add(sensorWater.stream, sensorWater.ripple);
  root.add(sensorGroup);

  const taps: Record<TapTypeId, TapRig> = {
    twist_tap: {
      tapId: 'twist_tap',
      root: twistGroup,
      focusPosition: new THREE.Vector3(basinXs.twist_tap, 0.35, -0.15),
      selectionRing: twistSelection,
      waterStream: twistWater.stream,
      rippleRing: twistWater.ripple,
      handleGroup,
      aeratorExit: twistExit,
    },
    lever_mixer: {
      tapId: 'lever_mixer',
      root: mixerGroup,
      focusPosition: new THREE.Vector3(basinXs.lever_mixer, 0.42, -0.15),
      selectionRing: mixerSelection,
      waterStream: mixerWater.stream,
      rippleRing: mixerWater.ripple,
      leverGroup,
      aeratorExit: mixerExit,
    },
    sensor_tap: {
      tapId: 'sensor_tap',
      root: sensorGroup,
      focusPosition: new THREE.Vector3(basinXs.sensor_tap, 0.46, -0.15),
      selectionRing: sensorSelection,
      waterStream: sensorWater.stream,
      rippleRing: sensorWater.ripple,
      sensorLed,
      aeratorExit: sensorExit,
    },
  };

  return { root, taps, interactiveMeshes, ownedTextures };
}
