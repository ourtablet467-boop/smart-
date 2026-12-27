import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  tex.needsUpdate = true;
  return tex;
}

export interface WorldTextureSet {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  shopTile: THREE.CanvasTexture;
  shopSign: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
  awningStripe: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  woodCounter: THREE.CanvasTexture;
  grassGround: THREE.CanvasTexture;
  dispose: () => void;
}

export function createWorldTextures(maxAnisotropy: number): WorldTextureSet {
  // 1. Asphalt Road Texture
  const [asphC, asphCtx] = makeCanvas(512, 512);
  asphCtx.fillStyle = '#252936';
  asphCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const shade = 30 + Math.floor(Math.random() * 24);
    asphCtx.fillStyle = `rgb(${shade},${shade + 3},${shade + 10})`;
    asphCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Subtle road lane dashes
  asphCtx.fillStyle = '#d4b463';
  asphCtx.fillRect(24, 248, 120, 14);
  asphCtx.fillRect(260, 248, 120, 14);
  const asphalt = finalizeTexture(asphC, maxAnisotropy, 3, 1);

  // 2. Concrete Sidewalk Tiles
  const [swC, swCtx] = makeCanvas(256, 256);
  swCtx.fillStyle = '#7e8494';
  swCtx.fillRect(0, 0, 256, 256);
  swCtx.strokeStyle = '#5c6270';
  swCtx.lineWidth = 4;
  for (let x = 0; x <= 256; x += 64) {
    swCtx.beginPath();
    swCtx.moveTo(x, 0);
    swCtx.lineTo(x, 256);
    swCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    swCtx.beginPath();
    swCtx.moveTo(0, y);
    swCtx.lineTo(256, y);
    swCtx.stroke();
  }
  for (let i = 0; i < 900; i++) {
    const s = 110 + Math.floor(Math.random() * 35);
    swCtx.fillStyle = `rgba(${s},${s + 2},${s + 8},0.25)`;
    swCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sidewalk = finalizeTexture(swC, maxAnisotropy, 6, 3);

  // 3. Shop Interior Mosaic Tile Floor
  const [tileC, tileCtx] = makeCanvas(256, 256);
  tileCtx.fillStyle = '#d8d2c5';
  tileCtx.fillRect(0, 0, 256, 256);
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const even = (gx + gy) % 2 === 0;
      tileCtx.fillStyle = even ? '#d9d4c7' : '#c6c0b2';
      tileCtx.fillRect(gx * 64 + 2, gy * 64 + 2, 60, 60);
    }
  }
  const shopTile = finalizeTexture(tileC, maxAnisotropy, 4, 3);

  // 4. Bangladeshi Shop Signboard (রহিম স্টোর · মুদি দোকান)
  const [signC, signCtx] = makeCanvas(1024, 256);
  const grad = signCtx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#0f5132');
  grad.addColorStop(1, '#145c3c');
  signCtx.fillStyle = grad;
  signCtx.fillRect(0, 0, 1024, 256);
  signCtx.strokeStyle = '#f59e0b';
  signCtx.lineWidth = 14;
  signCtx.strokeRect(12, 12, 1000, 232);
  signCtx.fillStyle = '#fef3c7';
  signCtx.textAlign = 'center';
  signCtx.font = 'bold 78px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  signCtx.fillText('রহিম স্টোর · মুদি দোকান', 512, 122);
  signCtx.fillStyle = '#fbbf24';
  signCtx.font = 'bold 42px "Plus Jakarta Sans", sans-serif';
  signCtx.fillText('RAHIM STORE  •  GROCERY SHOP', 512, 194);
  const shopSign = finalizeTexture(signC, maxAnisotropy, 1, 1);
  shopSign.wrapS = THREE.ClampToEdgeWrapping;
  shopSign.wrapT = THREE.ClampToEdgeWrapping;

  // 5. Plaster Wall Texture
  const [wallC, wallCtx] = makeCanvas(256, 256);
  wallCtx.fillStyle = '#dfd8ca';
  wallCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const shade = 208 + Math.floor(Math.random() * 24);
    wallCtx.fillStyle = `rgba(${shade},${shade - 6},${shade - 16},0.35)`;
    wallCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const plasterWall = finalizeTexture(wallC, maxAnisotropy, 2, 2);

  // 6. Corrugated Awning Stripes (Teal / Cream)
  const [awnC, awnCtx] = makeCanvas(256, 256);
  for (let i = 0; i < 8; i++) {
    awnCtx.fillStyle = i % 2 === 0 ? '#0d9488' : '#e2e8f0';
    awnCtx.fillRect(i * 32, 0, 32, 256);
    awnCtx.fillStyle = 'rgba(0,0,0,0.08)';
    awnCtx.fillRect(i * 32 + 28, 0, 4, 256);
  }
  const awningStripe = finalizeTexture(awnC, maxAnisotropy, 2, 1);

  // 7. Soft Radial Contact Shadow Disc
  const [csC, csCtx] = makeCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  csGrad.addColorStop(0, 'rgba(5, 8, 20, 0.55)');
  csGrad.addColorStop(0.55, 'rgba(5, 8, 20, 0.25)');
  csGrad.addColorStop(1, 'rgba(5, 8, 20, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csC);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  // 8. Wood Counter Grain
  const [woodC, woodCtx] = makeCanvas(256, 256);
  woodCtx.fillStyle = '#7c5032';
  woodCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    woodCtx.fillStyle = y % 12 === 0 ? 'rgba(52,30,15,0.25)' : 'rgba(155,105,65,0.18)';
    woodCtx.fillRect(0, y, 256, 3);
  }
  const woodCounter = finalizeTexture(woodC, maxAnisotropy, 2, 1);

  // 9. Warm Outer Ground / Neighbourhood Earth & Grass
  const [grC, grCtx] = makeCanvas(256, 256);
  grCtx.fillStyle = '#2e4a38';
  grCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const g = 60 + Math.floor(Math.random() * 35);
    grCtx.fillStyle = `rgb(${g - 18},${g + 12},${g - 8})`;
    grCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const grassGround = finalizeTexture(grC, maxAnisotropy, 18, 18);

  return {
    asphalt,
    sidewalk,
    shopTile,
    shopSign,
    plasterWall,
    awningStripe,
    contactShadow,
    woodCounter,
    grassGround,
    dispose: () => {
      asphalt.dispose();
      sidewalk.dispose();
      shopTile.dispose();
      shopSign.dispose();
      plasterWall.dispose();
      awningStripe.dispose();
      contactShadow.dispose();
      woodCounter.dispose();
      grassGround.dispose();
    },
  };
}
