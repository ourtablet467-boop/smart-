import { Droplets, RotateCcw, RotateCw, RefreshCw, ShieldAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TAP_COMPONENTS, TAP_MODEL_ORDER, TAP_MODELS } from '../data/u5s01LearningContent';
import type { Language, TapComponentId, TapTypeId } from '../types/domain';
import { canCreateWebglContext, detectSoftwareGl, disposeSceneResources } from './sceneUtils';
import { buildTapLabWorld, type TapLabWorld } from './tapModels';

interface TapLabSceneProps {
  lang: Language;
  selectedTapId: TapTypeId;
  selectedComponentId: TapComponentId | null;
  waterFlow: Record<TapTypeId, boolean>;
  mixerSide: 'cold' | 'neutral';
  mode: 'explore' | 'simulate';
  onSelectTap: (tapId: TapTypeId) => void;
  onSelectComponent: (tapId: TapTypeId, componentId: TapComponentId) => void;
  onToggleWater: (tapId: TapTypeId) => void;
  onToggleMixerSide: (side: 'cold' | 'neutral') => void;
}

export default function TapLabScene({
  lang,
  selectedTapId,
  selectedComponentId,
  waterFlow,
  mixerSide,
  mode,
  onSelectTap,
  onSelectComponent,
  onToggleWater,
  onToggleMixerSide,
}: TapLabSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglAvailable, setWebglAvailable] = useState(true);

  const selectedTapRef = useRef(selectedTapId);
  const waterFlowRef = useRef(waterFlow);
  const mixerSideRef = useRef(mixerSide);
  const onSelectTapRef = useRef(onSelectTap);
  const onSelectComponentRef = useRef(onSelectComponent);

  selectedTapRef.current = selectedTapId;
  waterFlowRef.current = waterFlow;
  mixerSideRef.current = mixerSide;
  onSelectTapRef.current = onSelectTap;
  onSelectComponentRef.current = onSelectComponent;

  const orbitRef = useRef({
    yaw: 0.22,
    pitch: 0.34,
    distance: 5.5,
    targetX: 0,
    targetY: 0.35,
    targetZ: -0.1,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
  });

  const worldRef = useRef<TapLabWorld | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  // Sync visual highlights and flow animation on prop change
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    for (const id of TAP_MODEL_ORDER) {
      const rig = world.taps[id];
      rig.selectionRing.visible = id === selectedTapId;
      rig.waterStream.visible = Boolean(waterFlow[id]);
      rig.rippleRing.visible = Boolean(waterFlow[id]);
    }
    requestRenderRef.current?.();
  }, [selectedTapId, waterFlow, mixerSide]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!canCreateWebglContext()) {
      setWebglAvailable(false);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'default',
        preserveDrawingBuffer: isSoftwareGl,
      });
    } catch {
      setWebglAvailable(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', '3D Washbasin Tap Exploration Lab');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#334155');
    scene.fog = new THREE.Fog('#334155', 11, 26);

    // Subtle procedural studio reflection environment so metallic taps look crisp
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.65;

    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 50);
    // Automatically pull camera back on portrait mobile screens so all 3 taps stay framed
    orbitRef.current.distance = aspect < 1.15 ? 8.8 : 5.6;

    // Calibrated 3-point lighting with crisp highlight separation
    const hemi = new THREE.HemisphereLight('#E2E8F0', '#334155', 0.62);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF7ED', 1.38);
    keyLight.position.set(4.5, 6.2, 5.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#93C5FD', 0.55);
    fillLight.position.set(-5.0, 3.0, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#F8FAFC', 0.52);
    rimLight.position.set(0, 4.2, -3.2);
    scene.add(rimLight);

    const world = buildTapLabWorld();
    worldRef.current = world;
    scene.add(world.root);

    // Initialize visibility state before very first render frame
    for (const id of TAP_MODEL_ORDER) {
      const rig = world.taps[id];
      rig.selectionRing.visible = id === selectedTapRef.current;
      rig.waterStream.visible = Boolean(waterFlowRef.current[id]);
      rig.rippleRing.visible = Boolean(waterFlowRef.current[id]);
    }

    const updateCamera = () => {
      const o = orbitRef.current;
      const cosPitch = Math.cos(o.pitch);
      camera.position.set(
        o.targetX + o.distance * cosPitch * Math.sin(o.yaw),
        o.targetY + o.distance * Math.sin(o.pitch),
        o.targetZ + o.distance * cosPitch * Math.cos(o.yaw),
      );
      camera.lookAt(o.targetX, o.targetY, o.targetZ);
    };
    updateCamera();

    let animFrame = 0;
    let disposed = false;
    const startMs = performance.now();

    const applyRigAnimations = (elapsed: number) => {
      const flows = waterFlowRef.current;
      const mSide = mixerSideRef.current;

      // Twist handle smooth rotation
      const twistRig = world.taps.twist_tap;
      if (twistRig.handleGroup) {
        const targetRot = flows.twist_tap ? Math.PI * 0.68 : 0;
        twistRig.handleGroup.rotation.y += (targetRot - twistRig.handleGroup.rotation.y) * 0.22;
      }

      // Lever mixer lift (flow) & safe cold/neutral yaw
      const mixerRig = world.taps.lever_mixer;
      if (mixerRig.leverGroup) {
        const targetLift = flows.lever_mixer ? -0.34 : 0;
        const targetYaw = mSide === 'cold' ? -0.45 : 0;
        mixerRig.leverGroup.rotation.x += (targetLift - mixerRig.leverGroup.rotation.x) * 0.22;
        mixerRig.leverGroup.rotation.y += (targetYaw - mixerRig.leverGroup.rotation.y) * 0.22;
      }

      // Sensor LED pulse when active
      const sensorRig = world.taps.sensor_tap;
      if (sensorRig.sensorLed) {
        const mat = sensorRig.sensorLed.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = flows.sensor_tap ? 1.8 + Math.sin(elapsed * 8) * 0.4 : 0.45;
      }

      // Lightweight water ripple + subtle stream shimmer
      for (const id of TAP_MODEL_ORDER) {
        const rig = world.taps[id];
        const active = Boolean(flows[id]);
        rig.waterStream.visible = active;
        rig.rippleRing.visible = active;
        if (active) {
          const pulse = 0.92 + Math.sin(elapsed * 14 + id.length) * 0.08;
          rig.waterStream.scale.set(pulse, 1, pulse);
          const ripplePhase = (elapsed * 1.8 + id.length * 0.3) % 1;
          const rScale = 0.55 + ripplePhase * 1.4;
          rig.rippleRing.scale.set(rScale, 1, rScale);
          (rig.rippleRing.material as THREE.MeshBasicMaterial).opacity = (1 - ripplePhase) * 0.72;
        }
      }
    };

    const renderOnce = () => {
      if (disposed) return;
      updateCamera();
      applyRigAnimations((performance.now() - startMs) / 1000);
      renderer.render(scene, camera);
    };
    requestRenderRef.current = renderOnce;

    // Immediate first draw so software WebGL displays crisp scene right away
    renderOnce();

    const animate = () => {
      if (disposed) return;
      animFrame = requestAnimationFrame(animate);
      const anyFlow = TAP_MODEL_ORDER.some((id) => waterFlowRef.current[id]);
      if (!isSoftwareGl || anyFlow || orbitRef.current.dragging) {
        renderOnce();
      }
    };
    animFrame = requestAnimationFrame(animate);

    // Raycasting pointer interactions
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.dragging = true;
      orbitRef.current.moved = false;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        orbitRef.current.moved = true;
      }
      orbitRef.current.yaw = THREE.MathUtils.clamp(orbitRef.current.yaw - dx * 0.008, -1.05, 1.05);
      orbitRef.current.pitch = THREE.MathUtils.clamp(orbitRef.current.pitch + dy * 0.006, 0.14, 0.92);
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      renderOnce();
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasDrag = orbitRef.current.moved;
      orbitRef.current.dragging = false;
      if (wasDrag) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(world.interactiveMeshes, true);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const tapId = hitObj.userData?.tapId as TapTypeId | undefined;
        const componentId = hitObj.userData?.componentId as TapComponentId | undefined;
        if (tapId && componentId) {
          onSelectTapRef.current(tapId);
          onSelectComponentRef.current(tapId, componentId);
          renderOnce();
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.floor(entry.contentRect.width), 280);
      const nextH = Math.max(Math.floor(entry.contentRect.height), 220);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      orbitRef.current.distance = nextW / nextH < 1.15 ? 8.8 : 5.6;
      renderer.setSize(nextW, nextH);
      renderOnce();
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(animFrame);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      const extSet = new Set<THREE.Texture>(world.ownedTextures);
      disposeSceneResources(scene, extSet);
      for (const tex of world.ownedTextures) tex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      worldRef.current = null;
      requestRenderRef.current = null;
    };
  }, []);

  const rotateCamera = (deltaYaw: number) => {
    orbitRef.current.yaw = THREE.MathUtils.clamp(orbitRef.current.yaw + deltaYaw, -1.05, 1.05);
    requestRenderRef.current?.();
  };

  const resetCamera = () => {
    const c = containerRef.current;
    const isNarrow = c ? c.clientWidth / Math.max(c.clientHeight, 1) < 1.15 : false;
    orbitRef.current.yaw = 0.22;
    orbitRef.current.pitch = 0.34;
    orbitRef.current.distance = isNarrow ? 8.8 : 5.6;
    requestRenderRef.current?.();
  };

  const selectedTap = TAP_MODELS[selectedTapId];
  const activeComponent = selectedComponentId ? TAP_COMPONENTS[selectedComponentId] : null;
  const isFlowing = Boolean(waterFlow[selectedTapId]);

  return (
    <div className="space-y-3">
      {/* Main Interactive Viewport */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-900">
        {webglAvailable ? (
          <div ref={containerRef} className="w-full h-[290px] sm:h-[360px] cursor-grab active:cursor-grabbing" />
        ) : (
          /* Clearly Labeled 2D Accessible Fallback when WebGL is unavailable */
          <div className="p-5 bg-slate-900/95 min-h-[260px] flex flex-col justify-between gap-4">
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {lang === 'bn'
                  ? 'এই ডিভাইসে 3D WebGL উপলব্ধ নেই — পরিষ্কার ২D ফ্যালব্যাক ল্যাব দেখানো হচ্ছে।'
                  : '3D WebGL is unavailable on this browser — displaying the interactive 2D fallback lab.'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TAP_MODEL_ORDER.map((tapId) => {
                const tap = TAP_MODELS[tapId];
                const selected = tapId === selectedTapId;
                return (
                  <button
                    key={tapId}
                    type="button"
                    onClick={() => onSelectTap(tapId)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-sky-400 bg-sky-500/15'
                        : 'border-slate-700 bg-slate-800/80 hover:border-slate-500'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{tap.shortLabel[lang]}</p>
                    <p className="text-[11px] text-slate-300 mt-1">{tap.whereSeen[lang]}</p>
                    <p className="text-[11px] text-sky-300 mt-2">
                      {waterFlow[tapId]
                        ? lang === 'bn'
                          ? 'পানি প্রবাহিত (সিমুলেশন)'
                          : 'Flowing (Simulated)'
                        : lang === 'bn'
                          ? 'বন্ধ'
                          : 'Closed'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Solid (no backdrop-blur over WebGL) camera & mode bar */}
        {webglAvailable && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-950 border-t border-slate-800 text-xs">
            <span className="text-slate-300">
              {lang === 'bn'
                ? 'ড্র্যাগ করে ঘোরান • যেকোনো কল বা অংশে ক্লিক করুন'
                : 'Drag to orbit • Click any tap or component'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => rotateCamera(-0.28)}
                aria-label="Rotate left"
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => rotateCamera(0.28)}
                aria-label="Rotate right"
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetCamera}
                aria-label="Reset camera"
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'রিসেট' : 'Reset'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tap Selector Pills & Water Flow Simulation Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {TAP_MODEL_ORDER.map((tapId) => {
          const tap = TAP_MODELS[tapId];
          const isSelected = tapId === selectedTapId;
          const active = Boolean(waterFlow[tapId]);
          return (
            <button
              key={tapId}
              type="button"
              onClick={() => onSelectTap(tapId)}
              className={`rounded-xl border p-3 text-left transition-all ${
                isSelected
                  ? 'border-sky-400 bg-sky-500/15'
                  : 'border-slate-700 bg-slate-800/70 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{tap.shortLabel[lang]}</span>
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                  style={{
                    backgroundColor: active ? '#0EA5E925' : '#334155',
                    color: active ? '#7DD3FC' : '#CBD5E1',
                  }}
                >
                  <Droplets className="w-3 h-3" />
                  {active ? (lang === 'bn' ? 'চলছে' : 'ON') : lang === 'bn' ? 'বন্ধ' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">{tap.controlStyle[lang]}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Tap Inspector + Component Buttons */}
      <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-sky-400">
              {mode === 'simulate'
                ? lang === 'bn'
                  ? 'নিরাপদ পানি প্রবাহ সিমুলেশন'
                  : 'Safe Flow Simulation'
                : lang === 'bn'
                  ? 'নির্বাচিত কলের বিবরণ'
                  : 'Selected Tap Inspector'}
            </p>
            <h4 className="text-sm sm:text-base font-bold text-white mt-0.5">{selectedTap.name[lang]}</h4>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">{selectedTap.summary[lang]}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedTapId === 'lever_mixer' && (
              <button
                type="button"
                onClick={() => onToggleMixerSide(mixerSide === 'cold' ? 'neutral' : 'cold')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  mixerSide === 'cold'
                    ? 'bg-blue-600/25 border-blue-400 text-blue-200'
                    : 'bg-slate-700/70 border-slate-600 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {mixerSide === 'cold'
                  ? lang === 'bn'
                    ? 'নীল (ঠান্ডা) পাশে আছে'
                    : 'Cold (Blue) Side Active'
                  : lang === 'bn'
                    ? 'ঠান্ডা (নীল) পাশে নিন'
                    : 'Set Cold (Blue) Side'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleWater(selectedTapId)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isFlowing
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              {selectedTapId === 'sensor_tap'
                ? isFlowing
                  ? lang === 'bn'
                    ? 'হাত সরান (পানি বন্ধ)'
                    : 'Move Hands Away (Stop)'
                  : lang === 'bn'
                    ? 'সেন্সরের সামনে হাত ধরুন'
                    : 'Wave Hand at Sensor'
                : isFlowing
                  ? lang === 'bn'
                    ? 'পানি বন্ধ করুন'
                    : 'Close Tap Flow'
                  : lang === 'bn'
                    ? 'পানি চালু করে দেখুন'
                    : 'Simulate Water Flow'}
            </button>
          </div>
        </div>

        {/* Clickable component chips for the active tap */}
        <div className="flex flex-wrap gap-1.5">
          {selectedTap.components.map((compId) => {
            const comp = TAP_COMPONENTS[compId];
            const isCompActive = selectedComponentId === compId;
            return (
              <button
                key={compId}
                type="button"
                onClick={() => onSelectComponent(selectedTapId, compId)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                  isCompActive
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {comp.name[lang]}
              </button>
            );
          })}
        </div>

        {activeComponent && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs space-y-1">
            <p className="font-bold text-emerald-300">{activeComponent.name[lang]}</p>
            <p className="text-slate-200">{activeComponent.description[lang]}</p>
            <p className="text-amber-200/90 text-[11px] pt-1">
              <strong className="font-semibold">
                {lang === 'bn' ? 'নিরাপত্তা পরামর্শ: ' : 'Safety note: '}
              </strong>
              {activeComponent.safetyTip[lang]}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
