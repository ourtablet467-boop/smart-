import type { WorldInteractable, WorldObstacle } from '../types/domain';

export const WORLD_BOUNDS = {
  minX: -14.5,
  maxX: 14.5,
  minZ: -12.5,
  maxZ: 12.5,
};

export const PLAYER_RADIUS = 0.42;

// Spawn on the open street facing directly toward the Rahim Store entrance (at x = -3.8, z = -3.0)
export const PLAYER_SPAWN = {
  x: -2.0,
  z: 4.5,
  yaw: Math.PI * 0.92, // Facing northwest toward shop entrance
};

export const SHOP_FLOOR_RECT = {
  minX: -8.6,
  maxX: -0.2,
  minZ: -9.8,
  maxZ: -3.2,
};

/**
 * Axis-aligned bounding boxes for solid world obstacles.
 * Doorway opening of Rahim Store is intentionally left wide open (x: -5.4 to -2.2 at z: -3.2, 3.2m wide!).
 */
export const WORLD_OBSTACLES: WorldObstacle[] = [
  // Rahim Store back wall
  { id: 'shop_wall_back', minX: -8.8, maxX: 0.0, minZ: -10.1, maxZ: -9.6 },
  // Rahim Store left wall
  { id: 'shop_wall_left', minX: -8.9, maxX: -8.4, minZ: -10.1, maxZ: -3.0 },
  // Rahim Store right wall
  { id: 'shop_wall_right', minX: -0.4, maxX: 0.1, minZ: -10.1, maxZ: -3.0 },
  // Rahim Store front wall left of doorway (doorway is -5.4 to -2.2)
  { id: 'shop_wall_front_left', minX: -8.9, maxX: -5.4, minZ: -3.45, maxZ: -2.95 },
  // Rahim Store front wall right of doorway
  { id: 'shop_wall_front_right', minX: -2.2, maxX: 0.1, minZ: -3.45, maxZ: -2.95 },
  // Shop product shelf against left interior wall
  { id: 'shop_shelf', minX: -8.35, maxX: -7.15, minZ: -8.5, maxZ: -4.2 },
  // Shopkeeper counter inside back-right of shop
  { id: 'shop_counter', minX: -4.3, maxX: -0.7, minZ: -8.0, maxZ: -6.7 },
  // Residential apartment building (right side of street)
  { id: 'residential_building', minX: 4.5, maxX: 12.2, minZ: -10.2, maxZ: -1.8 },
  // Public seating bench on south sidewalk
  { id: 'public_bench', minX: 5.1, maxX: 8.1, minZ: 4.8, maxZ: 5.7 },
  // Shade tree trunk near public area
  { id: 'tree_trunk_public', minX: 9.2, maxX: 10.2, minZ: 3.0, maxZ: 4.0 },
  // Shade tree trunk left of shop
  { id: 'tree_trunk_left', minX: -11.4, maxX: -10.4, minZ: -1.2, maxZ: -0.2 },
];

export const WORLD_INTERACTABLES: WorldInteractable[] = [
  {
    id: 'shop_entrance',
    label: { bn: 'রহিম স্টোরের প্রবেশদ্বার', en: 'Rahim Store Entrance' },
    actionHint: { bn: 'দোকানে প্রবেশ করুন', en: 'Enter Grocery Shop' },
    x: -3.8,
    z: -2.2,
    radius: 2.3,
    zone: 'outdoor',
  },
  {
    id: 'product_shelf',
    label: { bn: 'পণ্যের তাক (সাবান ও নিত্যপণ্য)', en: 'Product Shelf (Soap & Essentials)' },
    actionHint: { bn: 'তাক পর্যবেক্ষণ করুন', en: 'Inspect Shelf' },
    x: -6.5,
    z: -6.4,
    radius: 2.0,
    zone: 'shop_interior',
  },
  {
    id: 'soap_product',
    label: { bn: 'সাবানের প্যাকেট (স্যান্ডাল / নিম)', en: 'Soap Packages (Sandal / Neem)' },
    actionHint: { bn: 'দাম ও মেয়াদ দেখুন', en: 'Inspect & Select Soap' },
    x: -6.4,
    z: -5.1,
    radius: 1.85,
    zone: 'shop_interior',
  },
  {
    id: 'shop_counter',
    label: { bn: 'দোকানের কাউন্টার', en: 'Shop Counter' },
    actionHint: { bn: 'রহিম চাচার সাথে কথা বলুন', en: 'Talk at Counter' },
    x: -2.5,
    z: -5.9,
    radius: 2.2,
    zone: 'shop_interior',
  },
  {
    id: 'shopkeeper_npc',
    label: { bn: 'রহিম চাচা (দোকানদার)', en: 'Rahim Chacha (Shopkeeper)' },
    actionHint: { bn: 'কথোপকথন শুরু করুন', en: 'Start Conversation' },
    x: -2.5,
    z: -7.1,
    radius: 2.6,
    zone: 'shop_interior',
  },
  {
    id: 'public_bench',
    label: { bn: 'মহল্লার বিশ্রাম বেঞ্চ', en: 'Public Seating Bench' },
    actionHint: { bn: 'পরিবেশ পর্যবেক্ষণ করুন', en: 'Observe Neighbourhood' },
    x: 6.6,
    z: 4.3,
    radius: 2.2,
    zone: 'outdoor',
  },
];

export function isInsideShop(x: number, z: number): boolean {
  return (
    x >= SHOP_FLOOR_RECT.minX &&
    x <= SHOP_FLOOR_RECT.maxX &&
    z >= SHOP_FLOOR_RECT.minZ &&
    z <= SHOP_FLOOR_RECT.maxZ
  );
}

/**
 * Resolves a player circle against world boundaries and all obstacle AABBs.
 * Pure function so it can be unit-tested cleanly without Three.js.
 */
export function resolvePlayerPosition(
  targetX: number,
  targetZ: number,
  radius: number = PLAYER_RADIUS,
  obstacles: WorldObstacle[] = WORLD_OBSTACLES,
): { x: number; z: number } {
  let x = Math.max(WORLD_BOUNDS.minX + radius, Math.min(WORLD_BOUNDS.maxX - radius, targetX));
  let z = Math.max(WORLD_BOUNDS.minZ + radius, Math.min(WORLD_BOUNDS.maxZ - radius, targetZ));

  // Two passes stabilize corner contacts
  for (let pass = 0; pass < 2; pass++) {
    for (const box of obstacles) {
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          x += (dx / dist) * overlap;
          z += (dz / dist) * overlap;
        } else {
          // Inside the box: push out along nearest edge
          const left = Math.abs(x - box.minX);
          const right = Math.abs(box.maxX - x);
          const back = Math.abs(z - box.minZ);
          const front = Math.abs(box.maxZ - z);
          const m = Math.min(left, right, back, front);
          if (m === left) x = box.minX - radius;
          else if (m === right) x = box.maxX + radius;
          else if (m === back) z = box.minZ - radius;
          else z = box.maxZ + radius;
        }
      }
    }
  }

  return { x, z };
}

export function findNearestInteractable(
  x: number,
  z: number,
  interactables: WorldInteractable[] = WORLD_INTERACTABLES,
): WorldInteractable | null {
  let best: WorldInteractable | null = null;
  let bestDist = Infinity;

  for (const item of interactables) {
    const dx = x - item.x;
    const dz = z - item.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist <= item.radius && dist < bestDist) {
      bestDist = dist;
      best = item;
    }
  }

  return best;
}
