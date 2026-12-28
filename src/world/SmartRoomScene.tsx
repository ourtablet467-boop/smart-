import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SMART_ROOM_NPCS, SMART_ROOM_NPC_ORDER } from '../data/smartRoomScenario';
import type { Language, SmartRoomNpcId } from '../types/domain';
import {
  canCreateWebglContext,
  detectSoftwareGl,
  disposeSceneResources,
} from './sceneUtils';

interface SmartRoomSceneProps {
  language: Language;
  activeNpcId: SmartRoomNpcId;
  visitedNpcIds: SmartRoomNpcId[];
  onSelectNpc: (npcId: SmartRoomNpcId) => void;
}

function makeWhiteboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e8eef7';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, 1008, 496);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 48px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('UNIVERSITY SEMINAR', 60, 96);

  ctx.fillStyle = '#5b21b6';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Improving a Student Learning Space', 60, 152);

  ctx.fillStyle = '#0f766e';
  ctx.font = 'bold 31px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A: Quiet Study Rooms', 60, 244);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('• Focus & exam readiness', 82, 288);
  ctx.fillText('• Low-cost partitions', 82, 326);

  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 31px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('B: Digital & Flexible Hours', 520, 244);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('• Shared devices & e-books', 542, 288);
  ctx.fillText('• Extended evening access', 542, 326);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 382);
  ctx.lineTo(964, 382);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Goal: Listen • Question • Synthesize • Respect Trade-offs', 60, 434);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildSeatedCharacter(shirtHex: number, skinHex: number): THREE.Group {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1513, roughness: 0.88 });

  // Seated legs
  const thighL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.44), pantsMat);
  thighL.position.set(-0.12, 0.48, 0.16);
  const thighR = thighL.clone();
  thighR.position.x = 0.12;
  const shinL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), pantsMat);
  shinL.position.set(-0.12, 0.24, 0.34);
  const shinR = shinL.clone();
  shinR.position.x = 0.12;
  g.add(thighL, thighR, shinL, shinR);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.28), shirtMat);
  torso.position.set(0, 0.82, 0);
  torso.castShadow = true;
  g.add(torso);

  // Arms angled slightly toward table
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.44, 0.14), shirtMat);
  armL.position.set(-0.32, 0.8, 0.1);
  armL.rotation.x = -0.55;
  const armR = armL.clone();
  armR.position.x = 0.32;
  g.add(armL, armR);

  // Head + Hair
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.31, 0.28), skinMat);
  head.position.set(0, 1.32, 0);
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.3), hairMat);
  hair.position.set(0, 1.46, -0.01);
  g.add(head, hair);

  return g;
}

function buildChair(): THREE.Group {
  const chair = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.58), padMat);
  seat.position.y = 0.42;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.08), padMat);
  back.position.set(0, 0.72, -0.25);
  chair.add(seat, back);
  for (const lx of [-0.24, 0.24]) {
    for (const lz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), metalMat);
      leg.position.set(lx, 0.21, lz);
      chair.add(leg);
    }
  }
  return chair;
}

