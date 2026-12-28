import * as THREE from 'three';
import type { WorldTextureSet } from './textures';

export interface PlayerRig {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  torso: THREE.Group;
}

export interface NpcRig {
  group: THREE.Group;
  rightArm: THREE.Mesh;
  headGroup: THREE.Group;
}

function makeContactShadow(tex: THREE.CanvasTexture, radius = 0.65): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  return mesh;
}

/**
 * Composite 10-part third-person player avatar (grounded at y = 0).
 */
export function buildPlayerAvatar(textures: WorldTextureSet): PlayerRig {
  const group = new THREE.Group();
  group.add(makeContactShadow(textures.contactShadow, 0.58));

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68b62, roughness: 0.72, metalness: 0.0 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.68, metalness: 0.05 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.0 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.0 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.15 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1513, roughness: 0.88, metalness: 0.0 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75, metalness: 0.05 });

  // Legs with shoes
  const legGeo = new THREE.BoxGeometry(0.18, 0.62, 0.2);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.13, 0.36, 0);
  leftLeg.castShadow = true;
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.28), shoeMat);
  leftShoe.position.set(0, -0.31, 0.04);
  leftLeg.add(leftShoe);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.13, 0.36, 0);
  rightLeg.castShadow = true;
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.28), shoeMat);
  rightShoe.position.set(0, -0.31, 0.04);
  rightLeg.add(rightShoe);

  group.add(leftLeg, rightLeg);

  // Upper body group
  const torso = new THREE.Group();
  torso.position.y = 0.68;

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.64, 0.28), shirtMat);
  body.position.y = 0.32;
  body.castShadow = true;
  torso.add(body);

  // Collar / trim accent
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.3), collarMat);
  collar.position.set(0, 0.63, 0);
  torso.add(collar);

  // Small backpack accent (helps orientation from third-person camera)
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.14), packMat);
  backpack.position.set(0, 0.36, -0.2);
  backpack.castShadow = true;
  torso.add(backpack);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.14, 0.52, 0.15);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.32, 0.34, 0);
  leftArm.castShadow = true;
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), skinMat);
  leftHand.position.set(0, -0.28, 0);
  leftArm.add(leftHand);

  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.32, 0.34, 0);
  rightArm.castShadow = true;
  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), skinMat);
  rightHand.position.set(0, -0.28, 0);
  rightArm.add(rightHand);

  torso.add(leftArm, rightArm);

  // Neck + Head + Hair
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 10), skinMat);
  neck.position.set(0, 0.7, 0);
  torso.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.3), skinMat);
  head.position.set(0, 0.9, 0);
  head.castShadow = true;
  torso.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.32), hairMat);
  hair.position.set(0, 1.03, -0.01);
  torso.add(hair);

  // Subtle eye dots facing +Z (forward)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.02), eyeMat);
  eyeL.position.set(-0.07, 0.91, 0.155);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.07;
  torso.add(eyeL, eyeR);

  group.add(torso);
  return { group, leftLeg, rightLeg, leftArm, rightArm, torso };
}

/**
 * Composite Bangladeshi shopkeeper NPC (Rahim Chacha) behind counter.
 */
export function buildShopkeeperNpc(textures: WorldTextureSet): NpcRig {
  const group = new THREE.Group();
  group.add(makeContactShadow(textures.contactShadow, 0.6));

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb97e56, roughness: 0.72, metalness: 0.0 });
  const panjabiMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75, metalness: 0.0 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.62, metalness: 0.08 });
  const lungiMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88, metalness: 0.0 });
  const glassesMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.7 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7, metalness: 0.0 });

  // Lower garment
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.74, 12), lungiMat);
  lower.position.y = 0.37;
  lower.castShadow = true;
  group.add(lower);

  // Panjabi torso + teal vest
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.3), panjabiMat);
  body.position.y = 1.04;
  body.castShadow = true;
  group.add(body);

  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.32), vestMat);
  vest.position.y = 1.02;
  group.add(vest);

  // Arms
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.15), panjabiMat);
  leftArm.position.set(-0.34, 1.06, 0);
  group.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.15), panjabiMat);
  rightArm.position.set(0.34, 1.06, 0);
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), skinMat);
  rHand.position.y = -0.27;
  rightArm.add(rHand);
  group.add(rightArm);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.33, 0.32), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Friendly tupi / cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.12, 16), capMat);
  cap.position.y = 0.19;
  headGroup.add(cap);

  // Glasses frame
  const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.04), glassesMat);
  glasses.position.set(0, 0.03, 0.165);
  headGroup.add(glasses);

  // Beard accent
  const beard = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 }),
  );
  beard.position.set(0, -0.14, 0.13);
  headGroup.add(beard);

  group.add(headGroup);
  return { group, rightArm, headGroup };
}

