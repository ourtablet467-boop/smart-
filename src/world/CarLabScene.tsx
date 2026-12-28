import {
  Camera,
  CheckCircle2,
  Eye,
  Info,
  Layers,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  REPRESENTATIVE_VEHICLE_INFO,
  VEHICLE_CATEGORY_LABELS,
  VEHICLE_COMPONENTS,
  getVehicleComponentById,
} from '../data/vehicleComponents';
import {
  type CarCameraAction,
  REQUIRED_CAR_EXTERIOR_COUNT,
  REQUIRED_CAR_INTERIOR_COUNT,
  applyCarCutawayVisibility,
  cleanupTrackedResources,
  computeCarCameraPreset,
  resolveCarViewportRenderMode,
  validateCarExplorationEvidence,
} from '../game/carLabEngine';
import type {
  CarExplorationEvidence,
  Language,
  VehicleComponentId,
  VehicleViewMode,
} from '../types/domain';
import { buildProceduralPassengerSedan, type CarRigBuildResult } from './carModels';
import { canCreateWebglContext, detectSoftwareGl, disposeSceneResources } from './sceneUtils';

interface CarLabSceneProps {
  lang: Language;
  viewMode: VehicleViewMode;
  selectedComponentId: VehicleComponentId | null;
  evidence?: CarExplorationEvidence;
  mode?: 'explore' | 'simulate';
  onChangeViewMode: (mode: VehicleViewMode) => void;
  onSelectComponent: (componentId: VehicleComponentId) => void;
  onCameraAction: (action: CarCameraAction) => void;
}

const VIEW_MODE_LABELS: Record<VehicleViewMode, { bn: string; en: string }> = {
  exterior: { bn: 'বাহ্যিক দৃশ্য (Exterior)', en: 'Exterior' },
  interior: { bn: 'ভেতরের কেবিন (Interior)', en: 'Interior' },
  cutaway: { bn: 'কাটঅ্যাওয়ে (Cutaway)', en: 'Cutaway' },
};

