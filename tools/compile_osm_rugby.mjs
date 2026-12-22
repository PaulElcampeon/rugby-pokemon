import fs from 'node:fs';
import path from 'node:path';

const XML_PATH =
  '/Users/pauloladele/.gemini/antigravity/brain/1e7d2bfc-4faa-4a82-bd89-34f965d96c23/scratch/rugby_osm_full.xml';
const OUT_PATH = path.resolve('src/data/rugbyOsmData.ts');

const MIN_LON = -1.2688;
const MAX_LON = -1.2528;
const MIN_LAT = 52.3674;
const MAX_LAT = 52.3768;
const W = 240;
const H = 232;
const MARGIN = 6;

function toTile(lat, lon) {
  const x = ((lon - MIN_LON) / (MAX_LON - MIN_LON)) * (W - MARGIN * 2) + MARGIN;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * (H - MARGIN * 2) + MARGIN;
  return [x, y];
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

// Douglas-Peucker polyline simplification (in tile units)
function simplify(pts, eps) {
  if (pts.length <= 2) return pts;
  let maxD = 0;
  let idx = 0;
  const [x1, y1] = pts[0];
  const [x2, y2] = pts[pts.length - 1];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    let d;
    if (lenSq < 1e-6) {
      d = Math.hypot(px - x1, py - y1);
    } else {
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      d = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (maxD > eps) {
    const left = simplify(pts.slice(0, idx + 1), eps);
    const right = simplify(pts.slice(idx), eps);
    return left.slice(0, -1).concat(right);
  }
  return [pts[0], pts[pts.length - 1]];
}

// Clip a polyline to [minX..maxX, minY..maxY] by splitting into in-bounds segments
function clipPolyline(pts, minX, minY, maxX, maxY) {
  const clampPt = ([x, y]) => [
    Math.max(minX, Math.min(maxX, x)),
    Math.max(minY, Math.min(maxY, y))
  ];
  const inBox = ([x, y]) => x >= minX - 2 && x <= maxX + 2 && y >= minY - 2 && y <= maxY + 2;
  const segments = [];
  let cur = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const prev = i > 0 ? pts[i - 1] : null;
    if (inBox(p)) {
      if (cur.length === 0 && prev && !inBox(prev)) {
        cur.push(clampPt(prev));
      }
      cur.push(clampPt(p));
    } else {
      if (cur.length > 0) {
        cur.push(clampPt(p));
        if (cur.length >= 2) segments.push(cur);
        cur = [];
      }
    }
  }
  if (cur.length >= 2) segments.push(cur);
  return segments;
}

const xml = fs.readFileSync(XML_PATH, 'utf8');

const nodes = new Map();
for (const m of xml.matchAll(/<node id="(\d+)"[^>]*lat="([^"]+)" lon="([^"]+)"/g)) {
  nodes.set(m[1], [+m[2], +m[3]]);
}

const ways = [];
for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
  const nds = [...m[2].matchAll(/<nd ref="(\d+)"\/>/g)].map((x) => x[1]);
  const tags = {};
  for (const tm of m[2].matchAll(/<tag k="([^"]+)" v="([^"]+)"\/>/g)) {
    tags[tm[1]] = tm[2];
  }
  ways.push({ id: m[1], nds, tags });
}

// 1. Cluster real OSM roundabouts + compute exact real approach angles!
const rbWays = ways.filter((w) => w.tags.junction === 'roundabout');
const rbClusters = [];
for (const rw of rbWays) {
  const pts = rw.nds.map((id) => nodes.get(id)).filter(Boolean).map(([la, lo]) => toTile(la, lo));
  if (!pts.length) continue;
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  let cl = rbClusters.find((c) => Math.hypot(c.cx - cx, c.cy - cy) < 12);
  if (!cl) {
    cl = { cx, cy, pts: [], ndIds: new Set() };
    rbClusters.push(cl);
  }
  for (const p of pts) cl.pts.push(p);
  for (const id of rw.nds) cl.ndIds.add(id);
  cl.cx = cl.pts.reduce((s, p) => s + p[0], 0) / cl.pts.length;
  cl.cy = cl.pts.reduce((s, p) => s + p[1], 0) / cl.pts.length;
}