/**
 * Composite Bangladeshi Grocery Shop (Rahim Store / মুদি দোকান).
 * Wide 3.2m front doorway opening (-5.4 to -2.2) at z = -3.2.
 */
export function buildGroceryShop(textures: WorldTextureSet): THREE.Group {
  const shop = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.plasterWall,
    color: 0xd4cbb8,
    roughness: 0.88,
    metalness: 0.0,
  });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9, metalness: 0.0 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.shopTile,
    color: 0xf1ece1,
    roughness: 0.72,
    metalness: 0.0,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.52, metalness: 0.15 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.78 });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodCounter,
    color: 0xe6d5c1,
    roughness: 0.68,
    metalness: 0.05,
  });

  // Raised floor plinth (center x=-4.4, z=-6.5, size 8.8 x 6.9)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 6.9), floorMat);
  floor.position.set(-4.4, 0.04, -6.5);
  floor.receiveShadow = true;
  shop.add(floor);

  const plinthStep = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 0.8), plinthMat);
  plinthStep.position.set(-3.8, 0.03, -2.7);
  plinthStep.receiveShadow = true;
  shop.add(plinthStep);

  // Walls (height 3.9m)
  const h = 3.9;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, h, 0.4), wallMat);
  backWall.position.set(-4.4, h / 2, -9.85);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  shop.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, 6.9), wallMat);
  leftWall.position.set(-8.65, h / 2, -6.55);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  shop.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, 6.9), wallMat);
  rightWall.position.set(-0.15, h / 2, -6.55);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  shop.add(rightWall);

  // Front wall jambs leaving a clear 3.2m wide doorway (-5.4 to -2.2)
  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(3.45, h, 0.4), wallMat);
  frontLeft.position.set(-7.12, h / 2, -3.2);
  frontLeft.castShadow = true;
  shop.add(frontLeft);

  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(2.3, h, 0.4), wallMat);
  frontRight.position.set(-1.05, h / 2, -3.2);
  frontRight.castShadow = true;
  shop.add(frontRight);

  // Small shuttered side display window on front-left facade
  const sideWinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.14), metalMat);
  sideWinFrame.position.set(-7.05, 1.75, -2.98);
  const sideWinGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.26, 0.86, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.65 }),
  );
  sideWinGlass.position.set(-7.05, 1.75, -2.93);
  shop.add(sideWinFrame, sideWinGlass);

  // Header beam above doorway
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.42), trimMat);
  lintel.position.set(-3.8, 3.42, -3.2);
  lintel.castShadow = true;
  shop.add(lintel);

  // Door frame posts
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.95, 0.48), metalMat);
  jambL.position.set(-5.38, 1.48, -3.2);
  const jambR = jambL.clone();
  jambR.position.x = -2.22;
  shop.add(jambL, jambR);

  // Roof slab
  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.28, 7.2), roofMat);
  roof.position.set(-4.4, 4.04, -6.5);
  roof.castShadow = true;
  shop.add(roof);

  // Corrugated teal/cream awning overhanging sidewalk
  const awningMat = new THREE.MeshStandardMaterial({
    map: textures.awningStripe,
    color: 0xe6edf5,
    roughness: 0.48,
    metalness: 0.18,
  });
  const awning = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.12, 2.1), awningMat);
  awning.position.set(-4.4, 3.05, -2.05);
  awning.rotation.x = 0.24;
  awning.castShadow = true;
  shop.add(awning);

  // Awning support poles on sidewalk edges
  const poleGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8);
  const pL = new THREE.Mesh(poleGeo, metalMat);
  pL.position.set(-8.6, 1.4, -1.15);
  const pR = pL.clone();
  pR.position.x = -0.2;
  shop.add(pL, pR);

  // Signboard above awning
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.shopSign,
    color: 0xfefefe,
    roughness: 0.42,
    metalness: 0.08,
    emissive: new THREE.Color(0x0f3b26),
    emissiveIntensity: 0.22,
  });
  const signboard = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.35, 0.18), signMat);
  signboard.position.set(-4.4, 4.82, -3.05);
  shop.add(signboard);

  // Subtle side signboard support struts
  const strutL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8), metalMat);
  strutL.position.set(-7.1, 4.2, -3.05);
  const strutR = strutL.clone();
  strutR.position.x = -1.7;
  shop.add(strutL, strutR);

  // Interior Product Shelf (left wall)
  const shelfFrame = new THREE.Group();
  shelfFrame.position.set(-7.75, 0, -6.3);
  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 4.2), metalMat);
  shelfBack.position.set(-0.45, 1.2, 0);
  shelfFrame.add(shelfBack);

  for (let level = 0; level < 4; level++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 4.1), woodMat);
    plank.position.set(0, 0.42 + level * 0.56, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelfFrame.add(plank);
  }

  // Soap packages & grocery jars on shelf (varied bright recognizable colors)
  const soapColors = [0xf59e0b, 0x10b981, 0x8b5cf6, 0xef4444, 0x3b82f6, 0xfbbf24];
  const boxGeo = new THREE.BoxGeometry(0.32, 0.24, 0.44);
  for (let level = 0; level < 3; level++) {
    for (let slot = 0; slot < 6; slot++) {
      const mat = new THREE.MeshStandardMaterial({
        color: soapColors[(slot + level) % soapColors.length],
        roughness: 0.45,
        metalness: 0.05,
      });
      const item = new THREE.Mesh(boxGeo, mat);
      item.position.set(0.15, 0.58 + level * 0.56, -1.55 + slot * 0.62);
      item.castShadow = true;
      shelfFrame.add(item);
    }
  }
  shop.add(shelfFrame);

  // Highlighted Soap Showcase Box on shelf front (eye-level visual cue)
  const soapDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.3, 0.56),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
      emissive: 0x92400e,
      emissiveIntensity: 0.35,
    }),
  );
  soapDisplay.position.set(-7.3, 1.15, -5.1);
  shop.add(soapDisplay);

  // Interior shelf label strip (procedural canvas texture) for clearer visual landmarking
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 96;
  const lCtx = labelCanvas.getContext('2d');
  if (lCtx) {
    lCtx.fillStyle = '#0f172a';
    lCtx.fillRect(0, 0, 512, 96);
    lCtx.strokeStyle = '#f59e0b';
    lCtx.lineWidth = 6;
    lCtx.strokeRect(4, 4, 504, 88);
    lCtx.fillStyle = '#fef3c7';
    lCtx.font = 'bold 34px sans-serif';
    lCtx.textAlign = 'center';
    lCtx.textBaseline = 'middle';
    lCtx.fillText('SOAP & DAILY CARE • সাবান', 256, 48);
  }
  const shelfLabelTex = new THREE.CanvasTexture(labelCanvas);
  shelfLabelTex.colorSpace = THREE.SRGBColorSpace;
  const shelfHeader = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.52),
    new THREE.MeshBasicMaterial({ map: shelfLabelTex }),
  );
  shelfHeader.position.set(-7.22, 2.55, -6.3);
  shelfHeader.rotation.y = Math.PI / 2;
  shop.add(shelfHeader);

  // Shop Counter (right-back interior)
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.04, 1.15), woodMat);
  counterBase.position.set(-2.5, 0.56, -7.35);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  shop.add(counterBase);

  const glassTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.52, 0.08, 1.18),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
    }),
  );
  glassTop.position.set(-2.5, 1.12, -7.35);
  shop.add(glassTop);

  // Small digital weighing scale on counter
  const scale = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.14, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.5 }),
  );
  scale.position.set(-1.35, 1.22, -7.35);
  shop.add(scale);

  // Sack of rice/grains in back corner
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xc8b28d, roughness: 0.92, metalness: 0.0 });
  const sack1 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.9, 10), sackMat);
  sack1.position.set(-6.0, 0.49, -9.05);
  const sack2 = sack1.clone();
  sack2.position.set(-5.1, 0.42, -9.05);
  sack2.scale.set(0.9, 0.85, 0.9);
  shop.add(sack1, sack2);

  // Warm interior hanging bulb & unshadowed PointLight for clearer shelf/counter contrast
  const bulbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
  );
  bulbMesh.position.set(-4.3, 3.35, -6.2);
  shop.add(bulbMesh);

  const shopLight = new THREE.PointLight(0xffe5b8, 18, 18, 1.4);
  shopLight.position.set(-4.4, 3.05, -5.85);
  shop.add(shopLight);

  // Subtle shop entrance floor guide mat
  const welcomeMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.03, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.9 }),
  );
  welcomeMat.position.set(-3.8, 0.09, -3.15);
  shop.add(welcomeMat);

  return shop;
}

