import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  PLAYER_SPAWN,
  WORLD_INTERACTABLES,
  findNearestInteractable,
  isInsideShop,
  resolvePlayerPosition,
} from '../game/worldLayout';
import type { Language, WorldInteractable } from '../types/domain';
import {
  buildGroceryShop,
  buildPlayerAvatar,
  buildPublicBench,
  buildResidentialBuilding,
  buildShadeTree,
  buildShopkeeperNpc,
  buildStreetLamp,
} from './models';
import {
  canCreateWebglContext,
  detectSoftwareGl,
  disposeSceneResources,
} from './sceneUtils';
import { createWorldTextures } from './textures';

interface NeighbourhoodSceneProps {
  language: Language;
  onNearestInteractableChange: (item: WorldInteractable | null) => void;
  onEnteredShop: () => void;
  onInteract: (item: WorldInteractable) => void;
  resetSignal: number;
  pausedByOverlay: boolean;
  onWebglStatusChange?: (status: 'loading' | 'ready' | 'unavailable') => void;
}

const _camTarget = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export function NeighbourhoodScene({
  language,
  onNearestInteractableChange,
  onEnteredShop,
  onInteract,
  resetSignal,
  pausedByOverlay,
  onWebglStatusChange,
}: NeighbourhoodSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglState, setWebglState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [fallbackPos, setFallbackPos] = useState({ x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z });

  // Store mutable callbacks & flags in refs so React UI updates never tear down WebGL
  const callbacksRef = useRef({
    onNearestInteractableChange,
    onEnteredShop,
    onInteract,
    onWebglStatusChange,
    language,
    pausedByOverlay,
  });
  callbacksRef.current = {
    onNearestInteractableChange,
    onEnteredShop,
    onInteract,
    onWebglStatusChange,
    language,
    pausedByOverlay,
  };

  // Shared movement state for both desktop keyboard & mobile touch pad
  const inputRef = useRef({
    forward: false,
    back: false,
    left: false,
    right: false,
    rotLeft: false,
    rotRight: false,
    dragYawDelta: 0,
  });

  const playerStateRef = useRef({
    x: PLAYER_SPAWN.x,
    z: PLAYER_SPAWN.z,
    yaw: PLAYER_SPAWN.yaw,
    camYaw: 0, // 0 = camera behind shop street looking northwest
    walkPhase: 0,
    insideShopSent: false,
    lastInteractableId: null as string | null,
  });

  const triggerInteractRef = useRef<() => void>(() => {});
  const resetCameraRef = useRef<() => void>(() => {});

  useEffect(() => {
    playerStateRef.current.x = PLAYER_SPAWN.x;
    playerStateRef.current.z = PLAYER_SPAWN.z;
    playerStateRef.current.yaw = PLAYER_SPAWN.yaw;
    playerStateRef.current.camYaw = 0;
    playerStateRef.current.insideShopSent = false;
    setFallbackPos({ x: PLAYER_SPAWN.x, z: PLAYER_SPAWN.z });
  }, [resetSignal]);

  // Mount WebGL once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!canCreateWebglContext()) {
      setWebglState('unavailable');
      callbacksRef.current.onWebglStatusChange?.('unavailable');
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: isSoftwareGl,
      });
    } catch {
      setWebglState('unavailable');
      callbacksRef.current.onWebglStatusChange?.('unavailable');
      return;
    }

    const width = Math.max(320, container.clientWidth || window.innerWidth);
    const height = Math.max(320, container.clientHeight || window.innerHeight);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'rq-3d-canvas');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglState('unavailable');
      callbacksRef.current.onWebglStatusChange?.('unavailable');
    };
    const onContextRestored = () => {
      setWebglState('ready');
      callbacksRef.current.onWebglStatusChange?.('ready');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Scene setup: twilight-golden Bangladeshi afternoon sky blending cleanly into horizon fog
    const scene = new THREE.Scene();
    const skyColor = new THREE.Color('#19284a');
    scene.background = skyColor;
    scene.fog = new THREE.Fog('#19284a', 26, 68);

    // Studio RoomEnvironment reflection for PBR metals & glass
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.2, 120);
    camera.position.set(playerStateRef.current.x + 2, 7.2, playerStateRef.current.z + 9.2);

    // Warm/Cool 3-point lighting rig (1 shadow caster)
    const hemi = new THREE.HemisphereLight(0x8bb6f0, 0x322a2e, 0.68);
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight(0xffd79a, 1.48);
    sunKey.position.set(16, 22, 14);
    if (!isSoftwareGl) {
      sunKey.castShadow = true;
      sunKey.shadow.mapSize.set(1024, 1024);
      sunKey.shadow.camera.left = -20;
      sunKey.shadow.camera.right = 20;
      sunKey.shadow.camera.top = 20;
      sunKey.shadow.camera.bottom = -20;
      sunKey.shadow.camera.near = 2;
      sunKey.shadow.camera.far = 55;
      sunKey.shadow.bias = -0.0005;
      sunKey.shadow.normalBias = 0.02;
    }
    scene.add(sunKey);

    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 0.65);
    rimLight.position.set(-14, 10, -16);
    scene.add(rimLight);

    const textures = createWorldTextures(renderer.capabilities.getMaxAnisotropy());

    // Extended natural outdoor terrain (never boxed inside walls floating in void)
    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({
        map: textures.grassGround,
        color: 0xaab8aa,
        roughness: 0.96,
      }),
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.04;
    outerGround.receiveShadow = true;
    scene.add(outerGround);

    // Paved Asphalt Street (z = -0.5 to 4.1)
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 4.6),
      new THREE.MeshStandardMaterial({
        map: textures.asphalt,
        color: 0xcbd5e1,
        roughness: 0.9,
      }),
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.0, 1.8);
    road.receiveShadow = true;
    scene.add(road);

    // North sidewalk in front of shop & residential building
    const sidewalkN = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.14, 3.4),
      new THREE.MeshStandardMaterial({
        map: textures.sidewalk,
        color: 0xd1d5db,
        roughness: 0.88,
      }),
    );
    sidewalkN.position.set(0, 0.05, -2.0);
    sidewalkN.receiveShadow = true;
    scene.add(sidewalkN);

    // South sidewalk public area
    const sidewalkS = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.14, 4.6),
      new THREE.MeshStandardMaterial({
        map: textures.sidewalk,
        color: 0xd1d5db,
        roughness: 0.88,
      }),
    );
    sidewalkS.position.set(0, 0.05, 6.2);
    sidewalkS.receiveShadow = true;
    scene.add(sidewalkS);

    // Crisp concrete curbs separating street & sidewalks
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const curbN = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 0.18), curbMat);
    curbN.position.set(0, 0.07, -0.35);
    const curbS = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 0.18), curbMat);
    curbS.position.set(0, 0.07, 3.95);
    scene.add(curbN, curbS);

    // Distant horizon silhouette buildings faded into fog
    const silMat = new THREE.MeshStandardMaterial({ color: 0x16223e, roughness: 0.9 });
    const silhouettes = [
      [-18, 5, -22, 7, 10, 5],
      [-6, 7, -25, 9, 14, 6],
      [7, 6, -24, 8, 12, 5],
      [20, 4.5, -21, 7, 9, 5],
      [-23, 3.8, -8, 5, 7.6, 8],
    ];
    for (const [bx, by, bz, bw, bh, bd] of silhouettes) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), silMat);
      m.position.set(bx, by, bz);
      scene.add(m);
    }

    // Core Bangladeshi Neighbourhood landmarks
    const shop = buildGroceryShop(textures);
    scene.add(shop);

    const residential = buildResidentialBuilding(textures);
    scene.add(residential);

    const bench = buildPublicBench(textures);
    bench.position.set(6.6, 0.12, 5.25);
    scene.add(bench);

    const treePublic = buildShadeTree(1.05);
    treePublic.position.set(9.7, 0.08, 3.5);
    scene.add(treePublic);

    const treeShop = buildShadeTree(0.95);
    treeShop.position.set(-10.9, 0.08, -0.7);
    scene.add(treeShop);

    const lampLeft = buildStreetLamp();
    lampLeft.position.set(-9.6, 0.08, 4.2);
    const lampRight = buildStreetLamp();
    lampRight.position.set(2.4, 0.08, -0.6);
    lampRight.rotation.y = Math.PI;
    scene.add(lampLeft, lampRight);

    // Subtle low boundary wall behind neighbourhood street so bounds feel grounded
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const lowWallW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 25), fenceMat);
    lowWallW.position.set(-14.7, 0.45, 0);
    const lowWallE = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 25), fenceMat);
    lowWallE.position.set(14.7, 0.45, 0);
    scene.add(lowWallW, lowWallE);

    // Interactive Highlight Ring on floor marking the nearest active object
    const ringGeo = new THREE.RingGeometry(0.85, 1.05, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const highlightRing = new THREE.Mesh(ringGeo, ringMat);
    highlightRing.rotation.x = -Math.PI / 2;
    highlightRing.position.y = 0.14;
    highlightRing.visible = false;
    scene.add(highlightRing);

    // Player & Shopkeeper NPC
    const player = buildPlayerAvatar(textures);
    player.group.position.set(playerStateRef.current.x, 0, playerStateRef.current.z);
    player.group.rotation.y = playerStateRef.current.yaw;
    scene.add(player.group);

    const shopkeeper = buildShopkeeperNpc(textures);
    shopkeeper.group.position.set(-2.5, 0.08, -8.3);
    shopkeeper.group.rotation.y = 0; // Facing doorway (+Z)
    scene.add(shopkeeper.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    setWebglState('ready');
    callbacksRef.current.onWebglStatusChange?.('ready');

    // Edge-triggered interaction dispatcher
    const performInteract = () => {
      if (callbacksRef.current.pausedByOverlay) return;
      const item = findNearestInteractable(playerStateRef.current.x, playerStateRef.current.z);
      if (item) {
        callbacksRef.current.onInteract(item);
      }
    };
    triggerInteractRef.current = performInteract;
    resetCameraRef.current = () => {
      playerStateRef.current.camYaw = 0;
    };

    // Keyboard controls
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inputRef.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inputRef.current.back = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inputRef.current.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inputRef.current.right = true;
          break;
        case 'KeyQ':
          inputRef.current.rotLeft = true;
          break;
        case 'KeyR':
          inputRef.current.rotRight = true;
          break;
        case 'KeyE':
          if (!e.repeat) performInteract();
          break;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inputRef.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inputRef.current.back = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inputRef.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inputRef.current.right = false;
          break;
        case 'KeyQ':
          inputRef.current.rotLeft = false;
          break;
        case 'KeyR':
          inputRef.current.rotRight = false;
          break;
      }
    };

    const clearInputs = () => {
      inputRef.current.forward = false;
      inputRef.current.back = false;
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.rotLeft = false;
      inputRef.current.rotRight = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    // Drag-to-orbit camera on canvas
    let dragging = false;
    let lastPointerX = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastPointerX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      inputRef.current.dragYawDelta -= dx * 0.0065;
    };
    const onPointerUp = () => {
      dragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(300, entry.contentRect.width);
      const h = Math.max(300, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    // Animation loop with software WebGL pacing (afterDraw)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const mountEl: HTMLDivElement = container;
    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const st = playerStateRef.current;
      const inp = inputRef.current;

      if (!callbacksRef.current.pausedByOverlay) {
        if (inp.rotLeft) st.camYaw += 1.6 * dt;
        if (inp.rotRight) st.camYaw -= 1.6 * dt;
        if (inp.dragYawDelta !== 0) {
          st.camYaw += inp.dragYawDelta;
          inp.dragYawDelta = 0;
        }

        // Camera-relative movement
        const fwdInput = (inp.forward ? 1 : 0) - (inp.back ? 1 : 0);
        const sideInput = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);

        if (fwdInput !== 0 || sideInput !== 0) {
          const sinY = Math.sin(st.camYaw);
          const cosY = Math.cos(st.camYaw);
          let moveX = -sinY * fwdInput + cosY * sideInput;
          let moveZ = -cosY * fwdInput - sinY * sideInput;
          const len = Math.hypot(moveX, moveZ) || 1;
          moveX /= len;
          moveZ /= len;

          const speed = 5.4;
          const resolved = resolvePlayerPosition(st.x + moveX * speed * dt, st.z + moveZ * speed * dt);
          const movedDist = Math.hypot(resolved.x - st.x, resolved.z - st.z);
          st.x = resolved.x;
          st.z = resolved.z;

          const targetYaw = Math.atan2(moveX, moveZ);
          let diff = targetYaw - st.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          st.yaw += diff * (1 - Math.exp(-12 * dt));

          st.walkPhase += movedDist * 4.2;
          const swing = Math.sin(st.walkPhase) * 0.55;
          player.leftLeg.rotation.x = swing;
          player.rightLeg.rotation.x = -swing;
          player.leftArm.rotation.x = -swing * 0.7;
          player.rightArm.rotation.x = swing * 0.7;
          player.torso.position.y = 0.68 + Math.abs(Math.cos(st.walkPhase)) * 0.045;
        } else {
          player.leftLeg.rotation.x = THREE.MathUtils.damp(player.leftLeg.rotation.x, 0, 10, dt);
          player.rightLeg.rotation.x = THREE.MathUtils.damp(player.rightLeg.rotation.x, 0, 10, dt);
          player.leftArm.rotation.x = THREE.MathUtils.damp(player.leftArm.rotation.x, 0, 10, dt);
          player.rightArm.rotation.x = THREE.MathUtils.damp(player.rightArm.rotation.x, 0, 10, dt);
          player.torso.position.y = THREE.MathUtils.damp(player.torso.position.y, 0.68, 10, dt);
        }
      }

      // Sync player transform & data attributes for accessibility/testing
      player.group.position.set(st.x, 0, st.z);
      player.group.rotation.y = st.yaw;
      mountEl.dataset.playerX = st.x.toFixed(2);
      mountEl.dataset.playerZ = st.z.toFixed(2);

      // Gentle idle greeting animation on shopkeeper NPC
      const tSec = now * 0.001;
      shopkeeper.headGroup.rotation.y = Math.sin(tSec * 0.9) * 0.12;
      shopkeeper.rightArm.rotation.z = -0.18 + Math.sin(tSec * 1.8) * 0.12;

      // Detect entering shop interior
      if (!st.insideShopSent && isInsideShop(st.x, st.z)) {
        st.insideShopSent = true;
        callbacksRef.current.onEnteredShop();
      }

      // Detect nearest interactable & update highlight ring
      const nearest = findNearestInteractable(st.x, st.z);
      const nextId = nearest?.id ?? null;
      if (nextId !== st.lastInteractableId) {
        st.lastInteractableId = nextId;
        mountEl.dataset.interactable = nextId ?? '';
        callbacksRef.current.onNearestInteractableChange(nearest);
      }

      if (nearest) {
        highlightRing.visible = true;
        highlightRing.position.x = nearest.x;
        highlightRing.position.z = nearest.z;
        const pulseScale = 1 + Math.sin(tSec * 3.5) * 0.06;
        highlightRing.scale.set(pulseScale, pulseScale, 1);
      } else {
        highlightRing.visible = false;
      }

      // Smooth damped third-person camera follow (pulls closer inside shop)
      const inShop = isInsideShop(st.x, st.z);
      const camDist = inShop ? 5.6 : 9.4;
      const camHeight = inShop ? 3.9 : 5.6;
      _desiredCamPos.set(
        st.x + Math.sin(st.camYaw) * camDist,
        camHeight,
        st.z + Math.cos(st.camYaw) * camDist,
      );
      _camTarget.set(st.x, 1.35, st.z);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 6.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 6.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 6.5, dt);

      _lookTarget.lerp(_camTarget, 1 - Math.exp(-8 * dt));
      camera.lookAt(_lookTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initialize look target immediately so first frame frames the shop clearly
    _lookTarget.set(playerStateRef.current.x, 1.35, playerStateRef.current.z - 2.0);
    camera.position.set(
      playerStateRef.current.x + 1.5,
      5.6,
      playerStateRef.current.z + 9.2,
    );
    camera.lookAt(_lookTarget);
    renderer.render(scene, camera);

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      const sharedTexSet = new Set<THREE.Texture>([
        textures.asphalt,
        textures.sidewalk,
        textures.shopTile,
        textures.shopSign,
        textures.plasterWall,
        textures.awningStripe,
        textures.contactShadow,
        textures.woodCounter,
        textures.grassGround,
      ]);
      disposeSceneResources(scene, sharedTexSet);
      envTex.dispose();
      textures.dispose();
      renderer.dispose();
    };
  }, []);

  const setDir = (dir: 'forward' | 'back' | 'left' | 'right', active: boolean) => {
    inputRef.current[dir] = active;
  };

  // Accessible 2D fallback if WebGL is unavailable
  if (webglState === 'unavailable') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#070B18] p-6 text-slate-100">
        <div className="w-full max-w-2xl rounded-xl border border-[#263156] bg-[#0F1629] p-6">
          <div className="mb-2 text-xs font-medium text-amber-400">
            {language === 'bn' ? 'বিকল্প ২ডি অ্যাক্সেসযোগ্য মোড' : 'Accessible 2D Alternative'}
          </div>
          <h2 className="text-xl font-bold">
            {language === 'bn'
              ? 'আপনার ব্রাউজারে ৩ডি WebGL চালু নেই'
              : 'WebGL 3D rendering is unavailable in this browser'}
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            {language === 'bn'
              ? 'এটি পূর্ণ ৩ডি গেমের বিকল্প মানচিত্র। এখান থেকেও রহিম স্টোরের প্রতিটি স্থান ও মিশন সম্পন্ন করতে পারবেন।'
              : 'This is a clearly labelled accessible 2D map alternative — not the full 3D game. You can still interact with every location and complete the mission.'}
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {WORLD_INTERACTABLES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFallbackPos({ x: item.x, z: item.z });
                  if (item.zone === 'shop_interior') onEnteredShop();
                  onInteract(item);
                }}
                className="flex flex-col items-start rounded-lg border border-[#263156] bg-[#151D38] px-4 py-3 text-left transition-colors hover:border-violet-500"
              >
                <span className="text-sm font-semibold text-white">{item.label[language]}</span>
                <span className="mt-1 text-xs text-violet-300">{item.actionHint[language]}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 text-xs text-slate-400 tabular-nums">
            Map coordinates: ({fallbackPos.x.toFixed(1)}, {fallbackPos.z.toFixed(1)})
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070B18]">
      {/* Dedicated isolated WebGL mount node */}
      <div
        ref={mountRef}
        className="h-full w-full touch-none"
        data-player-x={PLAYER_SPAWN.x.toFixed(2)}
        data-player-z={PLAYER_SPAWN.z.toFixed(2)}
        data-interactable=""
      />

      {/* Loading overlay while WebGL initializes */}
      {webglState === 'loading' && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center bg-[#070B18]">
          <div className="text-center">
            <div className="mx-auto mb-3 h-8 w-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-slate-200">
              {language === 'bn' ? '৩ডি পাড়া তৈরি হচ্ছে…' : 'Building 3D neighbourhood…'}
            </p>
          </div>
        </div>
      )}

      {/* Touch & Quick Camera Controls (no backdrop-blur over WebGL!) */}
      {!pausedByOverlay && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-10 flex items-end justify-between px-4 sm:px-6">
          {/* Mobile / accessible directional pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-xl border border-[#263156] bg-[#0B1124]/90 p-2 md:hidden">
            <div />
            <button
              type="button"
              aria-label="Move Forward"
              onPointerDown={() => setDir('forward', true)}
              onPointerUp={() => setDir('forward', false)}
              onPointerLeave={() => setDir('forward', false)}
              onPointerCancel={() => setDir('forward', false)}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1C2647] text-base font-bold text-white active:bg-violet-600"
            >
              ↑
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Left"
              onPointerDown={() => setDir('left', true)}
              onPointerUp={() => setDir('left', false)}
              onPointerLeave={() => setDir('left', false)}
              onPointerCancel={() => setDir('left', false)}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1C2647] text-base font-bold text-white active:bg-violet-600"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Move Backward"
              onPointerDown={() => setDir('back', true)}
              onPointerUp={() => setDir('back', false)}
              onPointerLeave={() => setDir('back', false)}
              onPointerCancel={() => setDir('back', false)}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1C2647] text-base font-bold text-white active:bg-violet-600"
            >
              ↓
            </button>
            <button
              type="button"
              aria-label="Move Right"
              onPointerDown={() => setDir('right', true)}
              onPointerUp={() => setDir('right', false)}
              onPointerLeave={() => setDir('right', false)}
              onPointerCancel={() => setDir('right', false)}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1C2647] text-base font-bold text-white active:bg-violet-600"
            >
              →
            </button>
          </div>

          {/* Right side quick camera reset & rotate controls */}
          <div className="pointer-events-auto ml-auto flex items-center gap-2 rounded-lg border border-[#263156] bg-[#0B1124]/90 p-1.5">
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.rotLeft = true;
              }}
              onPointerUp={() => {
                inputRef.current.rotLeft = false;
              }}
              onPointerLeave={() => {
                inputRef.current.rotLeft = false;
              }}
              onPointerCancel={() => {
                inputRef.current.rotLeft = false;
              }}
              className="min-h-[38px] rounded-md px-2.5 text-xs font-medium text-slate-200 hover:bg-[#1C2647]"
            >
              {language === 'bn' ? '⟲ ঘোরান' : '⟲ Rotate'}
            </button>
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.rotRight = true;
              }}
              onPointerUp={() => {
                inputRef.current.rotRight = false;
              }}
              onPointerLeave={() => {
                inputRef.current.rotRight = false;
              }}
              onPointerCancel={() => {
                inputRef.current.rotRight = false;
              }}
              className="min-h-[38px] rounded-md px-2.5 text-xs font-medium text-slate-200 hover:bg-[#1C2647]"
            >
              {language === 'bn' ? 'ঘোরান ⟳' : 'Rotate ⟳'}
            </button>
            <button
              type="button"
              onClick={() => resetCameraRef.current()}
              className="min-h-[38px] rounded-md border border-[#263156] px-2.5 text-xs font-medium text-violet-300 hover:bg-[#1C2647]"
            >
              {language === 'bn' ? 'রিসেট' : 'Reset'}
            </button>
          </div>
        </div>
      )}

      {/* Hidden accessible trigger hook for programmatic interact button */}
      <button
        type="button"
        onClick={() => triggerInteractRef.current()}
        className="sr-only"
        tabIndex={-1}
        aria-label="Interact with nearby object"
      >
        Interact
      </button>
    </div>
  );
}