const roundabouts = [];
for (const cl of rbClusters) {
  const rawR = cl.pts.reduce((s, p) => s + Math.hypot(p[0] - cl.cx, p[1] - cl.cy), 0) / cl.pts.length;
  const outerRadius = Math.max(4.0, Math.min(5.6, round1(rawR + 0.6)));
  const islandRadius = Math.max(1.8, round1(outerRadius * 0.45));

  // Find connected roads and compute deduplicated exit angles!
  const connNames = new Set();
  const rawAngles = [];
  for (const w of ways) {
    if (!w.tags.highway || w.tags.junction === 'roundabout') continue;
    if (['footway', 'steps', 'cycleway', 'path', 'service'].includes(w.tags.highway)) continue;
    for (let i = 0; i < w.nds.length; i++) {
      if (!cl.ndIds.has(w.nds[i])) continue;
      if (w.tags.name) connNames.add(w.tags.name);
      const p0 = nodes.get(w.nds[i]);
      const neighborId = i === 0 ? w.nds[1] : i === w.nds.length - 1 ? w.nds[i - 1] : w.nds[i + 1];
      const p1 = nodes.get(neighborId);
      if (p0 && p1) {
        const [x0, y0] = toTile(p0[0], p0[1]);
        const [x1, y1] = toTile(p1[0], p1[1]);
        const ang = Math.atan2(y1 - cl.cy, x1 - cl.cx);
        rawAngles.push(ang);
      }
    }
  }
  // Merge angles within 0.42 rad (~24 deg) so dual carriageways produce one clean approach flare
  rawAngles.sort((a, b) => a - b);
  const exitAngles = [];
  for (const a of rawAngles) {
    const dup = exitAngles.find((e) => {
      let diff = Math.abs(e - a);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      return diff < 0.45;
    });
    if (dup === undefined) exitAngles.push(Math.round(a * 100) / 100);
  }

  let id = 'rb_other';
  let name = [...connNames].slice(0, 3).join(' / ').toUpperCase();
  if (cl.cx < 100 && cl.cy < 100) {
    id = 'rb_nw';
    name = 'CORPORATION ST / EVREUX WAY';
  } else if (cl.cy < 150) {
    id = 'rb_east';
    name = 'CLIFTON RD / WHITEHALL RD';
  } else {
    id = 'rb_se';
    name = 'HILLMORTON RD / WHITEHALL B5414';
  }

  roundabouts.push({
    id,
    name,
    cx: round1(cl.cx),
    cy: round1(cl.cy),
    outerRadius,
    islandRadius,
    exits: ['n', 'e', 's', 'w'],
    exitAngles,
    hasTrees: true
  });
}

// 2. Extract real OSM parks / green polygons
const parks = [];
for (const w of ways) {
  const isPark =
    ['park', 'pitch', 'garden', 'recreation_ground'].includes(w.tags.leisure) ||
    ['recreation_ground', 'village_green', 'meadow', 'grass'].includes(w.tags.landuse);
  if (!isPark) continue;
  const pts = w.nds.map((id) => nodes.get(id)).filter(Boolean).map(([la, lo]) => toTile(la, lo));
  if (pts.length < 3) continue;
  const clipped = pts.map(([x, y]) => [
    round1(Math.max(3, Math.min(W - 4, x))),
    round1(Math.max(3, Math.min(H - 4, y)))
  ]);
  const simp = simplify(clipped, 0.4);
  if (simp.length < 3) continue;
  // Filter tiny slivers
  const xs = simp.map((p) => p[0]);
  const ys = simp.map((p) => p[1]);
  const spanW = Math.max(...xs) - Math.min(...xs);
  const spanH = Math.max(...ys) - Math.min(...ys);
  if (spanW < 4 || spanH < 4) continue;
  const name = w.tags.name || '';
  const kind = w.tags.leisure === 'pitch' || name === 'The Close' ? 'pitch' : 'park';
  parks.push({ name, kind, points: simp });
}

// Helper: point in polygon (for keeping park footpaths inside Caldecott Park & St Andrew's Gardens)
function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

const majorParks = parks.filter((p) => /Caldecott|Andrew/i.test(p.name));

// 3. Extract real OSM road polylines!
const ALLOWED_HW = new Set([
  'trunk', 'trunk_link',
  'primary', 'primary_link',
  'secondary', 'secondary_link',
  'tertiary', 'tertiary_link',
  'unclassified', 'residential',
  'pedestrian', 'living_street',
  'service', 'footway', 'path'
]);