/**
 * Composite 3-story Dhaka-style Residential Building.
 */
export function buildResidentialBuilding(textures: WorldTextureSet): THREE.Group {
  const bldg = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    map: textures.plasterWall,
    color: 0xe7dfd3,
    roughness: 0.86,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b4d71, roughness: 0.65 });
  const balconyMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.16,
    metalness: 0.65,
  });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.1 });

  // Main body centered at x = 8.35, z = -6.0
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.6, 8.6, 8.2), baseMat);
  body.position.set(8.35, 4.3, -6.0);
  body.castShadow = true;
  body.receiveShadow = true;
  bldg.add(body);

  // Parapet wall
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(7.85, 0.7, 8.45), trimMat);
  parapet.position.set(8.35, 8.95, -6.0);
  bldg.add(parapet);

  // Rooftop water tank (iconic Bangladeshi skyline silhouette!)
  const tankStand = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.6), balconyMat);
  tankStand.position.set(9.2, 9.55, -5.8);
  const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.45, 16), tankMat);
  waterTank.position.set(9.2, 10.45, -5.8);
  bldg.add(tankStand, waterTank);

  // Windows & Balconies on front face (facing street +Z)
  for (let floor = 0; floor < 3; floor++) {
    const y = 1.65 + floor * 2.65;
    for (let col = 0; col < 2; col++) {
      const wx = 6.6 + col * 3.2;
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.25, 0.16), glassMat);
      win.position.set(wx, y, -1.86);
      bldg.add(win);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 0.34), trimMat);
      frame.position.set(wx, y + 0.65, -1.78);
      bldg.add(frame);

      if (floor >= 1) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.85), balconyMat);
        slab.position.set(wx, y - 0.72, -1.5);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 0.08), trimMat);
        rail.position.set(wx, y - 0.35, -1.1);
        bldg.add(slab, rail);
      }
    }
  }

  // Entrance gate canopy
  const gate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.25), trimMat);
  gate.position.set(6.6, 1.1, -1.85);
  bldg.add(gate);

  return bldg;
}