export function SmartRoomScene({
  language,
  activeNpcId,
  visitedNpcIds,
  onSelectNpc,
}: SmartRoomSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglState, setWebglState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const activeNpcRef = useRef(activeNpcId);
  const onSelectNpcRef = useRef(onSelectNpc);
  activeNpcRef.current = activeNpcId;
  onSelectNpcRef.current = onSelectNpc;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!canCreateWebglContext()) {
      setWebglState('unavailable');
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'default',
        preserveDrawingBuffer: isSoftwareGl,
      });
    } catch {
      setWebglState('unavailable');
      return;
    }

    const width = Math.max(280, container.clientWidth || 640);
    const height = Math.max(220, container.clientHeight || 320);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'rq-smartroom-canvas');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglState('unavailable');
    };
    const onContextRestored = () => {
      setWebglState('ready');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.32;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.2, 48);
    camera.position.set(0, 3.85, 7.35);
    camera.lookAt(0, 1.05, -0.75);

    // Seminar room 3-point warm/cool lighting
    const hemi = new THREE.HemisphereLight(0xb8c8f8, 0x1e293b, 0.72);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffeed0, 1.15);
    key.position.set(4.5, 7.5, 5.5);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
    }
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8b5cf6, 0.55);
    rim.position.set(-5, 4.5, -4);
    scene.add(rim);

    // Room floor, back wall, wainscot trim, left/right walls
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(13, 14), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 1.5;
    floor.receiveShadow = true;
    scene.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x4b5c7a, roughness: 0.9 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x26324a, roughness: 0.86 });
    const accentWallMat = new THREE.MeshStandardMaterial({ color: 0x29354d, roughness: 0.85 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(13, 4.6, 0.2), wallMat);
    backWall.position.set(0, 2.3, -4.4);
    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(13, 1.15, 0.24), wainscotMat);
    wainscot.position.set(0, 0.575, -4.38);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 14), accentWallMat);
    leftWall.position.set(-6.0, 2.3, 1.5);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 14), accentWallMat);
    rightWall.position.set(6.0, 2.3, 1.5);
    scene.add(backWall, wainscot, leftWall, rightWall);

    // Door prop on right wall
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.4, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.65 }),
    );
    door.position.set(5.88, 1.2, -2.5);
    scene.add(door);

    // Window pane on left wall
    const windowFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.6, 2.8),
      new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      }),
    );
    windowFrame.position.set(-5.88, 2.2, -0.8);
    scene.add(windowFrame);

    // Whiteboard / presentation screen on back wall
    const boardTex = makeWhiteboardTexture();
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 2.45, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 }),
    );
    boardFrame.position.set(0, 2.25, -4.24);
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 2.2),
      new THREE.MeshStandardMaterial({
        map: boardTex,
        roughness: 0.72,
        metalness: 0.0,
        emissive: 0x000000,
        emissiveIntensity: 0,
      }),
    );
    boardFace.position.set(0, 2.25, -4.15);
    scene.add(boardFrame, boardFace);

    // Ceiling projector prop & mount (positioned clear of whiteboard sightline)
    const projMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.6 });
    const projRod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), projMat);
    projRod.position.set(0, 4.35, 0.3);
    const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.42), projMat);
    projBody.position.set(0, 4.0, 0.3);
    scene.add(projRod, projBody);

    // Central seminar table
    const tableWood = new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.58 });
    const tableLegMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 2.4), tableWood);
    tableTop.position.set(0, 0.78, -0.25);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    scene.add(tableTop);
    for (const tx of [-1.6, 1.6]) {
      for (const tz of [-1.15, 0.65]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.1), tableLegMat);
        leg.position.set(tx, 0.37, tz);
        scene.add(leg);
      }
    }

    // Papers & laptop prop on table
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.42), paperMat);
    p1.position.set(-1.1, 0.85, -0.25);
    const p2 = p1.clone();
    p2.position.set(1.05, 0.85, -0.15);
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.03, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 }),
    );
    laptopBase.position.set(0, 0.855, -0.95);
    scene.add(p1, p2, laptopBase);

    // 3 NPC characters + chairs + clickable hit targets
    const npcGroups = new Map<SmartRoomNpcId, THREE.Group>();
    const npcPickTargets: Array<{ npcId: SmartRoomNpcId; mesh: THREE.Object3D }> = [];
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const initialActiveNpc = SMART_ROOM_NPCS[activeNpcRef.current];
    const highlightRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 28), ringMat);
    highlightRing.rotation.x = -Math.PI / 2;
    highlightRing.position.set(
      initialActiveNpc.seatPosition.x,
      0.03,
      initialActiveNpc.seatPosition.z,
    );
    ringMat.color.set(initialActiveNpc.accentHex);
    scene.add(highlightRing);

    const skinTones: Record<SmartRoomNpcId, number> = {
      moderator: 0xb97e56,
      participant_a: 0xc9926b,
      participant_b: 0xb67a50,
    };

    for (const id of SMART_ROOM_NPC_ORDER) {
      const npc = SMART_ROOM_NPCS[id];
      const chair = buildChair();
      chair.position.set(npc.seatPosition.x, 0, npc.seatPosition.z);
      chair.rotation.y = npc.seatPosition.yaw;
      scene.add(chair);

      const char = buildSeatedCharacter(npc.shirtHex, skinTones[id]);
      char.position.set(npc.seatPosition.x, 0, npc.seatPosition.z);
      char.rotation.y = npc.seatPosition.yaw;
      char.userData.npcId = id;
      scene.add(char);
      npcGroups.set(id, char);
      npcPickTargets.push({ npcId: id, mesh: char });
    }

    // Player participant chair & avatar in foreground (seated south of table)
    const playerChair = buildChair();
    playerChair.position.set(0, 0, 1.9);
    playerChair.rotation.y = Math.PI;
    const playerAvatar = buildSeatedCharacter(0x6d28d9, 0xc68b62);
    playerAvatar.position.set(0, 0, 1.9);
    playerAvatar.rotation.y = Math.PI;
    scene.add(playerChair, playerAvatar);

    // Raycaster for clicking NPCs directly in 3D room
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = npcPickTargets.map((t) => t.mesh);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        let node: THREE.Object3D | null = hits[0].object;
        while (node && !node.userData.npcId) node = node.parent;
        if (node?.userData.npcId) {
          onSelectNpcRef.current(node.userData.npcId as SmartRoomNpcId);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const resizeObserver = new ResizeObserver((entries) => {
      const e = entries[0];
      if (!e) return;
      const w = Math.max(280, e.contentRect.width);
      const h = Math.max(220, e.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    setWebglState('ready');

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const lookTarget = new THREE.Vector3(0, 1.05, -0.75);
    const desiredLook = new THREE.Vector3(0, 1.05, -0.75);
    const desiredCam = new THREE.Vector3(0, 3.85, 7.35);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 60);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 8);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 48);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const activeId = activeNpcRef.current;
      const activeNpc = SMART_ROOM_NPCS[activeId];
      highlightRing.position.set(activeNpc.seatPosition.x, 0.03, activeNpc.seatPosition.z);
      ringMat.color.set(activeNpc.accentHex);

      // Gentle breathing animation on active speaker
      const tSec = now * 0.001;
      for (const [id, grp] of npcGroups.entries()) {
        grp.position.y = id === activeId ? Math.sin(tSec * 2.5) * 0.025 : 0;
      }

      // Focus camera subtly toward selected NPC while preserving full 3-NPC framing
      const isNarrow = camera.aspect < 1.15;
      const camZ = isNarrow ? 7.8 : 7.05;
      const camY = isNarrow ? 4.05 : 3.65;
      desiredLook.set(activeNpc.seatPosition.x * 0.24, 1.05, activeNpc.seatPosition.z * 0.22 - 0.55);
      desiredCam.set(activeNpc.seatPosition.x * 0.22, camY, camZ);

      camera.position.lerp(desiredCam, 1 - Math.exp(-4.2 * dt));
      lookTarget.lerp(desiredLook, 1 - Math.exp(-5.0 * dt));
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    renderer.render(scene, camera);
    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglState === 'unavailable') {
    return (
      <div className="flex h-full w-full flex-col justify-center rounded-xl border border-[#243058] bg-[#0B1124] p-4">
        <div className="text-xs font-medium text-amber-400">
          {language === 'bn' ? '২ডি অ্যাক্সেসযোগ্য সেমিনার ভিউ' : 'Accessible 2D Seminar Map'}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {SMART_ROOM_NPC_ORDER.map((id) => {
            const npc = SMART_ROOM_NPCS[id];
            const active = activeNpcId === id;
            const visited = visitedNpcIds.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectNpc(id)}
                className={`rounded-lg border p-3 text-left text-xs ${
                  active
                    ? 'border-violet-500 bg-[#1B234D] text-white'
                    : 'border-[#263156] bg-[#0F1629] text-slate-300'
                }`}
              >
                <div className="font-bold">{npc.name[language]}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {visited ? (language === 'bn' ? 'শোনা হয়েছে' : 'Observed') : language === 'bn' ? 'নির্বাচন করুন' : 'Select'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-[#243058] bg-[#0B1124]">
      <div ref={mountRef} className="h-full w-full" />
      <div className="pointer-events-none absolute left-3 top-3 rounded-md bg-[#0B1124]/90 px-2.5 py-1 text-[11px] font-medium text-slate-200">
        {language === 'bn'
          ? '৩ডি সেমিনার রুম · চরিত্র নির্বাচন করতে ক্লিক করুন'
          : '3D Seminar Room · Click any character to focus'}
      </div>
    </div>
  );
}
