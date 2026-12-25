import type { TurnInstruction } from '../GameState';

export interface RoadNode {
  id: string;
  x: number;
  z: number;
  neighbors: string[];
}

export interface ComputedRoute {
  waypoints: { x: number; z: number }[];
  totalDist: number;
  nextTurn: TurnInstruction;
  nextTurnDist: number;
}

// Build connected road-node graph matching NS_ROADS/EW_ROADS + outer DTO Vibes plot avenues
const BASE_COORDS = [-120, -70, 0, 70, 120];
const NODES: Record<string, RoadNode> = {};

function addNode(id: string, x: number, z: number) {
  NODES[id] = { id, x, z, neighbors: [] };
}

function connect(a: string, b: string) {
  if (!NODES[a] || !NODES[b]) return;
  if (!NODES[a].neighbors.includes(b)) NODES[a].neighbors.push(b);
  if (!NODES[b].neighbors.includes(a)) NODES[b].neighbors.push(a);
}

// Grid intersections
for (const x of BASE_COORDS) {
  for (const z of BASE_COORDS) {
    addNode(`g_${x}_${z}`, x, z);
  }
}
for (let i = 0; i < BASE_COORDS.length; i++) {
  for (let j = 0; j < BASE_COORDS.length; j++) {
    const x = BASE_COORDS[i];
    const z = BASE_COORDS[j];
    if (i + 1 < BASE_COORDS.length) connect(`g_${x}_${z}`, `g_${BASE_COORDS[i + 1]}_${z}`);
    if (j + 1 < BASE_COORDS.length) connect(`g_${x}_${z}`, `g_${x}_${BASE_COORDS[j + 1]}`);
  }
}

// Outer avenues & DTO Vibes plots
// Koel bridge west
addNode('bridge_west', -156, 0);
connect('g_-120_0', 'bridge_west');

// Personal House avenue (south-west extension at x=-70..0, z=162)
addNode('house_turn', -70, 162);
addNode('house_gate', -102, 162);
addNode('south_mid', 0, 162);
addNode('south_east_turn', 120, 162);
connect('g_-70_120', 'house_turn');
connect('house_turn', 'house_gate');
connect('house_turn', 'south_mid');
connect('g_0_120', 'south_mid');
connect('south_mid', 'south_east_turn');
connect('g_120_120', 'south_east_turn');

// East Avenue (DTO Vibes Motors showroom, Car Wash, Auto Service at x=166)
addNode('east_n120', 166, -120);
addNode('east_service', 166, -124);
addNode('east_n70', 166, -70);
addNode('east_carwash', 166, -42);
addNode('east_0', 166, 0);
addNode('east_70', 166, 70);
addNode('east_showroom', 166, 108);
addNode('east_120', 166, 120);

connect('g_120_-120', 'east_n120');
connect('east_n120', 'east_service');
connect('east_n120', 'east_n70');
connect('g_120_-70', 'east_n70');
connect('east_n70', 'east_carwash');
connect('east_carwash', 'east_0');
connect('g_120_0', 'east_0');
connect('east_0', 'east_70');
connect('g_120_70', 'east_70');
connect('east_70', 'east_showroom');
connect('east_showroom', 'east_120');
connect('g_120_120', 'east_120');
connect('east_120', 'south_east_turn');

// Connected Palamu ↔ Chatra NH Highway corridor
addNode('hw_palamu_exit', 235, 0);
addNode('hw_forest_mid', 325, 0);
addNode('hw_chatra_entry', 415, 0);
connect('east_0', 'hw_palamu_exit');
connect('hw_palamu_exit', 'hw_forest_mid');
connect('hw_forest_mid', 'hw_chatra_entry');

// Chatra Town Grid
addNode('ch_w_n', 440, -65);
addNode('ch_w_0', 440, 0);
addNode('ch_w_s', 440, 65);
addNode('ch_c_n', 500, -65);
addNode('ch_c_0', 500, 0);
addNode('ch_c_s', 500, 65);
addNode('ch_e_n', 560, -65);
addNode('ch_e_0', 560, 0);
addNode('ch_e_s', 560, 65);

connect('hw_chatra_entry', 'ch_w_0');
connect('ch_w_n', 'ch_w_0');
connect('ch_w_0', 'ch_w_s');
connect('ch_c_n', 'ch_c_0');
connect('ch_c_0', 'ch_c_s');
connect('ch_e_n', 'ch_e_0');
connect('ch_e_0', 'ch_e_s');
connect('ch_w_n', 'ch_c_n');
connect('ch_c_n', 'ch_e_n');
connect('ch_w_0', 'ch_c_0');
connect('ch_c_0', 'ch_e_0');
connect('ch_w_s', 'ch_c_s');
connect('ch_c_s', 'ch_e_s');

// A. Maa Bhadrakali Temple, Itkhori road
addNode('itkhori_road', 560, -120);
addNode('itkhori_gate', 560, -165);
connect('ch_e_n', 'itkhori_road');
connect('itkhori_road', 'itkhori_gate');

// B. Maa Kauleshwari Temple, Kolhua Hill mountain road
addNode('kolhua_base', 390, -82);
addNode('kolhua_mid', 390, -125);
addNode('kolhua_top', 390, -175);
connect('ch_w_n', 'kolhua_base');
connect('hw_chatra_entry', 'kolhua_base');
connect('kolhua_base', 'kolhua_mid');
connect('kolhua_mid', 'kolhua_top');

