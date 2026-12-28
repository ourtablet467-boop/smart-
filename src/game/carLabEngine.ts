import { getVehicleComponentById } from '../data/vehicleComponents';
import type {
  CarExplorationEvidence,
  VehicleComponentId,
  VehicleViewMode,
} from '../types/domain';

export const VALID_CAR_VIEW_MODES: VehicleViewMode[] = ['exterior', 'interior', 'cutaway'];
export const REQUIRED_CAR_EXTERIOR_COUNT = 3;
export const REQUIRED_CAR_INTERIOR_COUNT = 3;
export const VALID_CAR_CAMERA_ACTIONS = [
  'rotate_left',
  'rotate_right',
  'zoom_in',
  'zoom_out',
  'orbit_drag',
  'reset_camera',
] as const;

export type CarCameraAction = (typeof VALID_CAR_CAMERA_ACTIONS)[number];

export interface CarExplorationValidationResult {
  valid: boolean;
  errors: string[];
  viewedModeCount: number;
  exteriorCount: number;
  interiorCount: number;
  hasCameraAction: boolean;
}

export interface CarCameraPreset {
  theta: number;
  phi: number;
  distance: number;
  target: [number, number, number];
  fov: number;
  minDistance: number;
  maxDistance: number;
  minPhi: number;
  maxPhi: number;
}

export interface CarSceneGroupVisibility {
  roofAndPillars: { visible: boolean };
  outerDoorSkins: { visible: boolean };
  sideWindowGlass: { visible: boolean };
  interiorCabin: { visible: boolean };
  exteriorShell: { visible: boolean };
  rearviewMirror: { visible: boolean };
}

export function isValidCarViewMode(mode: unknown): mode is VehicleViewMode {
  return mode === 'exterior' || mode === 'interior' || mode === 'cutaway';
}

export function createInitialCarExplorationEvidence(): CarExplorationEvidence {
  return {
    viewedModes: ['exterior'],
    inspectedExteriorIds: [],
    inspectedInteriorIds: [],
    cameraActions: [],
    completedAt: new Date().toISOString(),
  };
}

export function recordCarViewMode(
  evidence: CarExplorationEvidence | undefined,
  mode: VehicleViewMode,
): CarExplorationEvidence {
  const base = evidence ? { ...evidence } : createInitialCarExplorationEvidence();
  if (!isValidCarViewMode(mode)) return base;
  const viewedModes = base.viewedModes.includes(mode)
    ? base.viewedModes
    : [...base.viewedModes, mode];
  return {
    ...base,
    viewedModes,
    completedAt: new Date().toISOString(),
  };
}

export function recordCarComponentInspection(
  evidence: CarExplorationEvidence | undefined,
  componentId: string,
): CarExplorationEvidence {
  const base = evidence ? { ...evidence } : createInitialCarExplorationEvidence();
  const spec = getVehicleComponentById(componentId);
  if (!spec) return base;

  const nextExt =
    spec.zone === 'exterior' && !base.inspectedExteriorIds.includes(spec.id)
      ? [...base.inspectedExteriorIds, spec.id]
      : base.inspectedExteriorIds;

  const nextInt =
    spec.zone === 'interior' && !base.inspectedInteriorIds.includes(spec.id)
      ? [...base.inspectedInteriorIds, spec.id]
      : base.inspectedInteriorIds;

  return {
    ...base,
    inspectedExteriorIds: nextExt,
    inspectedInteriorIds: nextInt,
    completedAt: new Date().toISOString(),
  };
}

export function recordCarCameraAction(
  evidence: CarExplorationEvidence | undefined,
  action: string,
): CarExplorationEvidence {
  const base = evidence ? { ...evidence } : createInitialCarExplorationEvidence();
  if (!VALID_CAR_CAMERA_ACTIONS.includes(action as CarCameraAction)) return base;
  const cameraActions = base.cameraActions.includes(action)
    ? base.cameraActions
    : [...base.cameraActions, action];
  return {
    ...base,
    cameraActions,
    completedAt: new Date().toISOString(),
  };
}

export function validateCarExplorationEvidence(
  evidence: CarExplorationEvidence | undefined | null,
): CarExplorationValidationResult {
  const errors: string[] = [];
  if (!evidence || typeof evidence !== 'object') {
    return {
      valid: false,
      errors: [
        '3D Vehicle exploration evidence is missing. Visit Exterior, Interior, and Cutaway views and inspect components first.',
      ],
      viewedModeCount: 0,
      exteriorCount: 0,
      interiorCount: 0,
      hasCameraAction: false,
    };
  }

  const validModes = Array.from(
    new Set((evidence.viewedModes ?? []).filter((m) => isValidCarViewMode(m))),
  );
  const validExt = Array.from(
    new Set(
      (evidence.inspectedExteriorIds ?? []).filter(
        (id) => getVehicleComponentById(id)?.zone === 'exterior',
      ),
    ),
  );
  const validInt = Array.from(
    new Set(
      (evidence.inspectedInteriorIds ?? []).filter(
        (id) => getVehicleComponentById(id)?.zone === 'interior',
      ),
    ),
  );
  const validCam = Array.from(
    new Set(
      (evidence.cameraActions ?? []).filter((a) =>
        VALID_CAR_CAMERA_ACTIONS.includes(a as CarCameraAction),
      ),
    ),
  );

  for (const reqMode of VALID_CAR_VIEW_MODES) {
    if (!validModes.includes(reqMode)) {
      errors.push(`Missing required 3D view mode: ${reqMode}.`);
    }
  }
  if (validExt.length < REQUIRED_CAR_EXTERIOR_COUNT) {
    errors.push(
      `Inspect at least ${REQUIRED_CAR_EXTERIOR_COUNT} distinct exterior vehicle parts (${validExt.length}/${REQUIRED_CAR_EXTERIOR_COUNT}).`,
    );
  }
  if (validInt.length < REQUIRED_CAR_INTERIOR_COUNT) {
    errors.push(
      `Inspect at least ${REQUIRED_CAR_INTERIOR_COUNT} distinct interior cabin parts (${validInt.length}/${REQUIRED_CAR_INTERIOR_COUNT}).`,
    );
  }
  if (validCam.length < 1) {
    errors.push('Perform at least one camera control action (rotate, zoom, or reset view).');
  }

  return {
    valid: errors.length === 0,
    errors,
    viewedModeCount: validModes.length,
    exteriorCount: validExt.length,
    interiorCount: validInt.length,
    hasCameraAction: validCam.length >= 1,
  };
}