export default function CarLabScene({
  lang,
  viewMode,
  selectedComponentId,
  evidence,
  mode = 'explore',
  onChangeViewMode,
  onSelectComponent,
  onCameraAction,
}: CarLabSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const webglAvailable = useMemo(() => canCreateWebglContext(), []);
  const renderMode = resolveCarViewportRenderMode(webglAvailable);

  const [zoneFilter, setZoneFilter] = useState<'all' | 'exterior' | 'interior'>('all');
  const [quickQuizAnswer, setQuickQuizAnswer] = useState<Record<string, string>>({});

  // Refs synced to Three.js loop without tearing down renderer
  const callbacksRef = useRef({ onSelectComponent, onCameraAction });
  callbacksRef.current = { onSelectComponent, onCameraAction };

  const rigRef = useRef<CarRigBuildResult | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<{
    theta: number;
    phi: number;
    distance: number;
    targetTheta: number;
    targetPhi: number;
    targetDistance: number;
    lookTarget: THREE.Vector3;
    desiredLookTarget: THREE.Vector3;
    minDistance: number;
    maxDistance: number;
    minPhi: number;
    maxPhi: number;
    desiredFov: number;
  }>({
    theta: 0.78,
    phi: 1.18,
    distance: 4.75,
    targetTheta: 0.78,
    targetPhi: 1.18,
    targetDistance: 4.75,
    lookTarget: new THREE.Vector3(0, 0.66, 0),
    desiredLookTarget: new THREE.Vector3(0, 0.66, 0),
    minDistance: 2.8,
    maxDistance: 8.8,
    minPhi: 0.35,
    maxPhi: 1.5,
    desiredFov: 40,
  });

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    if (renderMode !== 'webgl') return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth || 640, 280);
    const height = Math.max(container.clientHeight || 360, 240);
    const aspect = width / height;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1224);
    scene.fog = new THREE.Fog(0x0b1224, 14, 28);

    // RoomEnvironment PMREM reflections (identical for GPU & software GL)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const initialPreset = computeCarCameraPreset(viewMode, aspect);
    const camera = new THREE.PerspectiveCamera(initialPreset.fov, aspect, 0.08, 60);
    cameraRef.current = camera;

    const ctrl = controlsRef.current;
    ctrl.theta = ctrl.targetTheta = initialPreset.theta;
    ctrl.phi = ctrl.targetPhi = initialPreset.phi;
    ctrl.distance = ctrl.targetDistance = initialPreset.distance;
    ctrl.lookTarget.set(...initialPreset.target);
    ctrl.desiredLookTarget.set(...initialPreset.target);
    ctrl.minDistance = initialPreset.minDistance;
    ctrl.maxDistance = initialPreset.maxDistance;
    ctrl.minPhi = initialPreset.minPhi;
    ctrl.maxPhi = initialPreset.maxPhi;
    ctrl.desiredFov = initialPreset.fov;

    // Warm/cool showroom three-point lighting + gentle cabin fill
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(5.2, 7.5, -5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.78);
    rimLight.position.set(-5.0, 4.0, 5.5);
    scene.add(rimLight);

    // Subtle interior illumination so cabin details stay crisp inside Interior & Cutaway modes
    const cabinFill = new THREE.PointLight(0xfef3c7, 0.85, 4.5, 1.5);
    cabinFill.position.set(0, 1.24, -0.05);
    scene.add(cabinFill);

    // Matte showroom turntable platform
    const bayFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.5, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0x131b33, roughness: 0.88, metalness: 0.08 }),
    );
    bayFloor.position.y = -0.04;
    bayFloor.receiveShadow = true;
    scene.add(bayFloor);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0x334169 });
    const bayRing = new THREE.Mesh(new THREE.RingGeometry(2.95, 3.01, 48), ringMat);
    bayRing.rotation.x = -Math.PI / 2;
    bayRing.position.y = 0.004;
    scene.add(bayRing);

    const rig = buildProceduralPassengerSedan();
    rigRef.current = rig;
    scene.add(rig.root);

    // Save baseline emissive states for highlight restoration
    for (const mesh of rig.interactables) {
      const mat = mesh.material;
      if (mat instanceof THREE.MeshStandardMaterial && mesh.userData.origEmissiveHex === undefined) {
        mesh.userData.origEmissiveHex = mat.emissive.getHex();
        mesh.userData.origEmissiveIntensity = mat.emissiveIntensity;
      }
    }

    applyCarCutawayVisibility(rig.visibilityGroups, viewMode);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const syncCameraTransform = () => {
      const sinPhi = Math.sin(ctrl.phi);
      camera.position.set(
        ctrl.lookTarget.x + ctrl.distance * sinPhi * Math.sin(ctrl.theta),
        ctrl.lookTarget.y + ctrl.distance * Math.cos(ctrl.phi),
        ctrl.lookTarget.z + ctrl.distance * sinPhi * Math.cos(ctrl.theta),
      );
      camera.lookAt(ctrl.lookTarget);
    };
    syncCameraTransform();

    // Pointer orbit + raycasting with drag guard
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let dragging = false;
    let movedSq = 0;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let rafId: number | null = null;
    let softwareTimerId: ReturnType<typeof setTimeout> | null = null;
    let lastTimeMs = performance.now();
    let needsRender = true;
    let disposed = false;

    const renderNow = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeMs) / 1000));
      lastTimeMs = now;

      const prevTheta = ctrl.theta;
      const prevPhi = ctrl.phi;
      const prevDist = ctrl.distance;

      ctrl.theta = THREE.MathUtils.damp(ctrl.theta, ctrl.targetTheta, 10, dt);
      ctrl.phi = THREE.MathUtils.damp(ctrl.phi, ctrl.targetPhi, 10, dt);
      ctrl.distance = THREE.MathUtils.damp(ctrl.distance, ctrl.targetDistance, 10, dt);
      ctrl.lookTarget.x = THREE.MathUtils.damp(ctrl.lookTarget.x, ctrl.desiredLookTarget.x, 10, dt);
      ctrl.lookTarget.y = THREE.MathUtils.damp(ctrl.lookTarget.y, ctrl.desiredLookTarget.y, 10, dt);
      ctrl.lookTarget.z = THREE.MathUtils.damp(ctrl.lookTarget.z, ctrl.desiredLookTarget.z, 10, dt);

      if (Math.abs(camera.fov - ctrl.desiredFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, ctrl.desiredFov, 10, dt);
        camera.updateProjectionMatrix();
      }

      syncCameraTransform();
      renderer.render(scene, camera);

      const settling =
        Math.abs(ctrl.theta - ctrl.targetTheta) > 0.002 ||
        Math.abs(ctrl.phi - ctrl.targetPhi) > 0.002 ||
        Math.abs(ctrl.distance - ctrl.targetDistance) > 0.003 ||
        ctrl.lookTarget.distanceToSquared(ctrl.desiredLookTarget) > 0.0001 ||
        Math.abs(camera.fov - ctrl.desiredFov) > 0.1 ||
        Math.abs(ctrl.theta - prevTheta) > 0.0001 ||
        Math.abs(ctrl.phi - prevPhi) > 0.0001 ||
        Math.abs(ctrl.distance - prevDist) > 0.0001;

      if (settling) {
        scheduleFrame();
      } else {
        needsRender = false;
      }
    };

    const scheduleFrame = () => {
      if (disposed || rafId !== null || softwareTimerId !== null) return;
      if (isSoftwareGl) {
        // Yield a frame in software WebGL so UI & browser responsiveness remain smooth
        rafId = requestAnimationFrame(() => {
          rafId = null;
          if (disposed) return;
          renderNow();
        });
      } else {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          renderNow();
        });
      }
    };

    const requestRender = () => {
      needsRender = true;
      lastTimeMs = performance.now();
      scheduleFrame();
    };
    requestRenderRef.current = requestRender;
    // Initial draw
    if (needsRender) scheduleFrame();

    const canvas = renderer.domElement;

    const handlePointerDown = (ev: PointerEvent) => {
      dragging = true;
      movedSq = 0;
      downX = ev.clientX;
      downY = ev.clientY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      // Cancel pending preset transition cleanly so user input never fights camera
      ctrl.targetTheta = ctrl.theta;
      ctrl.targetPhi = ctrl.phi;
      ctrl.targetDistance = ctrl.distance;
      ctrl.desiredLookTarget.copy(ctrl.lookTarget);
      canvas.setPointerCapture?.(ev.pointerId);
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (dragging) {
        const dx = ev.clientX - lastX;
        const dy = ev.clientY - lastY;
        lastX = ev.clientX;
        lastY = ev.clientY;
        movedSq = (ev.clientX - downX) ** 2 + (ev.clientY - downY) ** 2;

        ctrl.targetTheta -= dx * 0.009;
        ctrl.targetPhi = THREE.MathUtils.clamp(
          ctrl.targetPhi - dy * 0.007,
          ctrl.minPhi,
          ctrl.maxPhi,
        );
        requestRender();
      } else if (rect.width > 0 && rect.height > 0) {
        ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(
          rig.interactables.filter((m) => {
            let cur: THREE.Object3D | null = m;
            while (cur) {
              if (!cur.visible) return false;
              cur = cur.parent;
            }
            return true;
          }),
          false,
        );
        canvas.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      }
    };

    const handlePointerUp = (ev: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvas.releasePointerCapture?.(ev.pointerId);

      if (movedSq >= 36) {
        callbacksRef.current.onCameraAction('orbit_drag');
        return;
      }

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      const visibleInteractables = rig.interactables.filter((m) => {
        let cur: THREE.Object3D | null = m;
        while (cur) {
          if (!cur.visible) return false;
          cur = cur.parent;
        }
        return true;
      });

      const hits = raycaster.intersectObjects(visibleInteractables, false);
      if (hits.length > 0) {
        const compId = hits[0].object.userData.componentId as VehicleComponentId | undefined;
        if (compId) {
          callbacksRef.current.onSelectComponent(compId);
        }
      }
    };

    const handleWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const step = Math.sign(ev.deltaY) * 0.38;
      ctrl.targetDistance = THREE.MathUtils.clamp(
        ctrl.targetDistance + step,
        ctrl.minDistance,
        ctrl.maxDistance,
      );
      callbacksRef.current.onCameraAction(step < 0 ? 'zoom_in' : 'zoom_out');
      requestRender();
    };

    const handleResize = () => {
      const nextW = Math.max(container.clientWidth || 640, 280);
      const nextH = Math.max(container.clientHeight || 360, 240);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', handleResize);

    const listenerRemovers = [
      () => canvas.removeEventListener('pointerdown', handlePointerDown),
      () => canvas.removeEventListener('pointermove', handlePointerMove),
      () => canvas.removeEventListener('pointerup', handlePointerUp),
      () => canvas.removeEventListener('pointercancel', handlePointerUp),
      () => canvas.removeEventListener('wheel', handleWheel),
      () => window.removeEventListener('resize', handleResize),
    ];

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (softwareTimerId !== null) clearTimeout(softwareTimerId);
      rigRef.current = null;
      cameraRef.current = null;
      cleanupTrackedResources(
        [
          { dispose: () => rig.disposeHelpers() },
          { dispose: () => disposeSceneResources(scene, new Set(rig.textures)) },
          envRT,
          pmremGenerator,
          renderer,
        ],
        listenerRemovers,
      );
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renderMode]);

  // Sync viewMode -> cutaway visibility & smooth camera preset
  useEffect(() => {
    const rig = rigRef.current;
    const cam = cameraRef.current;
    if (!rig || !cam) return;

    applyCarCutawayVisibility(rig.visibilityGroups, viewMode);

    const aspect = cam.aspect || 1.5;
    const preset = computeCarCameraPreset(viewMode, aspect);
    const ctrl = controlsRef.current;
    ctrl.targetTheta = preset.theta;
    ctrl.targetPhi = preset.phi;
    ctrl.targetDistance = preset.distance;
    ctrl.desiredLookTarget.set(...preset.target);
    ctrl.minDistance = preset.minDistance;
    ctrl.maxDistance = preset.maxDistance;
    ctrl.minPhi = preset.minPhi;
    ctrl.maxPhi = preset.maxPhi;
    ctrl.desiredFov = preset.fov;

    requestRenderRef.current();
  }, [viewMode]);

  // Sync selectedComponentId -> emissive highlight across exact component meshes
  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;

    for (const mesh of rig.interactables) {
      const mat = mesh.material;
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      const isSelected = mesh.userData.componentId === selectedComponentId;
      const origHex =
        typeof mesh.userData.origEmissiveHex === 'number' ? mesh.userData.origEmissiveHex : 0x000000;
      const origInt =
        typeof mesh.userData.origEmissiveIntensity === 'number'
          ? mesh.userData.origEmissiveIntensity
          : 0;

      if (isSelected) {
        mat.emissive.setHex(0x38bdf8);
        mat.emissiveIntensity = Math.max(0.65, origInt + 0.55);
      } else {
        mat.emissive.setHex(origHex);
        mat.emissiveIntensity = origInt;
      }
    }
    requestRenderRef.current();
  }, [selectedComponentId]);

  const handleOrbitButton = (action: CarCameraAction) => {
    const ctrl = controlsRef.current;
    const aspect = cameraRef.current?.aspect || 1.5;
    if (action === 'rotate_left') {
      ctrl.targetTheta -= 0.45;
    } else if (action === 'rotate_right') {
      ctrl.targetTheta += 0.45;
    } else if (action === 'zoom_in') {
      ctrl.targetDistance = Math.max(ctrl.minDistance, ctrl.targetDistance - 0.55);
    } else if (action === 'zoom_out') {
      ctrl.targetDistance = Math.min(ctrl.maxDistance, ctrl.targetDistance + 0.55);
    } else if (action === 'reset_camera') {
      const preset = computeCarCameraPreset(viewMode, aspect);
      ctrl.targetTheta = preset.theta;
      ctrl.targetPhi = preset.phi;
      ctrl.targetDistance = preset.distance;
      ctrl.desiredLookTarget.set(...preset.target);
      ctrl.desiredFov = preset.fov;
    }
    onCameraAction(action);
    requestRenderRef.current();
  };

  const handleListSelectComponent = (compId: VehicleComponentId) => {
    const spec = getVehicleComponentById(compId);
    if (spec && spec.zone === 'interior' && viewMode === 'exterior') {
      onChangeViewMode(spec.preferredViewMode);
    }
    onSelectComponent(compId);
  };

  const selectedSpec = getVehicleComponentById(selectedComponentId);
  const filteredComponents = useMemo(
    () =>
      VEHICLE_COMPONENTS.filter((c) => (zoneFilter === 'all' ? true : c.zone === zoneFilter)),
    [zoneFilter],
  );
  const evidenceStatus = useMemo(() => validateCarExplorationEvidence(evidence), [evidence]);
  const inspectedSet = useMemo(
    () =>
      new Set<string>([
        ...(evidence?.inspectedExteriorIds ?? []),
        ...(evidence?.inspectedInteriorIds ?? []),
      ]),
    [evidence],
  );

  return (
    <div className="space-y-4" data-testid="car-lab-scene">
      {/* Top Bar: View Modes & RHD Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#243058] bg-[#0B1124] p-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="3D View Modes">
          {(['exterior', 'interior', 'cutaway'] as VehicleViewMode[]).map((vm) => {
            const active = viewMode === vm;
            const visited = evidence?.viewedModes.includes(vm);
            return (
              <button
                key={vm}
                type="button"
                data-view-mode={vm}
                onClick={() => onChangeViewMode(vm)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-sky-400 bg-sky-600 text-white'
                    : 'border-[#2C3966] bg-[#0F1629] text-slate-300 hover:border-sky-500 hover:text-white'
                }`}
              >
                {vm === 'cutaway' ? (
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{VIEW_MODE_LABELS[vm][lang]}</span>
                {visited && <CheckCircle2 className="h-3 w-3 text-emerald-300" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className="text-[11px] font-medium text-sky-300">
          {lang === 'bn'
            ? 'ডান-হাতি চালনা (RHD): চালক ডানে · যাত্রী বামে'
            : 'Bangladesh RHD Layout: Driver Right · Passenger Left'}
        </div>
      </div>

      {/* Exploration Checklist Banner in Simulate/Explore */}
      {mode === 'simulate' && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs ${
            evidenceStatus.valid
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
              : 'border-sky-500/40 bg-[#0F1B33] text-sky-100'
          }`}
          data-testid="car-exploration-checklist"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
            <span>
              {lang === 'bn'
                ? `দৃশ্য মোড (${evidenceStatus.viewedModeCount}/৩)`
                : `View modes (${evidenceStatus.viewedModeCount}/3)`}
            </span>
            <span>
              {lang === 'bn'
                ? `বাইরের অংশ (${evidenceStatus.exteriorCount}/${REQUIRED_CAR_EXTERIOR_COUNT})`
                : `Exterior parts (${evidenceStatus.exteriorCount}/${REQUIRED_CAR_EXTERIOR_COUNT})`}
            </span>
            <span>
              {lang === 'bn'
                ? `ভেতরের অংশ (${evidenceStatus.interiorCount}/${REQUIRED_CAR_INTERIOR_COUNT})`
                : `Interior parts (${evidenceStatus.interiorCount}/${REQUIRED_CAR_INTERIOR_COUNT})`}
            </span>
            <span>
              {lang === 'bn'
                ? `ক্যামেরা নিয়ন্ত্রণ (${evidenceStatus.hasCameraAction ? '✓' : '০/১'})`
                : `Camera action (${evidenceStatus.hasCameraAction ? '✓' : '0/1'})`}
            </span>
          </div>
        </div>
      )}

      {/* 3D Viewport OR Accessible 2D Fallback */}
      {renderMode === 'webgl' ? (
        <div className="overflow-hidden rounded-xl border border-[#243058] bg-[#0B1224]">
          <div className="relative h-[300px] w-full sm:h-[380px]">
            <div ref={mountRef} className="h-full w-full touch-none" />
            {/* Solid non-blur status pill on top-left */}
            <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-[#2B3B6B] bg-[#0B1124]/95 px-2.5 py-1 text-[11px] font-medium text-slate-200">
              {VIEW_MODE_LABELS[viewMode][lang]}
              {selectedSpec ? ` · ${selectedSpec.name[lang].split(' (')[0]}` : ''}
            </div>
          </div>

          {/* Camera Control Bar (solid fill, no backdrop-filter over canvas) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2747] bg-[#0B1124] px-3 py-2">
            <span className="text-[11px] text-slate-400">
              {lang === 'bn'
                ? 'ড্র্যাগ করে ঘোরান · ক্লিক করে গাড়ির অংশ নির্বাচন করুন'
                : 'Drag to orbit · Click any vehicle part to inspect'}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-label={lang === 'bn' ? 'বামে ঘোরান' : 'Rotate Left'}
                onClick={() => handleOrbitButton('rotate_left')}
                className="inline-flex items-center gap-1 rounded border border-[#2C3966] bg-[#111A36] px-2.5 py-1 text-[11px] text-slate-200 hover:border-sky-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'bn' ? 'বামে' : 'Left'}</span>
              </button>
              <button
                type="button"
                aria-label={lang === 'bn' ? 'ডানে ঘোরান' : 'Rotate Right'}
                onClick={() => handleOrbitButton('rotate_right')}
                className="inline-flex items-center gap-1 rounded border border-[#2C3966] bg-[#111A36] px-2.5 py-1 text-[11px] text-slate-200 hover:border-sky-400"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'bn' ? 'ডানে' : 'Right'}</span>
              </button>
              <button
                type="button"
                aria-label={lang === 'bn' ? 'জুম ইন' : 'Zoom In'}
                onClick={() => handleOrbitButton('zoom_in')}
                className="inline-flex items-center gap-1 rounded border border-[#2C3966] bg-[#111A36] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>+</span>
              </button>
              <button
                type="button"
                aria-label={lang === 'bn' ? 'জুম আউট' : 'Zoom Out'}
                onClick={() => handleOrbitButton('zoom_out')}
                className="inline-flex items-center gap-1 rounded border border-[#2C3966] bg-[#111A36] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>−</span>
              </button>
              <button
                type="button"
                onClick={() => handleOrbitButton('reset_camera')}
                className="inline-flex items-center gap-1 rounded border border-sky-500/40 bg-[#12203E] px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:border-sky-400"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'bn' ? 'রিসেট' : 'Reset'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="rounded-xl border border-amber-500/40 bg-[#0B1124] p-4 text-xs text-slate-200 space-y-3"
          data-testid="car-2d-fallback"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-amber-300">
              {lang === 'bn'
                ? '২ডি অ্যাক্সেসযোগ্য গাড়ি লেআউট (WebGL অনুপলব্ধ)'
                : 'Accessible 2D Car Anatomy Layout (WebGL unavailable)'}
            </span>
            <button
              type="button"
              onClick={() => onCameraAction('reset_camera')}
              className="rounded border border-[#2C3966] px-2.5 py-1 text-[11px] text-slate-200"
            >
              {lang === 'bn' ? 'ভিউ সক্রিয় করুন' : 'Reset View'}
            </button>
          </div>
          <p className="text-slate-400">{REPRESENTATIVE_VEHICLE_INFO.rhdSummary[lang]}</p>
        </div>
      )}

      {/* Synced Accessible Component Catalog + Selected Component Inspection Card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Component Directory */}
        <div className="rounded-xl border border-[#1E2747] bg-[#0B1124] p-3.5 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-white">
              {lang === 'bn'
                ? `গাড়ির অংশ তালিকা (${VEHICLE_COMPONENTS.length})`
                : `Vehicle Components (${VEHICLE_COMPONENTS.length})`}
            </h4>
            <div className="flex gap-1">
              {(['all', 'exterior', 'interior'] as const).map((zf) => (
                <button
                  key={zf}
                  type="button"
                  onClick={() => setZoneFilter(zf)}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                    zoneFilter === zf
                      ? 'bg-sky-600 text-white'
                      : 'bg-[#141D38] text-slate-300 hover:text-white'
                  }`}
                >
                  {zf === 'all'
                    ? lang === 'bn'
                      ? 'সব'
                      : 'All'
                    : zf === 'exterior'
                      ? lang === 'bn'
                        ? 'বাইরে'
                        : 'Exterior'
                      : lang === 'bn'
                        ? 'ভেতরে'
                        : 'Interior'}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
            {filteredComponents.map((comp) => {
              const active = comp.id === selectedComponentId;
              const inspected = inspectedSet.has(comp.id);
              return (
                <button
                  key={comp.id}
                  type="button"
                  data-component-id={comp.id}
                  onClick={() => handleListSelectComponent(comp.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-sky-400 bg-[#15284A] text-white'
                      : 'border-[#1E2747] bg-[#0F1629] text-slate-300 hover:border-sky-500/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{comp.name[lang]}</div>
                    <div className="text-[10px] text-slate-400">
                      {VEHICLE_CATEGORY_LABELS[comp.category][lang]} ·{' '}
                      {comp.zone === 'exterior'
                        ? lang === 'bn'
                          ? 'বাইরের'
                          : 'Exterior'
                        : lang === 'bn'
                          ? 'কেবিন'
                          : 'Interior'}
                    </div>
                  </div>
                  {inspected && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Component Info Panel + Quick Comprehension Check */}
        <div
          className="rounded-xl border border-[#243058] bg-[#0B1124] p-4 lg:col-span-7"
          data-testid="car-component-info-panel"
        >
          {selectedSpec ? (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-sky-300">
                  {selectedSpec.relatedSkillId} · {VEHICLE_CATEGORY_LABELS[selectedSpec.category][lang]}
                </span>
                <span className="text-[11px] text-slate-400">
                  {selectedSpec.positionReference[lang]}
                </span>
              </div>

              <h4 className="text-base font-bold text-white">{selectedSpec.name[lang]}</h4>
              <p className="leading-relaxed text-slate-300">{selectedSpec.description[lang]}</p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border border-[#1E2747] bg-[#0F1629] p-3">
                  <div className="font-semibold text-sky-300">
                    {lang === 'bn' ? 'কাজ ও উদ্দেশ্য' : 'Purpose'}
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">{selectedSpec.purpose[lang]}</p>
                </div>
                <div className="rounded-lg border border-emerald-500/30 bg-[#0F1629] p-3">
                  <div className="font-semibold text-emerald-300">
                    {lang === 'bn' ? 'নিরাপদ যাত্রী টিপস' : 'Safe Passenger Habit'}
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {selectedSpec.passengerTip[lang]}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                <Info className="mr-1 inline h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {selectedSpec.variationNote[lang]}
              </p>

              {/* Quick Component Recognition Question */}
              <div className="space-y-2 border-t border-[#1E2747] pt-3">
                <div className="font-semibold text-amber-200">
                  {lang === 'bn' ? 'দ্রুত যাচাই:' : 'Quick Check:'}{' '}
                  {selectedSpec.quickQuestion.prompt[lang]}
                </div>
                <div className="space-y-1.5">
                  {selectedSpec.quickQuestion.options.map((opt) => {
                    const picked = quickQuizAnswer[selectedSpec.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setQuickQuizAnswer((prev) => ({ ...prev, [selectedSpec.id]: opt.id }))
                        }
                        className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          picked
                            ? opt.isCorrect
                              ? 'border-emerald-500 bg-emerald-950/40 text-white'
                              : 'border-amber-500 bg-amber-950/40 text-white'
                            : 'border-[#243058] bg-[#0F1629] text-slate-200 hover:border-sky-400'
                        }`}
                      >
                        <div>{opt.label[lang]}</div>
                        {picked && (
                          <div className="mt-1 text-[11px] text-amber-200">
                            {opt.explanation[lang]}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center text-xs text-slate-400">
              <Eye className="mb-2 h-6 w-6 text-sky-400" aria-hidden="true" />
              <p>
                {lang === 'bn'
                  ? '৩ডি গাড়ির যেকোনো অংশে ক্লিক করুন অথবা বাম দিকের তালিকা থেকে নির্বাচন করুন।'
                  : 'Click any part on the 3D car or pick from the component list to inspect its location and passenger purpose.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Honest Disclaimer: Representative Model & Passenger-Only Education */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-[#0B1124] px-3.5 py-2.5 text-[11px] text-amber-200/90">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
        <p>{REPRESENTATIVE_VEHICLE_INFO.modelVariationDisclaimer[lang]}</p>
      </div>
    </div>
  );
}