// C. Tamasin Waterfall forest road
addNode('tamasin_turn', 605, -60);
addNode('tamasin_view', 640, -60);
connect('ch_e_n', 'tamasin_turn');
connect('ch_e_0', 'tamasin_turn');
connect('tamasin_turn', 'tamasin_view');

// D. Maludah Waterfall road + trail
addNode('maludah_turn', 595, 92);
addNode('maludah_view', 630, 120);
connect('ch_e_s', 'maludah_turn');
connect('maludah_turn', 'maludah_view');

// Kunda Palace future expansion approach
addNode('kunda_turn', 340, 82);
addNode('kunda_pin', 340, 165);
connect('hw_forest_mid', 'kunda_turn');
connect('kunda_turn', 'kunda_pin');

export const ROAD_GRAPH_NODES: RoadNode[] = Object.values(NODES);

export function findNearestRoadNode(x: number, z: number): RoadNode {
  let best = ROAD_GRAPH_NODES[0];
  let bestD = Infinity;
  for (const n of ROAD_GRAPH_NODES) {
    const d = Math.hypot(x - n.x, z - n.z);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

export function findRoadPath(
  startX: number,
  startZ: number,
  destX: number,
  destZ: number
): { x: number; z: number }[] {
  const startNode = findNearestRoadNode(startX, startZ);
  const goalNode = findNearestRoadNode(destX, destZ);

  if (startNode.id === goalNode.id) {
    return [
      { x: startX, z: startZ },
      { x: destX, z: destZ },
    ];
  }

  // A* shortest path along road edges
  const open = new Set<string>([startNode.id]);
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();

  gScore.set(startNode.id, 0);
  fScore.set(startNode.id, Math.hypot(startNode.x - goalNode.x, startNode.z - goalNode.z));

  while (open.size > 0) {
    let curId = '';
    let curF = Infinity;
    for (const id of open) {
      const f = fScore.get(id) ?? Infinity;
      if (f < curF) {
        curF = f;
        curId = id;
      }
    }

    if (curId === goalNode.id) {
      const chain: { x: number; z: number }[] = [];
      let trace: string | undefined = curId;
      while (trace) {
        const nd = NODES[trace];
        chain.push({ x: nd.x, z: nd.z });
        trace = cameFrom.get(trace);
      }
      chain.reverse();
      // Attach exact start and destination points
      const pts: { x: number; z: number }[] = [{ x: startX, z: startZ }, ...chain, { x: destX, z: destZ }];
      return pts;
    }

    open.delete(curId);
    const cur = NODES[curId];
    for (const nbId of cur.neighbors) {
      const nb = NODES[nbId];
      const tentativeG = (gScore.get(curId) ?? Infinity) + Math.hypot(nb.x - cur.x, nb.z - cur.z);
      if (tentativeG < (gScore.get(nbId) ?? Infinity)) {
        cameFrom.set(nbId, curId);
        gScore.set(nbId, tentativeG);
        fScore.set(nbId, tentativeG + Math.hypot(nb.x - goalNode.x, nb.z - goalNode.z));
        open.add(nbId);
      }
    }
  }

  return [
    { x: startX, z: startZ },
    { x: destX, z: destZ },
  ];
}

export function computeRouteMetrics(
  waypoints: { x: number; z: number }[],
  playerX: number,
  playerZ: number,
  playerYaw: number
): ComputedRoute {
  if (waypoints.length < 2) {
    return {
      waypoints,
      totalDist: 0,
      nextTurn: 'ARRIVED',
      nextTurnDist: 0,
    };
  }

  // Trim passed waypoints close to player
  let startIdx = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const d = Math.hypot(playerX - waypoints[i + 1].x, playerZ - waypoints[i + 1].z);
    if (d < 11) startIdx = i + 1;
  }

  const active = [{ x: playerX, z: playerZ }, ...waypoints.slice(startIdx + 1)];
  let totalDist = 0;
  for (let i = 0; i < active.length - 1; i++) {
    totalDist += Math.hypot(active[i + 1].x - active[i].x, active[i + 1].z - active[i].z);
  }

  if (totalDist < 12) {
    return {
      waypoints: active,
      totalDist: Math.round(totalDist),
      nextTurn: 'ARRIVED',
      nextTurnDist: Math.round(totalDist),
    };
  }

  // Calculate next turn relative to current heading or incoming segment
  const firstNext = active[1];
  const nextTurnDist = Math.round(Math.hypot(firstNext.x - playerX, firstNext.z - playerZ));
  let nextTurn: TurnInstruction = 'STRAIGHT';

  if (active.length >= 3) {
    const dx1 = active[1].x - active[0].x;
    const dz1 = active[1].z - active[0].z;
    const dx2 = active[2].x - active[1].x;
    const dz2 = active[2].z - active[1].z;
    const a1 = Math.atan2(dx1, dz1);
    const a2 = Math.atan2(dx2, dz2);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    // In +Z forward, +X right-hand coords: decreasing angle turns right, increasing turns left
    if (Math.abs(diff) > 2.35) nextTurn = 'U-TURN';
    else if (diff > 0.48) nextTurn = 'LEFT';
    else if (diff < -0.48) nextTurn = 'RIGHT';
    else nextTurn = 'STRAIGHT';
  } else {
    // Check if player is facing opposite the final destination
    const destYaw = Math.atan2(firstNext.x - playerX, firstNext.z - playerZ);
    let diff = destYaw - playerYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 2.4) nextTurn = 'U-TURN';
  }

  return {
    waypoints: active,
    totalDist: Math.round(totalDist),
    nextTurn,
    nextTurnDist,
  };
}