export function sanitizeCarExplorationEvidence(
  raw: unknown,
): CarExplorationEvidence | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const rec = raw as Record<string, unknown>;

  const viewedModes: VehicleViewMode[] = Array.isArray(rec.viewedModes)
    ? Array.from(new Set(rec.viewedModes.filter((m): m is VehicleViewMode => isValidCarViewMode(m))))
    : [];

  const inspectedExteriorIds: VehicleComponentId[] = Array.isArray(rec.inspectedExteriorIds)
    ? Array.from(
        new Set(
          rec.inspectedExteriorIds.filter(
            (id): id is VehicleComponentId =>
              typeof id === 'string' && getVehicleComponentById(id)?.zone === 'exterior',
          ),
        ),
      )
    : [];

  const inspectedInteriorIds: VehicleComponentId[] = Array.isArray(rec.inspectedInteriorIds)
    ? Array.from(
        new Set(
          rec.inspectedInteriorIds.filter(
            (id): id is VehicleComponentId =>
              typeof id === 'string' && getVehicleComponentById(id)?.zone === 'interior',
          ),
        ),
      )
    : [];

  const cameraActions: string[] = Array.isArray(rec.cameraActions)
    ? Array.from(
        new Set(
          rec.cameraActions.filter(
            (a): a is string =>
              typeof a === 'string' && VALID_CAR_CAMERA_ACTIONS.includes(a as CarCameraAction),
          ),
        ),
      )
    : [];

  const completedAt =
    typeof rec.completedAt === 'string' ? rec.completedAt : new Date().toISOString();

  return {
    viewedModes,
    inspectedExteriorIds,
    inspectedInteriorIds,
    cameraActions,
    completedAt,
  };
}

export function resolveCarViewportRenderMode(webglSupported: boolean): 'webgl' | 'fallback_2d' {
  return webglSupported ? 'webgl' : 'fallback_2d';
}

export function computeCarCameraPreset(viewMode: VehicleViewMode, aspect: number): CarCameraPreset {
  const safeAspect = Number.isFinite(aspect) && aspect > 0.25 ? aspect : 1.5;
  const isCompactPortrait = safeAspect < 1.1;

  if (viewMode === 'interior') {
    // Camera sits forward between the front seatbacks so headrests never block the RHD dashboard, steering wheel (+X), or glovebox (-X)
    return {
      theta: 0.14,
      phi: 1.38,
      distance: isCompactPortrait ? 0.92 : 0.78,
      target: [0.02, 0.80, -0.78],
      fov: isCompactPortrait ? 66 : 58,
      minDistance: 0.55,
      maxDistance: 1.9,
      minPhi: 0.95,
      maxPhi: 1.72,
    };
  }

  if (viewMode === 'cutaway') {
    // Elevated front-right 3/4 cutaway framing front/rear seats, seatbelts, RHD wheel, console, and dashboard clearly
    return {
      theta: 2.34,
      phi: 0.90,
      distance: isCompactPortrait ? 5.5 : 4.25,
      target: [0, 0.66, -0.08],
      fov: isCompactPortrait ? 48 : 42,
      minDistance: 2.4,
      maxDistance: 8.0,
      minPhi: 0.35,
      maxPhi: 1.48,
    };
  }

  // 'exterior' — front-right 3/4 hero angle displaying grille, headlights, bonnet, windshield, wing mirrors, doors, handles & wheels
  return {
    theta: 2.42,
    phi: 1.16,
    distance: isCompactPortrait ? 6.0 : 4.75,
    target: [0, 0.66, 0],
    fov: isCompactPortrait ? 48 : 40,
    minDistance: 2.8,
    maxDistance: 8.8,
    minPhi: 0.35,
    maxPhi: 1.5,
  };
}

export function applyCarCutawayVisibility(
  groups: CarSceneGroupVisibility,
  viewMode: VehicleViewMode,
): void {
  const isCutaway = viewMode === 'cutaway';
  const isInterior = viewMode === 'interior';

  groups.roofAndPillars.visible = !isCutaway;
  groups.outerDoorSkins.visible = !isCutaway;
  groups.sideWindowGlass.visible = !isCutaway;
  groups.interiorCabin.visible = true;
  groups.exteriorShell.visible = true;
  // Keep interior rearview mirror mounted neatly even in cutaway, and fully visible in interior
  groups.rearviewMirror.visible = isInterior || isCutaway || true;
}

export function cleanupTrackedResources(
  disposables: Array<{ dispose: () => void }>,
  listenerRemovers: Array<() => void>,
): { disposedCount: number; listenersRemoved: number } {
  let listenersRemoved = 0;
  for (const remove of listenerRemovers) {
    remove();
    listenersRemoved += 1;
  }
  let disposedCount = 0;
  for (const res of disposables) {
    res.dispose();
    disposedCount += 1;
  }
  return { disposedCount, listenersRemoved };
}