/**
 * Composite shade tree (multi-part trunk + 4 layered foliage crowns).
 */
export function buildShadeTree(scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.8, 10), barkMat);
  trunk.position.y = 1.4;
  trunk.castShadow = true;
  tree.add(trunk);

  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65, 1), leafDark);
  c1.position.set(0, 3.6, 0);
  c1.scale.set(1.15, 0.88, 1.1);
  c1.castShadow = true;

  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 1), leafLight);
  c2.position.set(0.95, 3.3, 0.5);
  c2.castShadow = true;

  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), leafLight);
  c3.position.set(-0.9, 3.45, -0.45);
  c3.castShadow = true;

  const c4 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), leafDark);
  c4.position.set(0.15, 4.55, -0.15);

  tree.add(c1, c2, c3, c4);
  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Composite public wooden bench with metal legs.
 */
export function buildPublicBench(textures: WorldTextureSet): THREE.Group {
  const bench = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodCounter,
    color: 0xffffff,
    roughness: 0.65,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.72), woodMat);
  seat.position.y = 0.5;
  seat.castShadow = true;
  seat.receiveShadow = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 0.1), woodMat);
  back.position.set(0, 0.92, 0.3);
  back.rotation.x = -0.14;
  back.castShadow = true;

  bench.add(seat, back);

  for (const lx of [-1.15, 1.15]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), ironMat);
    legF.position.set(lx, 0.25, -0.26);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), ironMat);
    legB.position.set(lx, 0.48, 0.28);
    bench.add(legF, legB);
  }

  return bench;
}

/**
 * Streetlamp with warm glow head.
 */
export function buildStreetLamp(): THREE.Group {
  const lamp = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.7 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8), poleMat);
  pole.position.y = 2.6;
  pole.castShadow = true;

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.12), poleMat);
  arm.position.set(0.5, 5.15, 0);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.16, 0.28),
    new THREE.MeshBasicMaterial({ color: 0xffe4a1 }),
  );
  head.position.set(0.95, 5.02, 0);

  lamp.add(pole, arm, head);
  return lamp;
}