const roads = [];
for (const w of ways) {
  const hw = w.tags.highway;
  if (!hw || !ALLOWED_HW.has(hw)) continue;
  if (w.tags.junction === 'roundabout') continue;
  if (w.tags.area === 'yes') continue;
  if (w.tags.access === 'private') continue;

  const rawPts = w.nds.map((id) => nodes.get(id)).filter(Boolean).map(([la, lo]) => toTile(la, lo));
  if (rawPts.length < 2) continue;

  // Keep footways/paths ONLY if inside Caldecott Park or St Andrew's Gardens, or named alleys (Drury Lane, Church Walk, Market Place)
  if (hw === 'footway' || hw === 'path') {
    const mid = rawPts[Math.floor(rawPts.length / 2)];
    const inPark = majorParks.some((pk) => pointInPoly(mid[0], mid[1], pk.points));
    const isNamedWalk = Boolean(w.tags.name && /Walk|Lane|Market|Alley|Passage|Court|Square/i.test(w.tags.name));
    if (!inPark && !isNamedWalk) continue;
  }
  if (hw === 'service') {
    if (!w.tags.name) continue;
  }

  let kind = 'residential';
  let widthTiles = 1.45;
  if (hw === 'trunk' || hw === 'trunk_link') {
    kind = 'trunk';
    widthTiles = 2.35;
  } else if (hw === 'primary' || hw === 'primary_link') {
    kind = 'primary';
    widthTiles = 2.25;
  } else if (hw === 'secondary' || hw === 'secondary_link') {
    kind = 'secondary';
    widthTiles = 2.0;
  } else if (hw === 'tertiary' || hw === 'tertiary_link') {
    kind = 'tertiary';
    widthTiles = 1.75;
  } else if (hw === 'pedestrian' || hw === 'living_street') {
    kind = 'pedestrian';
    widthTiles = 1.95;
  } else if (hw === 'footway' || hw === 'path') {
    kind = 'park_path';
    widthTiles = 1.1;
  } else if (hw === 'service') {
    kind = 'pedestrian';
    widthTiles = 1.4;
  }

  const clippedSegs = clipPolyline(rawPts, 3, 3, W - 4, H - 4);
  for (const seg of clippedSegs) {
    const simp = simplify(seg, 0.25).map(([x, y]) => [round1(x), round1(y)]);
    if (simp.length < 2) continue;
    // Skip zero-length degenerates
    let len = 0;
    for (let i = 1; i < simp.length; i++) len += Math.hypot(simp[i][0] - simp[i - 1][0], simp[i][1] - simp[i - 1][1]);
    if (len < 0.8) continue;
    roads.push({
      name: (w.tags.name || '').replace(/&amp;/g, '&'),
      kind,
      widthTiles,
      points: simp
    });
  }
}

// 4. Extract real OSM building footprints (for both Town Map realism AND residential house placement!)
const buildingsRaw = [];
for (const w of ways) {
  if (!w.tags.building) continue;
  const pts = w.nds.map((id) => nodes.get(id)).filter(Boolean).map(([la, lo]) => toTile(la, lo));
  if (pts.length < 3) continue;
  const minX = Math.min(...pts.map((p) => p[0]));
  const maxX = Math.max(...pts.map((p) => p[0]));
  const minY = Math.min(...pts.map((p) => p[1]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  if (cx < 5 || cx > W - 6 || cy < 5 || cy > H - 6) continue;
  const bw = maxX - minX;
  const bh = maxY - minY;
  if (bw < 0.8 || bh < 0.8) continue;
  buildingsRaw.push([round1(minX), round1(minY), round1(bw), round1(bh)]);
}

const out = `// AUTO-GENERATED FROM OFFICIAL OPENSTREETMAP DATA FOR RUGBY TOWN CENTRE (CV21)
// Bounds: lat ${MIN_LAT}..${MAX_LAT}, lon ${MIN_LON}..${MAX_LON} -> ${W}x${H} tiles (~4.5m/tile)
import { ParkPolygon, RoundaboutDef, VectorRoad } from '../types.js';

export const OSM_W = ${W};
export const OSM_H = ${H};

export const OSM_ROUNDABOUTS: RoundaboutDef[] = ${JSON.stringify(roundabouts, null, 2)};

export const OSM_PARKS: ParkPolygon[] = ${JSON.stringify(parks)};

export const OSM_ROADS: VectorRoad[] = ${JSON.stringify(roads)};

// Real OSM building bounding boxes [x, y, w, h] in tile coordinates (${buildingsRaw.length} real Rugby buildings!)
export const OSM_BUILDING_BOXES: [number, number, number, number][] = ${JSON.stringify(buildingsRaw)};
`;

fs.writeFileSync(OUT_PATH, out, 'utf8');
console.log(
  `Compiled OSM Rugby data -> ${OUT_PATH}\n` +
    `  roundabouts: ${roundabouts.length}\n` +
    `  parks: ${parks.length}\n` +
    `  roads: ${roads.length}\n` +
    `  buildingBoxes: ${buildingsRaw.length}\n` +
    `  fileSize: ${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} KB`
);
