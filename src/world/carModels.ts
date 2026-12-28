import * as THREE from 'three';
import type { CarSceneGroupVisibility } from '../game/carLabEngine';
import type { VehicleComponentId } from '../types/domain';

export interface CarRigBuildResult {
  root: THREE.Group;
  interactables: THREE.Mesh[];
  meshesByComponent: Map<VehicleComponentId, THREE.Mesh[]>;
  visibilityGroups: CarSceneGroupVisibility;
  textures: THREE.Texture[];
  disposeHelpers: () => void;
}

function createDashboardClusterTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070C1A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle backlit bezel border
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    // Left dial (RPM / Readiness visual ring)
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(138, 98, 56, Math.PI * 0.75, Math.PI * 2.1);
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RPM', 138, 106);

    // Center info strip (Passenger safety indicator motif)
    ctx.fillStyle = '#10B981';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('PARKED', 256, 72);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px sans-serif';
    ctx.fillText('RHD CABIN', 256, 104);
    ctx.fillText('VISUAL ONLY', 256, 128);

    // Right dial (Speedometer visual ring)
    ctx.strokeStyle = '#8B5CF6';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(374, 98, 56, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('0', 374, 106);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCenterScreenTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B1328';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLIMATE  24°C', 128, 56);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '13px sans-serif';
    ctx.fillText('AIRFLOW · CABIN INFO', 128, 92);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(54, 114, 148, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLicensePlateTexture(label: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 22, 128, 128, 124);
    grad.addColorStop(0, 'rgba(2, 6, 18, 0.78)');
    grad.addColorStop(0.65, 'rgba(2, 6, 18, 0.36)');
    grad.addColorStop(1, 'rgba(2, 6, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Builds an anatomically coherent, proportioned RHD 4-door sedan composite Group
 * using beveled extrusions, wheel arches, transparent glazing, sculpted seats,
 * seatbelts, RHD right-side steering wheel, left-side passenger glovebox, and vents.
 * Every selectable part is tagged via userData.componentId matching VEHICLE_COMPONENTS.
 */
export function buildProceduralPassengerSedan(): CarRigBuildResult {
  const root = new THREE.Group();
  root.name = 'ProceduralPassengerSedan';

  const interactables: THREE.Mesh[] = [];
  const meshesByComponent = new Map<VehicleComponentId, THREE.Mesh[]>();
  const textures: THREE.Texture[] = [];

  const registerMesh = (componentId: VehicleComponentId, mesh: THREE.Mesh) => {
    mesh.userData.componentId = componentId;
    interactables.push(mesh);
    const list = meshesByComponent.get(componentId) ?? [];
    list.push(mesh);
    meshesByComponent.set(componentId, list);
    return mesh;
  };

  // Dedicated materials per selectable component so highlighting never leaks across distinct parts
  const paintColor = 0x265c96; // Crisp metallic cerulean sedan blue
  const makePaintMat = () =>
    new THREE.MeshPhysicalMaterial({
      color: paintColor,
      metalness: 0.42,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });

  const makeTrimMat = (color = 0x1e2433, roughness = 0.75, metalness = 0.12) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
    });

  const makeChromeMat = (color = 0xcbd5e1) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.22,
      metalness: 0.82,
    });

  const makeGlassMat = (opacity = 0.34) =>
    new THREE.MeshPhysicalMaterial({
      color: 0xa5d8ff,
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

  const matBody = makePaintMat();
  const matRoof = makePaintMat();
  const matBonnet = makePaintMat();
  const matBoot = makePaintMat();
  const matDoors = makePaintMat();
  const matSideMirror = makePaintMat();

  const matFrontBumper = makeTrimMat(0x20293b, 0.52, 0.2);
  const matRearBumper = makeTrimMat(0x20293b, 0.52, 0.2);
  const matGrille = makeTrimMat(0x131824, 0.35, 0.65);
  const matExteriorHandle = makeChromeMat(0xdbeafe);

  const matHeadlight = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.42,
    roughness: 0.15,
    metalness: 0.15,
  });
  const matTailLight = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x991b1b,
    emissiveIntensity: 0.48,
    roughness: 0.22,
    metalness: 0.1,
  });

  const matFrontGlass = makeGlassMat(0.32);
  const matRearGlass = makeGlassMat(0.34);
  const matSideGlass = makeGlassMat(0.34);

  const matTyre = makeTrimMat(0x14171f, 0.88, 0.05);
  const matRim = makeChromeMat(0xc4cddb);

  // Cabin materials
  const matDashboard = makeTrimMat(0x202636, 0.72, 0.08);
  const matSteering = makeTrimMat(0x151924, 0.52, 0.18);
  const matDriverSeat = makeTrimMat(0x2e3952, 0.82, 0.04);
  const matPassengerSeat = makeTrimMat(0x374766, 0.82, 0.04);
  const matRearBench = makeTrimMat(0x313e59, 0.82, 0.04);
  const matSeatbelt = makeTrimMat(0x111520, 0.78, 0.05);
  const matBuckle = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x450a0a,
    emissiveIntensity: 0.22,
    roughness: 0.4,
    metalness: 0.2,
  });
  const matDoorPanel = makeTrimMat(0x252d40, 0.78, 0.06);
  const matRearviewMirror = makeTrimMat(0x161b26, 0.3, 0.5);
  const matMirrorSurface = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.92,
    roughness: 0.08,
  });
  const matAirVents = makeTrimMat(0x171d2b, 0.36, 0.42);
  const matCenterConsole = makeTrimMat(0x232b3e, 0.65, 0.12);
  const matInnerHandle = makeChromeMat(0xe2e8f0);
  const matGlovebox = makeTrimMat(0x2b344b, 0.62, 0.1);
  const matCabinLight = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde68a,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.05,
  });
  const matDarkFrame = makeTrimMat(0x121620, 0.8, 0.15);

  const clusterTex = createDashboardClusterTexture();
  const screenTex = createCenterScreenTexture();
  const plateTex = createLicensePlateTexture('RQ - LAB 01');
  const shadowTex = createContactShadowTexture();
  for (const t of [clusterTex, screenTex, plateTex, shadowTex]) {
    if (t) textures.push(t);
  }

  const matCluster = new THREE.MeshStandardMaterial({
    color: clusterTex ? 0xffffff : 0x0b1328,
    ...(clusterTex ? { map: clusterTex } : {}),
    emissive: 0x1e293b,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  const matScreen = new THREE.MeshStandardMaterial({
    color: screenTex ? 0xffffff : 0x0b1328,
    ...(screenTex ? { map: screenTex } : {}),
    emissive: 0x0f172a,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const matPlate = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    ...(plateTex ? { map: plateTex } : {}),
    roughness: 0.5,
  });

  // Groups for Cutaway / Interior toggles
  const exteriorShellGroup = new THREE.Group();
  const roofAndPillarsGroup = new THREE.Group();
  const outerDoorSkinsGroup = new THREE.Group();
  const sideWindowGlassGroup = new THREE.Group();
  const interiorCabinGroup = new THREE.Group();
  const rearviewMirrorGroup = new THREE.Group();

  root.add(
    exteriorShellGroup,
    roofAndPillarsGroup,
    outerDoorSkinsGroup,
    sideWindowGlassGroup,
    interiorCabinGroup,
    rearviewMirrorGroup,
  );

  // Soft contact shadow disc right beneath chassis
  if (shadowTex) {
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 4.75),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.008;
    root.add(contactShadow);
  }

  // Helper to bevel-extrude symmetrical profiles along X centered at 0
  const makeExtrudedBody = (
    points: Array<[number, number]>,
    depthX: number,
    bevel = 0.035,
  ): THREE.ExtrudeGeometry => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      shape.lineTo(points[i][0], points[i][1]);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depthX,
      steps: 1,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
    });
    // Rotate so shape (X=Z, Y=Y) extrudes symmetrically along world X
    geo.translate(0, 0, -depthX / 2);
    geo.rotateY(Math.PI / 2);
    return geo;
  };

  // ------------------------------------------------------------------
  // 1. EXTERIOR STRUCTURAL SHELL (body_shell)
  // ------------------------------------------------------------------
  // Cabin floor pan (hollow cabin interior starts above y=0.25)
  const floorPan = registerMesh(
    'body_shell',
    new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 2.24), matBody),
  );
  floorPan.position.set(0, 0.215, 0.14);
  floorPan.castShadow = true;
  floorPan.receiveShadow = true;
  exteriorShellGroup.add(floorPan);

  // Side rocker sills (left & right under-door steps)
  for (const side of [-1, 1]) {
    const sill = registerMesh(
      'body_shell',
      new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 2.02), matBody),
    );
    sill.position.set(side * 0.81, 0.29, 0.08);
    sill.castShadow = true;
    exteriorShellGroup.add(sill);

    // Front fender flanks framing wheel arch (no center engine block collision with bonnet)
    const frontFender = registerMesh(
      'body_shell',
      new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 1.18), matBody),
    );
    frontFender.position.set(side * 0.80, 0.57, -1.43);
    frontFender.castShadow = true;
    exteriorShellGroup.add(frontFender);

    // Rear quarter flanks
    const rearQuarter = registerMesh(
      'body_shell',
      new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.50, 1.12), matBody),
    );
    rearQuarter.position.set(side * 0.80, 0.62, 1.50);
    rearQuarter.castShadow = true;
    exteriorShellGroup.add(rearQuarter);

    // Dark wheel-arch liner eyebrows
    const frontArch = registerMesh(
      'body_shell',
      new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 8, 18, Math.PI), matDarkFrame),
    );
    frontArch.rotation.y = Math.PI / 2;
    frontArch.position.set(side * 0.88, 0.34, -1.32);
    exteriorShellGroup.add(frontArch);

    const rearArch = registerMesh(
      'body_shell',
      new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 8, 18, Math.PI), matDarkFrame),
    );
    rearArch.rotation.y = Math.PI / 2;
    rearArch.position.set(side * 0.88, 0.34, 1.32);
    exteriorShellGroup.add(rearArch);
  }

  // Front bulkhead / firewall separating engine bay & cabin + rear luggage bulkhead
  const firewall = registerMesh(
    'body_shell',
    new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 0.14), matDarkFrame),
  );
  firewall.position.set(0, 0.52, -0.96);
  exteriorShellGroup.add(firewall);

  const rearBulkhead = registerMesh(
    'body_shell',
    new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.54, 0.12), matBody),
  );
  rearBulkhead.position.set(0, 0.56, 1.12);
  exteriorShellGroup.add(rearBulkhead);

  // Rear parcel shelf between rear bench headrests & rear windshield
  const rearDeck = registerMesh(
    'body_shell',
    new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.36), matDarkFrame),
  );
  rearDeck.position.set(0, 0.88, 1.15);
  exteriorShellGroup.add(rearDeck);

  // Side rear bodywork outer shell around boot
  const bootSideWall = registerMesh(
    'body_shell',
    new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 0.82), matBody),
  );
  bootSideWall.position.set(0, 0.52, 1.62);
  exteriorShellGroup.add(bootSideWall);

  // Engine bay base tray under bonnet
  const engineTray = registerMesh(
    'body_shell',
    new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.40, 1.04), matDarkFrame),
  );
  engineTray.position.set(0, 0.48, -1.52);
  exteriorShellGroup.add(engineTray);

  // ------------------------------------------------------------------
  // 2. BONNET / HOOD & BOOT / TRUNK
  // ------------------------------------------------------------------
  const bonnetGeo = makeExtrudedBody(
    [
      [0.92, 0.87],
      [2.05, 0.72],
      [2.08, 0.68],
      [0.92, 0.81],
    ],
    1.46,
    0.03,
  );
  const bonnetMesh = registerMesh('bonnet', new THREE.Mesh(bonnetGeo, matBonnet));
  bonnetMesh.castShadow = true;
  bonnetMesh.receiveShadow = true;
  exteriorShellGroup.add(bonnetMesh);

  const bootGeo = makeExtrudedBody(
    [
      [-1.28, 0.90],
      [-2.06, 0.84],
      [-2.08, 0.75],
      [-1.28, 0.81],
    ],
    1.46,
    0.025,
  );
  const bootMesh = registerMesh('boot', new THREE.Mesh(bootGeo, matBoot));
  bootMesh.castShadow = true;
  bootMesh.receiveShadow = true;
  exteriorShellGroup.add(bootMesh);

  // Boot lid subtle badge bar & grab handle
  const bootAccent = registerMesh(
    'boot',
    new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.04), makeChromeMat()),
  );
  bootAccent.position.set(0, 0.78, 2.11);
  exteriorShellGroup.add(bootAccent);

  // ------------------------------------------------------------------
  // 3. ROOF & PILLARS (hidden in Cutaway mode)
  // ------------------------------------------------------------------
  const roofGeo = makeExtrudedBody(
    [
      [0.44, 1.38],
      [0.42, 1.43],
      [-0.90, 1.42],
      [-0.92, 1.37],
    ],
    1.28,
    0.025,
  );
  const roofMesh = registerMesh('roof', new THREE.Mesh(roofGeo, matRoof));
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  roofAndPillarsGroup.add(roofMesh);

  // A, B, C structural pillars framing windows
  const addPillar = (
    x: number,
    y1: number,
    z1: number,
    y2: number,
    z2: number,
    thick = 0.065,
  ) => {
    const dx = 0;
    const dy = y2 - y1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dy, dz);
    const pillar = registerMesh(
      'roof',
      new THREE.Mesh(new THREE.BoxGeometry(thick, len, thick), matDarkFrame),
    );
    pillar.position.set(x, (y1 + y2) / 2, (z1 + z2) / 2);
    pillar.rotation.x = Math.atan2(dz, dy);
    roofAndPillarsGroup.add(pillar);
  };
  for (const side of [-1, 1]) {
    addPillar(side * 0.67, 0.89, -0.88, 1.39, -0.44, 0.06); // A-pillar
    addPillar(side * 0.71, 0.89, 0.08, 1.40, 0.08, 0.065); // B-pillar
    addPillar(side * 0.67, 0.90, 1.28, 1.38, 0.89, 0.075); // C-pillar
  }

  // ------------------------------------------------------------------
  // 4. BUMPERS, GRILLE, HEADLIGHTS, TAIL LIGHTS
  // ------------------------------------------------------------------
  const frontBumperMesh = registerMesh(
    'front_bumper',
    new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.25, 0.24), matFrontBumper),
  );
  frontBumperMesh.position.set(0, 0.34, -2.09);
  frontBumperMesh.castShadow = true;
  exteriorShellGroup.add(frontBumperMesh);

  const frontLip = registerMesh(
    'front_bumper',
    new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.06, 0.26), matDarkFrame),
  );
  frontLip.position.set(0, 0.21, -2.10);
  exteriorShellGroup.add(frontLip);

  const frontPlate = registerMesh(
    'front_bumper',
    new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.02), matPlate),
  );
  frontPlate.position.set(0, 0.37, -2.215);
  exteriorShellGroup.add(frontPlate);

  const rearBumperMesh = registerMesh(
    'rear_bumper',
    new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.27, 0.22), matRearBumper),
  );
  rearBumperMesh.position.set(0, 0.35, 2.09);
  rearBumperMesh.castShadow = true;
  exteriorShellGroup.add(rearBumperMesh);

  const rearPlate = registerMesh(
    'rear_bumper',
    new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.02), matPlate),
  );
  rearPlate.position.set(0, 0.42, 2.205);
  exteriorShellGroup.add(rearPlate);

  // Grille frame & horizontal slats
  const grilleBase = registerMesh(
    'front_grille',
    new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.23, 0.08), matGrille),
  );
  grilleBase.position.set(0, 0.56, -2.12);
  exteriorShellGroup.add(grilleBase);

  for (let i = -1; i <= 1; i += 1) {
    const slat = registerMesh(
      'front_grille',
      new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.02, 0.095), makeChromeMat()),
    );
    slat.position.set(0, 0.56 + i * 0.06, -2.125);
    exteriorShellGroup.add(slat);
  }

  // Headlights (left & right corners)
  for (const side of [-1, 1]) {
    const hl = registerMesh(
      'headlights',
      new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.16), matHeadlight),
    );
    hl.position.set(side * 0.64, 0.61, -2.07);
    hl.rotation.y = side * -0.18;
    exteriorShellGroup.add(hl);
  }

  // Tail lights (left & right corners)
  for (const side of [-1, 1]) {
    const tl = registerMesh(
      'tail_lights',
      new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.14), matTailLight),
    );
    tl.position.set(side * 0.64, 0.67, 2.08);
    tl.rotation.y = side * 0.16;
    exteriorShellGroup.add(tl);
  }

  // ------------------------------------------------------------------
  // 5. WINDSHIELDS & SIDE WINDOWS
  // ------------------------------------------------------------------
  const frontWindshield = registerMesh(
    'front_windshield',
    new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.65), matFrontGlass),
  );
  frontWindshield.position.set(0, 1.14, -0.66);
  frontWindshield.rotation.x = Math.atan2(0.44, 0.50);
  exteriorShellGroup.add(frontWindshield);

  const rearWindshield = registerMesh(
    'rear_windshield',
    new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.60), matRearGlass),
  );
  rearWindshield.position.set(0, 1.14, 1.085);
  rearWindshield.rotation.x = Math.atan2(-0.39, 0.48);
  exteriorShellGroup.add(rearWindshield);

  // Side windows (4 door glass panes — hidden in Cutaway)
  for (const side of [-1, 1]) {
    const frontWin = registerMesh(
      'side_windows',
      new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.42), matSideGlass),
    );
    frontWin.position.set(side * 0.72, 1.13, -0.34);
    frontWin.rotation.y = Math.PI / 2;
    sideWindowGlassGroup.add(frontWin);

    const rearWin = registerMesh(
      'side_windows',
      new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.42), matSideGlass),
    );
    rearWin.position.set(side * 0.72, 1.13, 0.50);
    rearWin.rotation.y = Math.PI / 2;
    sideWindowGlassGroup.add(rearWin);
  }

  // ------------------------------------------------------------------
  // 6. SIDE MIRRORS, PASSENGER DOORS, EXTERIOR DOOR HANDLES
  // ------------------------------------------------------------------
  for (const side of [-1, 1]) {
    // Wing mirrors on front doors
    const stalk = registerMesh(
      'side_mirrors',
      new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.06), matDarkFrame),
    );
    stalk.position.set(side * 0.85, 0.90, -0.62);
    exteriorShellGroup.add(stalk);

    const mirrorHousing = registerMesh(
      'side_mirrors',
      new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.10, 0.10), matSideMirror),
    );
    mirrorHousing.position.set(side * 0.95, 0.92, -0.60);
    mirrorHousing.castShadow = true;
    exteriorShellGroup.add(mirrorHousing);

    const mirrorGlass = registerMesh(
      'side_mirrors',
      new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.08), matMirrorSurface),
    );
    mirrorGlass.position.set(side * 0.95, 0.92, -0.548);
    exteriorShellGroup.add(mirrorGlass);

    // Outer lower door panels (4 doors — hidden in Cutaway to open cabin side view!)
    for (const [zPos, len] of [
      [-0.36, 0.88],
      [0.54, 0.86],
    ] as const) {
      const outerDoor = registerMesh(
        'passenger_doors',
        new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, len), matDoors),
      );
      outerDoor.position.set(side * 0.83, 0.62, zPos);
      outerDoor.castShadow = true;
      outerDoor.receiveShadow = true;
      outerDoorSkinsGroup.add(outerDoor);

      // Exterior door handle on each door
      const handle = registerMesh(
        'exterior_door_handles',
        new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.17), matExteriorHandle),
      );
      handle.position.set(side * 0.87, 0.78, zPos + 0.22);
      outerDoorSkinsGroup.add(handle);
    }
  }

  // ------------------------------------------------------------------
  // 7. WHEELS & TYRES (4 Composite Assemblies)
  // ------------------------------------------------------------------
  const tyreGeo = new THREE.CylinderGeometry(0.325, 0.325, 0.21, 24);
  tyreGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.22, 18);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.23, 0.36, 0.042);

  for (const side of [-1, 1]) {
    for (const zAxle of [-1.32, 1.32]) {
      const tyre = registerMesh('wheels_tyres', new THREE.Mesh(tyreGeo, matTyre));
      tyre.position.set(side * 0.80, 0.325, zAxle);
      tyre.castShadow = true;
      exteriorShellGroup.add(tyre);

      const rim = registerMesh('wheels_tyres', new THREE.Mesh(rimGeo, matRim));
      rim.position.set(side * 0.80, 0.325, zAxle);
      exteriorShellGroup.add(rim);

      for (let s = 0; s < 3; s += 1) {
        const spoke = registerMesh('wheels_tyres', new THREE.Mesh(spokeGeo, matRim));
        spoke.position.set(side * 0.80, 0.325, zAxle);
        spoke.rotation.x = (s * Math.PI) / 3;
        exteriorShellGroup.add(spoke);
      }
    }
  }

  // ------------------------------------------------------------------
  // 8. INTERIOR CABIN (RHD LAYOUT: +X = DRIVER / -X = PASSENGER)
  // ------------------------------------------------------------------
  // Dashboard cross beam & lower console
  const dashUpper = registerMesh(
    'dashboard',
    new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.20, 0.36), matDashboard),
  );
  dashUpper.position.set(0, 0.78, -0.78);
  interiorCabinGroup.add(dashUpper);

  // Driver gauge binnacle hood on +X (RIGHT side — Bangladesh RHD!)
  const gaugeHood = registerMesh(
    'dashboard',
    new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.16), matDashboard),
  );
  gaugeHood.position.set(0.38, 0.90, -0.74);
  interiorCabinGroup.add(gaugeHood);

  const clusterScreen = registerMesh(
    'dashboard',
    new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.11), matCluster),
  );
  clusterScreen.position.set(0.38, 0.89, -0.655);
  interiorCabinGroup.add(clusterScreen);

  // Center infotainment screen on dashboard center
  const centerScreen = registerMesh(
    'dashboard',
    new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), matScreen),
  );
  centerScreen.position.set(0, 0.88, -0.615);
  interiorCabinGroup.add(centerScreen);

  // Steering Wheel strictly on RIGHT (+X = +0.38) for RHD visual recognition
  const steerCol = registerMesh(
    'steering_wheel',
    new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.22, 12), matSteering),
  );
  steerCol.rotation.x = Math.PI * 0.38;
  steerCol.position.set(0.38, 0.80, -0.58);
  interiorCabinGroup.add(steerCol);

  const steerRim = registerMesh(
    'steering_wheel',
    new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 24), matSteering),
  );
  steerRim.position.set(0.38, 0.85, -0.49);
  steerRim.rotation.x = -0.34;
  interiorCabinGroup.add(steerRim);

  const steerHub = registerMesh(
    'steering_wheel',
    new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 14), matSteering),
  );
  steerHub.position.set(0.38, 0.85, -0.49);
  steerHub.rotation.x = Math.PI / 2 - 0.34;
  interiorCabinGroup.add(steerHub);

  // Air vents across dashboard (passenger -X, center pair, driver +X) + rear console vent
  for (const vx of [-0.56, -0.08, 0.08, 0.58]) {
    const ventFrame = registerMesh(
      'air_vents',
      new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.065, 0.04), matAirVents),
    );
    ventFrame.position.set(vx, 0.78, -0.595);
    interiorCabinGroup.add(ventFrame);

    const louverBar = registerMesh(
      'air_vents',
      new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.012, 0.048), makeChromeMat()),
    );
    louverBar.position.set(vx, 0.78, -0.592);
    interiorCabinGroup.add(louverBar);
  }
  // Rear-facing console vent
  const rearVent = registerMesh(
    'air_vents',
    new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.03), matAirVents),
  );
  rearVent.position.set(0, 0.50, 0.145);
  interiorCabinGroup.add(rearVent);

  // Glove Compartment strictly on front-LEFT (-X = -0.40) facing Front Passenger Seat
  const gloveDoor = registerMesh(
    'glove_compartment',
    new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.08), matGlovebox),
  );
  gloveDoor.position.set(-0.40, 0.59, -0.62);
  interiorCabinGroup.add(gloveDoor);

  const gloveLatch = registerMesh(
    'glove_compartment',
    new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.03), makeChromeMat()),
  );
  gloveLatch.position.set(-0.33, 0.64, -0.575);
  interiorCabinGroup.add(gloveLatch);

  // Center Console between front seats
  const consoleBase = registerMesh(
    'center_console',
    new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.86), matCenterConsole),
  );
  consoleBase.position.set(0, 0.39, -0.29);
  interiorCabinGroup.add(consoleBase);

  const consoleArmrest = registerMesh(
    'center_console',
    new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.34), matCenterConsole),
  );
  consoleArmrest.position.set(0, 0.56, -0.04);
  interiorCabinGroup.add(consoleArmrest);

  for (const cz of [-0.36, -0.24]) {
    const cupRing = registerMesh(
      'center_console',
      new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 8, 16), makeChromeMat()),
    );
    cupRing.rotation.x = Math.PI / 2;
    cupRing.position.set(0, 0.535, cz);
    interiorCabinGroup.add(cupRing);
  }

  // Helper for contoured front bucket seats
  const buildBucketSeat = (
    compId: 'driver_seat' | 'front_passenger_seat',
    x: number,
    z: number,
    mat: THREE.MeshStandardMaterial,
  ) => {
    const cushion = registerMesh(compId, new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.46), mat));
    cushion.position.set(x, 0.36, z - 0.04);
    cushion.castShadow = true;
    interiorCabinGroup.add(cushion);

    const backrest = registerMesh(compId, new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.52, 0.12), mat));
    backrest.position.set(x, 0.65, z + 0.16);
    backrest.rotation.x = 0.16;
    backrest.castShadow = true;
    interiorCabinGroup.add(backrest);

    const headrest = registerMesh(compId, new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.09), mat));
    headrest.position.set(x, 0.99, z + 0.21);
    headrest.rotation.x = 0.12;
    interiorCabinGroup.add(headrest);
  };

  buildBucketSeat('driver_seat', 0.38, -0.14, matDriverSeat); // Right-front (RHD driver)
  buildBucketSeat('front_passenger_seat', -0.38, -0.14, matPassengerSeat); // Left-front (RHD passenger)

  // Rear Passenger Bench (3 seats + 3 headrests)
  const rearCushion = registerMesh(
    'rear_bench',
    new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.14, 0.48), matRearBench),
  );
  rearCushion.position.set(0, 0.37, 0.66);
  rearCushion.castShadow = true;
  interiorCabinGroup.add(rearCushion);

  const rearBack = registerMesh(
    'rear_bench',
    new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.50, 0.14), matRearBench),
  );
  rearBack.position.set(0, 0.67, 0.89);
  rearBack.rotation.x = 0.18;
  rearBack.castShadow = true;
  interiorCabinGroup.add(rearBack);

  for (const hx of [-0.42, 0, 0.42]) {
    const rHead = registerMesh(
      'rear_bench',
      new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.09), matRearBench),
    );
    rHead.position.set(hx, 0.98, 0.94);
    interiorCabinGroup.add(rHead);
  }

  // Seatbelts (diagonal straps + red latch buckles for front & rear seats)
  const addSeatbelt = (shoulderX: number, shoulderZ: number, buckleX: number, buckleZ: number) => {
    const strap = registerMesh(
      'seatbelts',
      new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.56, 0.015), matSeatbelt),
    );
    strap.position.set((shoulderX + buckleX) / 2, 0.64, (shoulderZ + buckleZ) / 2 + 0.02);
    strap.rotation.z = shoulderX > buckleX ? -0.48 : 0.48;
    strap.rotation.x = -0.18;
    interiorCabinGroup.add(strap);

    const buckle = registerMesh(
      'seatbelts',
      new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.07, 0.04), matBuckle),
    );
    buckle.position.set(buckleX, 0.43, buckleZ);
    interiorCabinGroup.add(buckle);
  };
  addSeatbelt(0.64, 0.04, 0.14, -0.02); // Front-right driver belt
  addSeatbelt(-0.64, 0.04, -0.14, -0.02); // Front-left passenger belt
  addSeatbelt(-0.64, 0.88, -0.22, 0.72); // Rear-left belt
  addSeatbelt(0.64, 0.88, 0.22, 0.72); // Rear-right belt

  // Interior Door Panels + Passenger Inner Door Handles
  for (const side of [-1, 1]) {
    for (const [zCard, lenCard] of [
      [-0.36, 0.84],
      [0.54, 0.82],
    ] as const) {
      const card = registerMesh(
        'door_panels',
        new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, lenCard), matDoorPanel),
      );
      card.position.set(side * 0.75, 0.55, zCard);
      interiorCabinGroup.add(card);

      const armrest = registerMesh(
        'door_panels',
        new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.34), matDoorPanel),
      );
      armrest.position.set(side * 0.71, 0.56, zCard + 0.04);
      interiorCabinGroup.add(armrest);

      // Inner door release handle (focusable & selectable in Interior + Cutaway)
      const innerHandle = registerMesh(
        'passenger_inner_handle',
        new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, 0.13), matInnerHandle),
      );
      innerHandle.position.set(side * 0.71, 0.68, zCard - 0.14);
      interiorCabinGroup.add(innerHandle);
    }
  }

  // Interior Rear-View Mirror (mounted near windshield top center)
  const mirrorArm = registerMesh(
    'rearview_mirror',
    new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 8), matRearviewMirror),
  );
  mirrorArm.position.set(0, 1.27, -0.58);
  mirrorArm.rotation.x = 0.45;
  rearviewMirrorGroup.add(mirrorArm);

  const mirrorBody = registerMesh(
    'rearview_mirror',
    new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.035), matRearviewMirror),
  );
  mirrorBody.position.set(0, 1.22, -0.54);
  rearviewMirrorGroup.add(mirrorBody);

  const mirrorFace = registerMesh(
    'rearview_mirror',
    new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.048), matMirrorSurface),
  );
  mirrorFace.position.set(0, 1.22, -0.521);
  rearviewMirrorGroup.add(mirrorFace);

  // Overhead Cabin Dome Light (header console near front roof line so it stays grounded in Interior & Cutaway)
  const domeHousing = registerMesh(
    'cabin_light',
    new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.12), matDarkFrame),
  );
  domeHousing.position.set(0, 1.32, -0.30);
  interiorCabinGroup.add(domeHousing);

  const domeLens = registerMesh(
    'cabin_light',
    new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 0.075), matCabinLight),
  );
  domeLens.position.set(0, 1.305, -0.30);
  interiorCabinGroup.add(domeLens);

  const visibilityGroups: CarSceneGroupVisibility = {
    roofAndPillars: roofAndPillarsGroup,
    outerDoorSkins: outerDoorSkinsGroup,
    sideWindowGlass: sideWindowGlassGroup,
    interiorCabin: interiorCabinGroup,
    exteriorShell: exteriorShellGroup,
    rearviewMirror: rearviewMirrorGroup,
  };

  const disposeHelpers = () => {
    for (const tex of textures) {
      tex.dispose();
    }
  };

  return {
    root,
    interactables,
    meshesByComponent,
    visibilityGroups,
    textures,
    disposeHelpers,
  };
}
