import { OSM_BUILDING_BOXES, OSM_H, OSM_PARKS, OSM_ROADS, OSM_ROUNDABOUTS, OSM_W } from './rugbyOsmData.js';
// True OpenStreetMap-compiled Rugby Town Centre (CV21): 240x232 tiles (~4.5m/tile)
// Every road curve, diagonal street, park polygon, roundabout & house cluster comes directly from OSM!
export const OVERWORLD_W = OSM_W;
export const OVERWORLD_H = OSM_H;
export const OVERWORLD_DOORS = {
    hunts_bookshop: { overworldX: 96, overworldY: 128 },
    cafe_vin_cinq: { overworldX: 87, overworldY: 145 },
    rare_finds: { overworldX: 95, overworldY: 140 },
    the_bull: { overworldX: 81, overworldY: 128 },
    sheep_cobblers: { overworldX: 87, overworldY: 120 },
    the_hideout: { overworldX: 103, overworldY: 117 },
    the_crown: { overworldX: 94, overworldY: 89 },
    molino_coffee: { overworldX: 93, overworldY: 104 },
    rugby_central: { overworldX: 88, overworldY: 82 },
    bacco_lounge: { overworldX: 116, overworldY: 78 },
    rupert_brooke: { overworldX: 140, overworldY: 94 },
    sass_boutique: { overworldX: 116, overworldY: 70 },
    wild_and_free: { overworldX: 128, overworldY: 83 },
    rugby_theatre: { overworldX: 129, overworldY: 66 },
    st_andrews: { overworldX: 113, overworldY: 106 },
    merchants_inn: { overworldX: 111, overworldY: 134 },
    art_gallery: { overworldX: 65, overworldY: 131 },
    webb_ellis_museum: { overworldX: 68, overworldY: 140 },
    rugby_school: { overworldX: 83, overworldY: 160 },
    the_courthouse: { overworldX: 96, overworldY: 56 }
};
function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
        if (intersect)
            inside = !inside;
    }
    return inside;
}
function distToSegmentSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6)
        return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
}
export function buildOverworld() {
    const w = OVERWORLD_W;
    const h = OVERWORLD_H;
    const ground = Array.from({ length: h }, () => Array.from({ length: w }, () => 'grass'));
    const overlay = Array.from({ length: h }, () => Array.from({ length: w }, () => null));
    const solid = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
    const reserved = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
    const roadMask = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
    const parkMask = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
    const warps = [];
    const npcs = [];
    const inspectables = [];
    const signs = [];
    const heroProps = [];
    const buildings = [];
    const markReserved = (x0, y0, x1, y1) => {
        for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
            for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
                reserved[y][x] = true;
            }
        }
    };
    const fillG = (x0, y0, x1, y1, t, isSolid = false, reserve = false) => {
        for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
            for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
                ground[y][x] = t;
                solid[y][x] = isSolid;
                if (reserve)
                    reserved[y][x] = true;
            }
        }
    };
    const putO = (x, y, t, isSolid = true) => {
        if (x < 0 || y < 0 || x >= w || y >= h)
            return;
        overlay[y][x] = t;
        if (isSolid)
            solid[y][x] = true;
    };
    const clearRect = (x0, y0, x1, y1, t, reserve = true) => {
        for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
            for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
                ground[y][x] = t;
                overlay[y][x] = null;
                solid[y][x] = false;
                if (reserve)
                    reserved[y][x] = true;
            }
        }
    };
    // =========================================================
    // 1. OUTER WOODED PERIMETER BORDER
    // =========================================================
    for (let x = 0; x < w; x++) {
        putO(x, 0, 'tree_oak');
        putO(x, 1, 'tree_oak');
        putO(x, h - 1, 'tree_oak');
        putO(x, h - 2, 'tree_oak');
    }
    for (let y = 0; y < h; y++) {
        putO(0, y, 'tree_oak');
        putO(1, y, 'tree_oak');
        putO(2, y, 'tree_oak');
        putO(w - 1, y, 'tree_oak');
        putO(w - 2, y, 'tree_oak');
        putO(w - 3, y, 'tree_oak');
    }
    markReserved(0, 0, w - 1, 2);
    markReserved(0, h - 3, w - 1, h - 1);
    markReserved(0, 0, 3, h - 1);
    markReserved(w - 4, 0, w - 1, h - 1);
    // =========================================================
    // 2. CORE URBAN YORKSTONE PAVING + REAL OSM PARK POLYGONS!
    // =========================================================
    // Warm Yorkstone urban base across the commercial centre of Rugby
    fillG(58, 48, 152, 146, 'pavement', false, false);
    // Rasterize all 28 real OpenStreetMap parks, gardens & pitches!
    for (const pk of OSM_PARKS) {
        let minX = w, maxX = 0, minY = h, maxY = 0;
        for (const [px, py] of pk.points) {
            if (px < minX)
                minX = Math.floor(px);
            if (px > maxX)
                maxX = Math.ceil(px);
            if (py < minY)
                minY = Math.floor(py);
            if (py > maxY)
                maxY = Math.ceil(py);
        }
        const tile = pk.kind === 'pitch' ? 'pitch_grass' : 'grass';
        for (let y = Math.max(3, minY); y <= Math.min(h - 4, maxY); y++) {
            for (let x = Math.max(3, minX); x <= Math.min(w - 4, maxX); x++) {
                if (pointInPoly(x + 0.5, y + 0.5, pk.points)) {
                    ground[y][x] = tile;
                    parkMask[y][x] = true;
                    reserved[y][x] = true;
                }
            }
        }
    }
    // Ensure St Andrew's Churchyard & Lawrence Sheriff School grounds are lush green!
    fillG(106, 99, 120, 111, 'grass', false, true);
    for (let y = 99; y <= 111; y++)
        for (let x = 106; x <= 120; x++)
            parkMask[y][x] = true;
    fillG(176, 134, 204, 166, 'grass', false, true);
    for (let y = 134; y <= 166; y++)
        for (let x = 176; x <= 204; x++)
            parkMask[y][x] = true;
    // =========================================================
    // 3. RASTERIZE ALL 236 REAL OPENSTREETMAP CURVED ROADS INTO WALKABILITY MASK!
    // (Tight sidewalk clearance widthTiles * 0.5 + 0.35 so terraced houses sit right
    // along the Yorkstone pavement edge just like real British streets!)
    // =========================================================
    for (const r of OSM_ROADS) {
        const clearRad = r.widthTiles * 0.5 + 0.35;
        const clearRadSq = clearRad * clearRad;
        for (let i = 1; i < r.points.length; i++) {
            const [x1, y1] = r.points[i - 1];
            const [x2, y2] = r.points[i];
            const minX = Math.max(3, Math.floor(Math.min(x1, x2) - clearRad - 1));
            const maxX = Math.min(w - 4, Math.ceil(Math.max(x1, x2) + clearRad + 1));
            const minY = Math.max(3, Math.floor(Math.min(y1, y2) - clearRad - 1));
            const maxY = Math.min(h - 4, Math.ceil(Math.max(y1, y2) + clearRad + 1));
            for (let y = minY; y <= maxY; y++) {
                for (let x = minX; x <= maxX; x++) {
                    if (distToSegmentSq(x + 0.5, y + 0.5, x1, y1, x2, y2) <= clearRadSq) {
                        roadMask[y][x] = true;
                        reserved[y][x] = true;
                        solid[y][x] = false;
                    }
                }
            }
        }
    }
    // Market Place warm cobbled plaza right around the real 1887 Clock Tower!
    clearRect(92, 90, 106, 108, 'cobble_warm', true);
    // =========================================================
    // 4. STAMP ALL REAL OPENSTREETMAP ROUNDABOUTS!
    // =========================================================
    for (const rb of OSM_ROUNDABOUTS) {
        const rWalkSq = (rb.outerRadius + 0.25) * (rb.outerRadius + 0.25);
        const rIslSq = (rb.islandRadius - 0.15) * (rb.islandRadius - 0.15);
        const rResSq = (rb.outerRadius + 1.8) * (rb.outerRadius + 1.8);
        const pad = Math.ceil(rb.outerRadius + 2);
        for (let y = Math.max(3, Math.floor(rb.cy - pad)); y <= Math.min(h - 4, Math.ceil(rb.cy + pad)); y++) {
            for (let x = Math.max(3, Math.floor(rb.cx - pad)); x <= Math.min(w - 4, Math.ceil(rb.cx + pad)); x++) {
                const dx = x - rb.cx;
                const dy = y - rb.cy;
                const dSq = dx * dx + dy * dy;
                if (dSq <= rResSq) {
                    roadMask[y][x] = true;
                    reserved[y][x] = true;
                }
                if (dSq <= rWalkSq) {
                    overlay[y][x] = null;
                    solid[y][x] = dSq <= rIslSq;
                }
            }
        }
        const signX = Math.round(rb.cx);
        const signY = Math.round(rb.cy) + Math.floor(rb.islandRadius - 0.15);
        inspectables.push({
            x: signX,
            y: signY,
            title: `Roundabout: ${rb.name}`,
            lines: [
                `Real OpenStreetMap roundabout: ${rb.name}.`,
                'Remember UK Highway Code: give way to traffic from the right and circulate clockwise!'
            ]
        });
    }
    // =========================================================
    // 5. CALDECOTT PARK, ST ANDREW'S GARDENS, THE CLOSE & CALDECOTT'S PIECE DETAILS!
    // =========================================================
    // Caldecott Park: Victorian Bandstand (exact OSM coords: 95.6, 9.4!), Duck Pond & Wild Critter Tall Grass!
    clearRect(92, 7, 98, 13, 'cobble_warm', true);
    heroProps.push({ id: 'caldecott_bandstand', kind: 'park_bandstand', x: 93, y: 8, w: 5, h: 4 });
    for (let y = 9; y <= 11; y++)
        for (let x = 94; x <= 96; x++)
            solid[y][x] = true;
    // Caldecott Duck Pond (swimming mallards around (85, 22))
    for (let y = 19; y <= 25; y++) {
        for (let x = 80; x <= 89; x++) {
            if (!roadMask[y][x]) {
                ground[y][x] = 'water';
                solid[y][x] = true;
            }
        }
    }
    // Wild Critter Tall Grass Meadows inside Caldecott Park (respecting real OSM park footpaths!)
    for (let y = 12; y <= 29; y++) {
        for (let x = 102; x <= 116; x++) {
            if (parkMask[y][x] && !roadMask[y][x] && !solid[y][x])
                ground[y][x] = 'tall_grass';
        }
    }
    for (let y = 29; y <= 39; y++) {
        for (let x = 83; x <= 95; x++) {
            if (parkMask[y][x] && !roadMask[y][x] && !solid[y][x])
                ground[y][x] = 'tall_grass';
        }
    }
    signs.push({ x: 91, y: 40, w: 6, text: 'CALDECOTT PARK', bg: '#15803d', fg: '#fef9c3' });
    // St Andrew's Gardens lush green lawn right up to Church St kerb + flowers!
    for (let y = 110; y <= 128; y++) {
        for (let x = 123; x <= 152; x++) {
            if (!roadMask[y][x] && !solid[y][x]) {
                ground[y][x] = 'grass';
                parkMask[y][x] = true;
                reserved[y][x] = true;
            }
        }
    }
    for (let y = 113; y <= 126; y += 4) {
        for (let x = 125; x <= 150; x += 6) {
            if (parkMask[y][x] && !roadMask[y][x] && ground[y][x] === 'grass')
                ground[y][x] = 'grass_flower';
        }
    }
    signs.push({ x: 132, y: 113, w: 8, text: "ST ANDREW'S GARDENS", bg: '#15803d', fg: '#fef9c3' });
    // The Close Rugby Pitch lines & H-Goalposts (exact OSM pitch polygon: x=75..104, y=167..216!)
    for (let x = 76; x <= 103; x++) {
        if (parkMask[168][x])
            ground[168][x] = 'pitch_line_h';
        if (parkMask[212][x])
            ground[212][x] = 'pitch_line_h';
    }
    for (let y = 168; y <= 212; y++) {
        if (parkMask[y][76])
            ground[y][76] = 'pitch_line_v';
        if (parkMask[y][103])
            ground[y][103] = 'pitch_line_v';
    }
    for (let x = 76; x <= 103; x++) {
        if (parkMask[190][x])
            ground[190][x] = 'pitch_line_h';
    }
    ground[190][89] = 'pitch_center';
    heroProps.push({ id: 'goal_north', kind: 'rugby_goalpost', x: 88, y: 168, w: 2, h: 3 });
    heroProps.push({ id: 'goal_south', kind: 'rugby_goalpost', x: 88, y: 209, w: 2, h: 3 });
    // Caldecott's Piece Tall Grass Meadow (2nd Wild Critter Habitat — exact OSM meadow east of Rugby School!)
    for (let y = 192; y <= 218; y++) {
        for (let x = 166; x <= 194; x++) {
            if (parkMask[y][x] && !roadMask[y][x] && !solid[y][x])
                ground[y][x] = 'tall_grass';
        }
    }
    signs.push({ x: 175, y: 190, w: 8, text: "CALDECOTT'S PIECE", bg: '#15803d', fg: '#fef9c3' });
    // Scattered mature English Oak trees inside parks (strictly off paths & roads!)
    for (const [tx, ty] of [
        [82, 8], [86, 14], [104, 8], [114, 6], [98, 24], [83, 41], [116, 36],
        [126, 116], [138, 116], [148, 122], [130, 124],
        [73, 175], [73, 198], [105, 175], [105, 200],
        [164, 196], [195, 204], [180, 218]
    ]) {
        if (!roadMask[ty][tx] && !solid[ty][tx])
            putO(tx, ty, 'tree_oak');
    }
    // =========================================================
    // 6. BUILDING PLACEMENT HELPER + ALL 20 REAL WALKABLE SHOPS AT EXACT OSM COORDS!
    // =========================================================
    const placeBuilding = (b) => {
        const { x, y, w: bw, h: bh } = b;
        const baseGround = b.groundUnder ?? 'pavement';
        for (let by = y; by < y + bh; by++) {
            for (let bx = x; bx < x + bw; bx++) {
                overlay[by][bx] = null;
                solid[by][bx] = true;
                reserved[by][bx] = true;
                if (!roadMask[by][bx])
                    ground[by][bx] = baseGround;
            }
        }
        const facadeY = y + bh - 1;
        if (b.targetMap) {
            solid[facadeY][b.doorX] = false;
            // Guarantee clean walkable apron immediately outside every shop doorway!
            for (let dy = 1; dy <= 2; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const ax = b.doorX + dx;
                    const ay = facadeY + dy;
                    if (ax > 2 && ax < w - 3 && ay > 2 && ay < h - 3) {
                        solid[ay][ax] = false;
                        overlay[ay][ax] = null;
                        reserved[ay][ax] = true;
                    }
                }
            }
        }
        buildings.push({
            id: b.id,
            spriteKey: b.spriteKey,
            x,
            y,
            w: bw,
            h: bh,
            doorX: b.doorX,
            name: b.signText,
            signBg: b.signBg,
            signFg: b.signFg,
            extraHeadroomPx: b.extraHeadroomPx,
            hideSign: b.hideSign
        });
        if (b.targetMap) {
            warps.push({
                x: b.doorX,
                y: facadeY,
                targetMap: b.targetMap,
                targetX: b.targetSpawnX ?? 7,
                targetY: b.targetSpawnY ?? 9,
                targetDir: 'up',
                label: b.signText,
                stampId: b.stampId
            });
        }
    };
    // --- 1. RUGBY CENTRAL SHOPPING CENTRE (OSM: x=75..97, y=64..98) ---
    placeBuilding({
        id: 'rugby_central_ext',
        spriteKey: 'rugby_central',
        x: 75, y: 69, w: 18, h: 14,
        doorX: 88,
        signText: 'RUGBY CENTRAL MALL', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_central', targetSpawnX: 16, targetSpawnY: 19, stampId: 'rugby_central',
        extraHeadroomPx: 14
    });
    solid[82][87] = false;
    solid[82][89] = false;
    warps.push({ x: 87, y: 82, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' }, { x: 89, y: 82, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' });
    // --- 2. THE COURTHOUSE (23 North St — OSM: 95.1, 56.4) ---
    placeBuilding({
        id: 'courthouse_ext',
        spriteKey: 'shop_pub_tudor',
        x: 94, y: 52, w: 6, h: 5,
        doorX: 96,
        signText: 'THE COURTHOUSE', signBg: '#1e293b', signFg: '#fde047',
        targetMap: 'the_courthouse', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_courthouse',
        extraHeadroomPx: 28
    });
    // --- 3 & 4. MARKET PLACE: THE CROWN (OSM 95.9, 91.5) & MOLINO COFFEE (OSM 94.1, 105.9) ---
    placeBuilding({
        id: 'the_crown_ext',
        spriteKey: 'shop_pub_tudor',
        x: 91, y: 85, w: 6, h: 5,
        doorX: 94,
        signText: 'THE CROWN', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_crown', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_crown',
        groundUnder: 'cobble_warm', extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'molino_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 90, y: 101, w: 6, h: 4,
        doorX: 93,
        signText: 'MOLINO COFFEE', signBg: '#78350f', signFg: '#fef3c7',
        targetMap: 'molino_coffee', targetSpawnX: 6, targetSpawnY: 8, stampId: 'molino_coffee',
        groundUnder: 'cobble_warm', extraHeadroomPx: 50
    });
    // --- 5-9. INDEPENDENT QUARTER (N-S Regent St, E-W Bank St, Henry St, Castle St — EXACT OSM!) ---
    placeBuilding({
        id: 'sass_ext',
        spriteKey: 'shop_boutique',
        x: 113, y: 66, w: 7, h: 5,
        doorX: 116,
        signText: 'SASS GIFTS', signBg: '#0f766e', signFg: '#fef9c3',
        targetMap: 'sass_boutique', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sass_boutique',
        extraHeadroomPx: 34
    });
    placeBuilding({
        id: 'bacco_lounge_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 113, y: 74, w: 7, h: 5,
        doorX: 116,
        signText: 'BACCO LOUNGE', signBg: '#581c87', signFg: '#fef08a',
        targetMap: 'bacco_lounge', targetSpawnX: 7, targetSpawnY: 9, stampId: 'bacco_lounge',
        extraHeadroomPx: 42
    });
    placeBuilding({
        id: 'rugby_theatre_ext',
        spriteKey: 'shop_theatre',
        x: 125, y: 61, w: 8, h: 6,
        doorX: 129,
        signText: 'RUGBY THEATRE', signBg: '#881337', signFg: '#fde047',
        targetMap: 'rugby_theatre', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_theatre',
        extraHeadroomPx: 34
    });
    placeBuilding({
        id: 'wild_and_free_ext',
        spriteKey: 'shop_boutique',
        x: 125, y: 79, w: 6, h: 5,
        doorX: 128,
        signText: 'WILD & FREE', signBg: '#15803d', signFg: '#fef9c3',
        targetMap: 'wild_and_free', targetSpawnX: 6, targetSpawnY: 8, stampId: 'wild_and_free',
        extraHeadroomPx: 32
    });
    placeBuilding({
        id: 'rupert_brooke_ext',
        spriteKey: 'shop_theatre',
        x: 137, y: 90, w: 7, h: 5,
        doorX: 140,
        signText: 'THE RUPERT BROOKE', signBg: '#1e3a8a', signFg: '#f8fafc',
        targetMap: 'rupert_brooke', targetSpawnX: 7, targetSpawnY: 9, stampId: 'rupert_brooke',
        extraHeadroomPx: 36
    });
    // --- 10 & 11. ST ANDREW'S PARISH CHURCH (OSM 107.5..117.4, 100..107.4) & MERCHANTS INN (OSM 110.6, 134.2) ---
    placeBuilding({
        id: 'st_andrews_ext',
        spriteKey: 'st_andrews_church',
        x: 108, y: 101, w: 11, h: 6,
        doorX: 113,
        signText: "ST ANDREW'S CHURCH", signBg: '#334155', signFg: '#fef08a',
        targetMap: 'st_andrews', targetSpawnX: 8, targetSpawnY: 12, stampId: 'st_andrews',
        groundUnder: 'grass', extraHeadroomPx: 155
    });
    placeBuilding({
        id: 'merchants_inn_ext',
        spriteKey: 'shop_pub_tudor',
        x: 108, y: 130, w: 6, h: 5,
        doorX: 111,
        signText: 'MERCHANTS INN', signBg: '#7f1d1d', signFg: '#fef3c7',
        targetMap: 'merchants_inn', targetSpawnX: 7, targetSpawnY: 9, stampId: 'merchants_inn',
        extraHeadroomPx: 26
    });
    // --- 12-17. HIGH STREET & SHEEP STREET SHOPS (EXACT OSM COORDS!) ---
    placeBuilding({
        id: 'the_hideout_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 100, y: 113, w: 6, h: 5,
        doorX: 103,
        signText: 'THE HIDEOUT', signBg: '#166534', signFg: '#fef9c3',
        targetMap: 'the_hideout', targetSpawnX: 6, targetSpawnY: 8, stampId: 'the_hideout',
        extraHeadroomPx: 40
    });
    placeBuilding({
        id: 'sheep_cobblers_ext',
        spriteKey: 'shop_bookshop',
        x: 84, y: 116, w: 6, h: 5,
        doorX: 87,
        signText: 'COBBLERS', signBg: '#9a3412', signFg: '#fef3c7',
        targetMap: 'sheep_cobblers', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sheep_cobblers',
        extraHeadroomPx: 22
    });
    placeBuilding({
        id: 'the_bull_ext',
        spriteKey: 'shop_pub_tudor',
        x: 78, y: 124, w: 6, h: 5,
        doorX: 81,
        signText: 'THE BULL', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_bull', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_bull',
        extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'hunts_bookshop_ext',
        spriteKey: 'shop_bookshop',
        x: 93, y: 124, w: 6, h: 5,
        doorX: 96,
        signText: "HUNT'S BOOKSHOP", signBg: '#1e3a8a', signFg: '#fef08a',
        targetMap: 'hunts_bookshop', targetSpawnX: 7, targetSpawnY: 9, stampId: 'hunts_bookshop',
        extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'rare_finds_ext',
        spriteKey: 'shop_boutique',
        x: 92, y: 136, w: 6, h: 5,
        doorX: 95,
        signText: 'RARE FINDS', signBg: '#6b21a8', signFg: '#fef08a',
        targetMap: 'rare_finds', targetSpawnX: 6, targetSpawnY: 8, stampId: 'rare_finds',
        extraHeadroomPx: 24
    });
    placeBuilding({
        id: 'cafe_vin_cinq_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 84, y: 141, w: 6, h: 5,
        doorX: 87,
        signText: 'CAFÉ VIN CINQ', signBg: '#991b1b', signFg: '#ffffff',
        targetMap: 'cafe_vin_cinq', targetSpawnX: 7, targetSpawnY: 9, stampId: 'cafe_vin_cinq',
        extraHeadroomPx: 32
    });
    // --- 18 & 19. RUGBY ART GALLERY & WEBB ELLIS MUSEUM (EXACT OSM COORDS!) ---
    placeBuilding({
        id: 'art_gallery_ext',
        spriteKey: 'art_gallery_museum',
        x: 59, y: 124, w: 12, h: 8,
        doorX: 65,
        signText: 'ART GALLERY & MUSEUM', signBg: '#312e81', signFg: '#fef08a',
        targetMap: 'art_gallery', targetSpawnX: 9, targetSpawnY: 11, stampId: 'art_gallery',
        extraHeadroomPx: 42
    });
    placeBuilding({
        id: 'webb_ellis_ext',
        spriteKey: 'shop_bookshop',
        x: 64, y: 136, w: 9, h: 5,
        doorX: 68,
        signText: 'WEBB ELLIS MUSEUM', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'webb_ellis_museum', targetSpawnX: 8, targetSpawnY: 10, stampId: 'webb_ellis_museum',
        extraHeadroomPx: 40
    });
    // --- 20. RUGBY SCHOOL GATEHOUSE (Founded 1567 — north edge of The Close!) ---
    placeBuilding({
        id: 'rugby_school_ext',
        spriteKey: 'rugby_school',
        x: 78, y: 156, w: 10, h: 5,
        doorX: 83,
        signText: 'RUGBY SCHOOL • 1567', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_school', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_school',
        groundUnder: 'cobble_warm', extraHeadroomPx: 92
    });
    solid[160][82] = false;
    warps.push({
        x: 82, y: 160, targetMap: 'rugby_school', targetX: 8, targetY: 11, targetDir: 'up', label: 'RUGBY SCHOOL', stampId: 'rugby_school'
    });
    // --- LAWRENCE SHERIFF SCHOOL (Real OSM Grammar School north of Hillmorton Rd, west of Whitehall Rd!) ---
    placeBuilding({
        id: 'lawrence_sheriff_school_ext',
        spriteKey: 'rugby_school',
        x: 184, y: 142, w: 10, h: 5,
        doorX: 189,
        signText: 'LAWRENCE SHERIFF SCHOOL', signBg: '#334155', signFg: '#fde047',
        groundUnder: 'grass', extraHeadroomPx: 86
    });
    inspectables.push({
        x: 189, y: 146, title: 'Lawrence Sheriff School (Clifton Rd / Hillmorton Rd)',
        lines: ['Rugby’s historic grammar school on Clifton Road & Whitehall Road, founded in 1878!']
    });
    // =========================================================
    // 7. HERO LANDMARKS AT EXACT OSM COORDS: 1887 CLOCK TOWER & WEBB ELLIS STATUE!
    // (Positioned cleanly on the Market Place pedestrian island SW of the North St -> Church St curve!)
    // =========================================================
    heroProps.push({ id: 'jubilee_clock_tower', kind: 'clock_tower', x: 96, y: 95, w: 4, h: 5 });
    solid[98][97] = true;
    solid[98][98] = true;
    solid[99][97] = true;
    solid[99][98] = true;
    markReserved(95, 94, 101, 101);
    inspectables.push({
        x: 97, y: 99, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    }, {
        x: 98, y: 99, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    });
    // Market Place Outdoor Stalls cleanly on the warm cobbled pedestrian plaza (well off Church St tarmac!)
    putO(92, 95, 'stall_veg');
    putO(93, 95, 'stall_veg');
    putO(101, 100, 'stall_bakery');
    putO(102, 100, 'stall_bakery');
    putO(101, 103, 'stall_craft');
    putO(102, 103, 'stall_craft');
    // William Webb Ellis Bronze Statue (EXACT OSM location: opposite Webb Ellis Museum, generous cobbled plinth!)
    clearRect(68, 148, 74, 153, 'cobble_warm', true);
    heroProps.push({ id: 'webb_ellis_statue', kind: 'webb_ellis_statue', x: 70, y: 149, w: 2, h: 2 });
    solid[150][70] = true;
    solid[150][71] = true;
    inspectables.push({
        x: 70, y: 150, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    }, {
        x: 71, y: 150, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    });
    // =========================================================
    // 8. AUTO-POPULATE REAL WARWICKSHIRE HOUSES ON ACTUAL OPENSTREETMAP BUILDING FOOTPRINTS!
    // (Uses all 1,002 real OSM building boxes while strictly avoiding every road, park,
    // roundabout, and shop doorway apron!)
    // =========================================================
    const houseOcc = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => reserved[y][x] || roadMask[y][x] || parkMask[y][x] || solid[y][x]));
    let houseCount = 0;
    // Sort OSM buildings cleanly top-to-bottom, left-to-right for tidy terrace alignment
    const sortedOsmBoxes = [...OSM_BUILDING_BOXES].sort((a, b) => Math.floor(a[1] / 6) - Math.floor(b[1] / 6) || a[0] - b[0]);
    for (const [bx, by, bw, bh] of sortedOsmBoxes) {
        const cx = bx + bw / 2;
        const cy = by + bh / 2;
        // Choose authentic Warwickshire house architecture based on Rugby district & OSM building proportions!
        let kind = 'house_victorian_terrace';
        const hash = Math.abs(Math.floor(cx * 7 + cy * 13)) % 10;
        if (cx > 140 && cy < 130) {
            // Railway Terrace, Bath St, Murray Rd, Craven Rd -> classic 1850s Victorian red-brick terraces!
            kind = hash < 7 ? 'house_victorian_terrace' : hash < 9 ? 'house_georgian_townhouse' : 'house_edwardian_cottage';
        }
        else if (cx < 62 && cy > 130) {
            // Bilton Rd, Lawford Rd, Firs Way, Merttens Drive -> Edwardian cottages & terraces!
            kind = hash < 5 ? 'house_edwardian_cottage' : hash < 8 ? 'house_victorian_terrace' : 'house_georgian_townhouse';
        }
        else if (cx >= 75 && cx <= 150 && cy >= 55 && cy <= 150) {
            // Historic Town Centre (Sheep St, High St, Regent St, Albert St, Church Walk) -> Georgian townhouses & terraces!
            kind = hash < 6 ? 'house_georgian_townhouse' : 'house_victorian_terrace';
        }
        else if (cy > 165 && cx >= 110 && cx <= 165) {
            // Horton Crescent / Rugby School environs -> Stately Georgian townhouses & Edwardian villas!
            kind = hash < 5 ? 'house_georgian_townhouse' : 'house_edwardian_cottage';
        }
        else {
            // Oliver St, Westway, Park Rd, Kew Rd, Holbrook Ave, Moultrie Rd, Earl St
            kind = hash < 5 ? 'house_victorian_terrace' : hash < 8 ? 'house_edwardian_cottage' : 'house_georgian_townhouse';
        }
        const hw = kind === 'house_victorian_terrace' ? 5 : 4;
        const hh = 4;
        const hx = Math.round(cx - hw / 2);
        const hy = Math.round(cy - hh / 2);
        if (hx < 4 || hy < 4 || hx + hw > w - 4 || hy + hh > h - 4)
            continue;
        // Require footprint clear of roads, parks, landmarks & previously placed houses!
        let free = true;
        for (let y = hy; y < hy + hh && free; y++) {
            for (let x = hx; x < hx + hw; x++) {
                if (houseOcc[y][x]) {
                    free = false;
                    break;
                }
            }
        }
        if (!free)
            continue;
        houseCount++;
        const isTownPaved = ground[hy + hh - 1][hx + 1] === 'pavement';
        placeBuilding({
            id: `osm_house_${houseCount}`,
            spriteKey: kind,
            x: hx,
            y: hy,
            w: hw,
            h: hh,
            doorX: hx + Math.floor(hw / 2),
            signText: 'RUGBY RESIDENCE',
            signBg: '#334155',
            signFg: '#ffffff',
            groundUnder: isTownPaved ? 'pavement' : 'grass',
            hideSign: true,
            extraHeadroomPx: kind === 'house_georgian_townhouse' ? 52 : 34
        });
        // Mark footprint + 1-tile porch row below so neighboring roofs & front doors stay crisp!
        for (let y = hy; y < hy + hh; y++) {
            for (let x = hx; x < hx + hw; x++) {
                houseOcc[y][x] = true;
            }
        }
        for (let x = hx; x < hx + hw; x++) {
            if (hy + hh < h - 3)
                houseOcc[hy + hh][x] = true;
        }
    }
    // =========================================================
    // 8b. REAL GOOGLE-MAPS-VERIFIED BRITISH ZEBRA CROSSINGS!
    // Computed before street furniture so zero props ever block a Zebra crossing!
    // =========================================================
    const crosswalkTargets = [
        [88, 52], // Evreux Way / Caldecott Park crossing
        [94, 72], // North Street / Rugby Central crossing
        [110, 96], // Church Street / Market Place & St Andrew's crossing
        [138, 107], // Church Street / St Andrew's Gardens crossing
        [182, 120], // Clifton Road crossing
        [211, 150], // Whitehall Road (B5414) / Lawrence Sheriff School crossing
        [146, 162], // Hillmorton Road (A428) / Moultrie Rd crossing
        [104, 154], // Lawrence Sheriff St / Barby Rd & The Close crossing
        [76, 147], // Lawrence Sheriff St / Webb Ellis Statue & Museum crossing
        [54, 114] // Corporation Street (A426) / Art Gallery crossing
    ];
    const crosswalks = [];
    for (const [tx, ty] of crosswalkTargets) {
        let bestDistSq = 1e9;
        let bestPt = [tx, ty];
        let bestAngle = 0;
        let bestW = 2.1;
        for (const r of OSM_ROADS) {
            if (r.kind !== 'trunk' && r.kind !== 'primary' && r.kind !== 'secondary')
                continue;
            for (let i = 1; i < r.points.length; i++) {
                const [x1, y1] = r.points[i - 1];
                const [x2, y2] = r.points[i];
                const dx = x2 - x1;
                const dy = y2 - y1;
                const lenSq = dx * dx + dy * dy;
                if (lenSq < 1e-4)
                    continue;
                const t = Math.max(0.15, Math.min(0.85, ((tx - x1) * dx + (ty - y1) * dy) / lenSq));
                const px = x1 + t * dx;
                const py = y1 + t * dy;
                const dSq = (tx - px) * (tx - px) + (ty - py) * (ty - py);
                if (dSq < bestDistSq) {
                    bestDistSq = dSq;
                    bestPt = [px, py];
                    bestAngle = Math.atan2(dy, dx);
                    bestW = r.widthTiles;
                }
            }
        }
        if (bestDistSq < 100) {
            crosswalks.push({ x: bestPt[0], y: bestPt[1], angle: bestAngle, widthTiles: bestW });
        }
    }
    // =========================================================
    // 9. LUSH ENGLISH STREETSCAPE, GARDENS, CHURCHYARD & HERITAGE PLAQUE!
    // (Strictly clear of every motor road kerb, roundabout, crosswalk, and doorway!)
    // =========================================================
    const doorCoords = Object.values(OVERWORLD_DOORS).map((d) => [d.overworldX, d.overworldY]);
    const motorRoads = OSM_ROADS.filter((r) => r.kind !== 'pedestrian' && r.kind !== 'park_path');
    const clearanceFromMotorRoads = (tx, ty) => {
        let minClear = 999;
        const px = tx + 0.5;
        const py = ty + 0.5;
        for (const r of motorRoads) {
            const halfW = r.widthTiles * 0.5;
            for (let i = 1; i < r.points.length; i++) {
                const [x1, y1] = r.points[i - 1];
                const [x2, y2] = r.points[i];
                const dx = x2 - x1;
                const dy = y2 - y1;
                const lenSq = dx * dx + dy * dy;
                const t = lenSq > 1e-4 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq)) : 0;
                const dist = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)) - halfW;
                if (dist < minClear)
                    minClear = dist;
            }
        }
        return minClear;
    };
    const isClearProp = (x, y, roadMargin = 1.15) => x > 3 && y > 3 && x < w - 4 && y < h - 4 &&
        !solid[y][x] && !overlay[y][x] && !roadMask[y][x] &&
        ground[y][x] !== 'water' &&
        ground[y][x] !== 'pitch_grass' &&
        ground[y][x] !== 'pitch_line_h' &&
        ground[y][x] !== 'pitch_line_v' &&
        ground[y][x] !== 'pitch_center' &&
        Math.hypot(x - 97, y - 101) >= 2.2 &&
        !doorCoords.some(([dx, dy]) => Math.hypot(x - dx, y - dy) < 2.6) &&
        !crosswalks.some((cw) => Math.hypot(x - cw.x, y - cw.y) < 3.4) &&
        !OSM_ROUNDABOUTS.some((rb) => Math.hypot(x - rb.cx, y - rb.cy) <= rb.outerRadius + 1.6) &&
        clearanceFromMotorRoads(x, y) >= roadMargin;
    // --- 9A. ST ANDREW'S CHURCHYARD LANDSCAPING (Historic gravestones, wildflowers, oaks & benches!) ---
    for (let y = 100; y <= 111; y++) {
        for (let x = 106; x <= 120; x++) {
            if (ground[y][x] === 'grass' && !solid[y][x] && !overlay[y][x] && ((x * 7 + y * 13) % 5 === 0)) {
                ground[y][x] = 'grass_flower';
            }
        }
    }
    for (const [gx, gy] of [[107, 102], [107, 105], [107, 108], [119, 103], [119, 106], [116, 109], [110, 109]]) {
        if (isClearProp(gx, gy, 1.0))
            putO(gx, gy, 'gravestone');
    }
    for (const [tx, ty] of [[106, 101], [106, 110], [120, 101], [120, 110]]) {
        if (isClearProp(tx, ty, 1.35))
            putO(tx, ty, 'tree_oak');
    }
    for (const [bx, by] of [[111, 110], [115, 110]]) {
        if (isClearProp(bx, by, 1.1))
            putO(bx, by, 'bench');
    }
    for (const [px, py] of [[111, 108], [115, 108]]) {
        if (isClearProp(px, py, 1.1))
            putO(px, py, 'planter');
    }
    // --- 9B. WEBB ELLIS STATUE & RUGBY SCHOOL LAWN (Blooming wildflowers, stately oaks, benches & planters!) ---
    for (let y = 148; y <= 162; y++) {
        for (let x = 66; x <= 104; x++) {
            if (ground[y][x] === 'grass' && !solid[y][x] && !overlay[y][x] && ((x * 11 + y * 5) % 4 === 0)) {
                ground[y][x] = 'grass_flower';
            }
        }
    }
    for (const [tx, ty] of [[66, 152], [75, 152], [90, 158], [97, 156], [73, 158], [94, 162]]) {
        if (isClearProp(tx, ty, 1.45))
            putO(tx, ty, 'tree_oak');
    }
    for (const [px, py] of [[68, 149], [73, 149], [68, 152], [73, 152], [77, 160], [88, 160]]) {
        if (isClearProp(px, py, 1.0))
            putO(px, py, 'planter');
    }
    for (const [bx, by] of [[69, 153], [73, 153], [80, 154], [86, 154]]) {
        if (isClearProp(bx, by, 1.0))
            putO(bx, by, 'bench');
    }
    // --- 9C. HISTORIC TOWN CENTRE STREET FURNITURE (Victorian Lamps, Stone Planters, Benches, K6 Phoneboxes & Postboxes!) ---
    for (const [lx, ly] of [
        [95, 92], [102, 92], [95, 100], [102, 100],
        [92, 72], [118, 72], [118, 86], [132, 86],
        [94, 120], [94, 134], [83, 122], [83, 136],
        [122, 104], [140, 108], [67, 134], [74, 152],
        [104, 88], [110, 88], [107, 114], [126, 114], [86, 98]
    ]) {
        if (isClearProp(lx, ly, 1.15))
            putO(lx, ly, 'lamp_post');
    }
    for (const [px, py] of [
        [94, 98], [100, 96], [104, 92], [106, 86], [112, 86],
        [92, 112], [97, 118], [88, 120], [82, 130], [98, 134],
        [62, 134], [71, 134], [124, 116], [132, 116], [114, 78], [124, 78]
    ]) {
        if (isClearProp(px, py, 1.15))
            putO(px, py, 'planter');
    }
    for (const [bx, by] of [
        [97, 104], [102, 104], [106, 90], [91, 104], [128, 118], [136, 118], [66, 132]
    ]) {
        if (isClearProp(bx, by, 1.15))
            putO(bx, by, 'bench');
    }
    for (const [rx, ry] of [[92, 92], [119, 80], [91, 132], [68, 142]]) {
        if (isClearProp(rx, ry, 1.15))
            putO(rx, ry, 'postbox');
    }
    for (const [kx, ky] of [[96, 108], [117, 74], [61, 132]]) {
        if (isClearProp(kx, ky, 1.15))
            putO(kx, ky, 'phonebox');
    }
    // --- 9D. PROCEDURAL PARK GROVES, WILDFLOWERS & WIDE-PAVEMENT PLANTERS ---
    // Keep generous spacing so every walkway stays spacious while removing bare stretches!
    const placedGroves = [];
    for (let y = 6; y < h - 6; y += 2) {
        for (let x = 6; x < w - 6; x += 2) {
            const g = ground[y][x];
            const hVal = Math.abs((x * 37 + y * 53) ^ (x * 13)) % 100;
            if (g === 'grass' && !solid[y][x] && !overlay[y][x]) {
                // Scatter wildflowers across Warwickshire lawns & parks
                if (hVal < 11) {
                    ground[y][x] = 'grass_flower';
                }
                else if (hVal >= 11 && hVal < 23 &&
                    isClearProp(x, y, 1.65) &&
                    !placedGroves.some(([px, py]) => Math.hypot(x - px, y - py) < 5.2)) {
                    putO(x, y, 'tree_oak');
                    placedGroves.push([x, y]);
                }
            }
            else if (g === 'pavement' &&
                x >= 60 && x <= 148 && y >= 54 && y <= 142 &&
                hVal < 9 &&
                isClearProp(x, y, 1.45) &&
                !placedGroves.some(([px, py]) => Math.hypot(x - px, y - py) < 7.5)) {
                putO(x, y, hVal < 5 ? 'planter' : 'lamp_post');
                placedGroves.push([x, y]);
            }
        }
    }
    // Blue Heritage Plaque: Sir Norman Lockyer (Sheep Street!)
    if (isClearProp(84, 126, 1.0)) {
        putO(84, 126, 'plaque_post');
        inspectables.push({
            x: 84, y: 126, title: 'Blue Plaque: Sir Norman Lockyer',
            lines: [
                'Born on Sheep Street, Rugby in 1836! Sir Norman Lockyer co-discovered HELIUM in the Sun’s spectrum and founded the journal Nature!'
            ],
            plaqueId: 'norman_lockyer'
        });
    }
    // =========================================================
    // 10. LIVELY RUGBY TOWNSFOLK, RESIDENTS & TRADERS (NPCs — safely snapped to walkable tiles!)
    // =========================================================
    const rawNpcs = [
        {
            id: 'market_veg_trader',
            name: 'FARMER GEORGE',
            role: 'Market Stallholder',
            sprite: 'trader',
            x: 92, y: 94, dir: 'down',
            dialogue: [
                'Fresh Warwickshire strawberries & greens! Rugby Outdoor Market is buzzing every Friday & Saturday!',
                'Want a fresh punnet for your walk around town?'
            ],
            shopId: 'market_veg',
            shopName: 'OUTDOOR MARKET',
            shopItems: [
                { itemId: 'market_berries', price: 4 },
                { itemId: 'wild_honey', price: 9 }
            ]
        },
        {
            id: 'market_baker',
            name: 'ROSIE',
            role: 'Market Baker',
            sprite: 'barista',
            x: 101, y: 99, dir: 'down',
            dialogue: ['Warm croissants & Warwickshire bakes straight from the Market Place ovens!'],
            shopId: 'market_bake',
            shopName: 'MARKET BAKERY',
            shopItems: [
                { itemId: 'revel_sourdough', price: 4 },
                { itemId: 'hideout_cake', price: 5 }
            ]
        },
        {
            id: 'town_welcomer',
            name: 'GUIDE AMELIA',
            role: 'Rugby Town Guide',
            sprite: 'townsperson_a',
            x: 95, y: 101, dir: 'right',
            dialogue: [
                'Welcome to true OpenStreetMap-mapped RUGBY TOWN CENTRE (CV21)! Right behind you stands our 1887 Jubilee Clock Tower!',
                'Every curved road, diagonal street, roundabout, park, and residential terrace is compiled directly from real OpenStreetMap coordinates!',
                'Hold SHIFT to jog (or grab Turbo Brogues at Sheep St Cobblers!), and press M anytime to see the live OSM Town Map!'
            ]
        },
        {
            id: 'high_st_stroller',
            name: 'JACK',
            sprite: 'townsperson_b',
            x: 92, y: 129, dir: 'right',
            wanderRadius: 2,
            dialogue: [
                'This is High Street! Hunt’s Bookshop and Rare Finds are on the east side, Café Vin Cinq just south!',
                'Follow High Street down to Lawrence Sheriff Street and you’ll reach Rugby School & The Close!'
            ]
        },
        {
            id: 'sheep_st_local',
            name: 'CHARLOTTE',
            sprite: 'walker',
            x: 84, y: 129, dir: 'left',
            wanderRadius: 2,
            dialogue: [
                'Sheep Street curves gently south-southwest just west of High Street — home to The Bull, Sheep Street Cobblers, and Sir Norman Lockyer’s blue plaque!'
            ]
        },
        {
            id: 'regent_st_shopper',
            name: 'HARRY',
            sprite: 'artist',
            x: 121, y: 74, dir: 'left',
            wanderRadius: 2,
            dialogue: [
                'You’re on Regent Street! Bacco Lounge and Sass are right here, with Bank Street (Wild & Free), Henry Street (Rugby Theatre), and Castle Street (The Rupert Brooke) branching east!'
            ]
        },
        {
            id: 'church_st_walker',
            name: 'MARGARET',
            sprite: 'townsperson_a',
            x: 118, y: 109, dir: 'down',
            dialogue: [
                'Right beside you is St Andrew’s Parish Church, with St Andrew’s Gardens stretching east along Church Street!',
                'Follow Church Street east into Clifton Road and it curves straight into the Whitehall Road (B5414) roundabout!'
            ]
        },
        {
            id: 'school_student',
            name: 'THEO',
            sprite: 'student',
            x: 89, y: 184, dir: 'left',
            wanderRadius: 3,
            dialogue: [
                'You’re standing on THE CLOSE — the exact field where William Webb Ellis picked up the ball and ran in 1823!',
                'East past Barby Road and Horton Crescent lies Caldecott’s Piece — watch out for wild critters in the tall grass!'
            ]
        },
        {
            id: 'park_ranger',
            name: 'RANGER BEN',
            sprite: 'walker',
            x: 96, y: 16, dir: 'down',
            dialogue: [
                'Welcome to Caldecott Park! Walk through the tall grass meadows to encounter wild Warwickshire critters!',
                'Behind me is the Victorian Bandstand, right where it stands on OpenStreetMap!'
            ]
        },
        {
            id: 'museum_fan',
            name: 'NINA',
            sprite: 'student',
            x: 64, y: 133, dir: 'up',
            dialogue: [
                'North is Rugby Art Gallery & Museum (free critter healing inside!).',
                'Just south is the Webb Ellis Rugby Football Museum — directly across Lawrence Sheriff St from the bronze statue!'
            ]
        },
        {
            id: 'gyratory_cyclist',
            name: 'CALLUM',
            sprite: 'walker',
            x: 68, y: 49, dir: 'left',
            dialogue: [
                'This is the big Corporation Street / Newbold Road / Oliver Street / Evreux Way Roundabout!',
                'Follow Corporation Street south and it sweeps smoothly down to Lawford Road, Bilton Road, and Rüsselsheim Way!'
            ]
        },
        {
            id: 'railway_terrace_resident',
            name: 'EVELYN',
            sprite: 'townsperson_a',
            x: 164, y: 74, dir: 'left',
            dialogue: [
                'Good morning from Railway Terrace! Between here, Bath Street, and Murray Road sit Rugby’s classic Victorian red-brick terraced streets!',
                'Head south and east along Clifton Road to reach the Whitehall Road (B5414) roundabout!'
            ]
        },
        {
            id: 'clock_tower_photographer',
            name: 'OLIVER',
            sprite: 'artist',
            x: 100, y: 103, dir: 'up',
            wanderRadius: 2,
            dialogue: [
                'Trying to get the perfect morning shot of the 1887 Jubilee Clock Tower with the Market Place cobbles!',
                'Try toggling the Atmosphere button at the top — Golden Hour and Dusk make the Victorian lanterns glow!'
            ]
        },
        {
            id: 'churchyard_historian',
            name: 'CLARA',
            sprite: 'townsperson_a',
            x: 112, y: 109, dir: 'up',
            wanderRadius: 2,
            dialogue: [
                'St Andrew’s Church spire towers over Rugby — parts of this parish church date back to the 13th century, restored by William Butterfield!'
            ]
        },
        {
            id: 'webb_ellis_fan',
            name: 'LIAM',
            sprite: 'student',
            x: 74, y: 151, dir: 'left',
            wanderRadius: 2,
            dialogue: [
                'Every rugby fan in the world makes the pilgrimage to William Webb Ellis’s bronze statue right here outside Rugby School!'
            ]
        },
        {
            id: 'bank_st_coffee_lover',
            name: 'SOPHIE',
            sprite: 'barista',
            x: 129, y: 76, dir: 'down',
            wanderRadius: 2,
            dialogue: [
                'Bank Street and Regent Street are Rugby’s Independent Quarter — brilliant cafés, boutiques, and Rugby Theatre right around the corner!'
            ]
        },
        {
            id: 'mall_shopper',
            name: 'DAVID',
            sprite: 'townsperson_b',
            x: 84, y: 84, dir: 'right',
            wanderRadius: 2,
            dialogue: [
                'Just ducked out of Rugby Central shopping centre! You can walk right inside and visit the shops!'
            ]
        },
        {
            id: 'gardens_reader',
            name: 'HANNAH',
            sprite: 'walker',
            x: 132, y: 118, dir: 'right',
            wanderRadius: 2,
            dialogue: [
                'St Andrew’s Gardens is so peaceful — butterflies love the wildflowers here on a sunny Warwickshire afternoon!'
            ]
        },
        {
            id: 'pond_feeder',
            name: 'ARTHUR',
            sprite: 'townsperson_b',
            x: 88, y: 27, dir: 'up',
            wanderRadius: 2,
            dialogue: [
                'Look at the mallard ducks gliding past the lily pads on Caldecott Park pond! Best spot in Rugby to unwind.'
            ]
        },
        {
            id: 'little_church_patron',
            name: 'MAYA',
            sprite: 'townsperson_a',
            x: 108, y: 136, dir: 'up',
            wanderRadius: 2,
            dialogue: [
                'The Merchants Inn on Little Church Street is a local favourite — cozy Tudor timber framing and friendly banter inside!'
            ]
        },
        {
            id: 'clifton_rd_commuter',
            name: 'SAM',
            sprite: 'walker',
            x: 176, y: 124, dir: 'left',
            wanderRadius: 2,
            dialogue: [
                'Walking down Clifton Road past Lawrence Sheriff School — just a short stroll into Market Place from here!'
            ]
        },
        {
            id: 'rugby_school_prefect',
            name: 'ELEANOR',
            sprite: 'student',
            x: 83, y: 162, dir: 'down',
            wanderRadius: 2,
            dialogue: [
                'Welcome to Rugby School! Founded in 1567 — step through the historic gatehouse arch behind me to explore the courtyard!'
            ]
        }
    ];
    // Ensure every NPC lands on a guaranteed walkable non-door tile!
    const doorKeys = new Set(Object.values(OVERWORLD_DOORS).map((d) => `${d.overworldX},${d.overworldY}`));
    for (const n of rawNpcs) {
        let bx = n.x;
        let by = n.y;
        if (solid[by][bx] || doorKeys.has(`${bx},${by}`)) {
            outer: for (let rad = 1; rad <= 8; rad++) {
                for (let dy = -rad; dy <= rad; dy++) {
                    for (let dx = -rad; dx <= rad; dx++) {
                        const tx = n.x + dx;
                        const ty = n.y + dy;
                        if (tx > 3 && ty > 3 && tx < w - 4 && ty < h - 4 && !solid[ty][tx] && !doorKeys.has(`${tx},${ty}`)) {
                            bx = tx;
                            by = ty;
                            break outer;
                        }
                    }
                }
            }
        }
        npcs.push({ ...n, x: bx, y: by });
    }
    // =========================================================
    // 11. REAL OPENSTREETMAP AREA & STREET ZONES!
    // =========================================================
    const zones = [
        { name: 'CALDECOTT PARK', subtitle: 'Victorian Bandstand & Wildflower Meadows', x: 76, y: 3, w: 48, h: 42, music: 'park' },
        { name: 'NW ROUNDABOUT', subtitle: 'Corporation St • Newbold Rd • Evreux Way', x: 54, y: 36, w: 17, h: 17, music: 'overworld' },
        { name: 'CLIFTON RD ROUNDABOUT', subtitle: 'Clifton Rd • Murray Rd • Whitehall B5414', x: 205, y: 121, w: 17, h: 17, music: 'overworld' },
        { name: 'HILLMORTON ROUNDABOUT', subtitle: 'Hillmorton Rd A428 • Whitehall B5414', x: 200, y: 165, w: 17, h: 17, music: 'overworld' },
        { name: 'OLIVER ST & NEWBOLD RD', subtitle: 'West Rugby Victorian Terraces', x: 4, y: 4, w: 56, h: 66, music: 'overworld' },
        { name: 'CORPORATION STREET', subtitle: 'Western Ring Road (A426 / A428)', x: 44, y: 54, w: 22, h: 86, music: 'overworld' },
        { name: 'LAWFORD & BILTON RD', subtitle: 'Rüsselsheim Way & West Terraces', x: 4, y: 128, w: 58, h: 52, music: 'overworld' },
        { name: 'EVREUX WAY & NORTH ST', subtitle: 'The Courthouse • Towards Market Place', x: 70, y: 45, w: 34, h: 24, music: 'overworld' },
        { name: 'RUGBY CENTRAL', subtitle: 'Market Mall Shopping Centre', x: 58, y: 67, w: 36, h: 20, music: 'overworld' },
        { name: 'MARKET PLACE', subtitle: '1887 Jubilee Clock Tower • CV21', x: 89, y: 86, w: 18, h: 22, music: 'overworld' },
        { name: 'REGENT STREET', subtitle: 'Independent Quarter (North–South)', x: 108, y: 50, w: 17, h: 46, music: 'overworld' },
        { name: 'BANK, HENRY & CASTLE ST', subtitle: 'Rugby Theatre & Independent Quarter', x: 124, y: 54, w: 28, h: 46, music: 'overworld' },
        { name: 'RAILWAY TERRACE & MURRAY RD', subtitle: '1850s Victorian Terraced Grid', x: 152, y: 4, w: 84, h: 116, music: 'overworld' },
        { name: 'CHURCH STREET', subtitle: "St Andrew's Parish Church", x: 106, y: 97, w: 48, h: 16, music: 'overworld' },
        { name: "ST ANDREW'S GARDENS", subtitle: 'Church Street Parish Park', x: 122, y: 111, w: 34, h: 20, music: 'park' },
        { name: 'CLIFTON RD & LAWRENCE SHERIFF SCHOOL', subtitle: 'Whitehall Rd (B5414) Corridor', x: 156, y: 118, w: 50, h: 50, music: 'overworld' },
        { name: 'HIGH STREET', subtitle: 'Historic Pedestrian Shopping Spine', x: 90, y: 108, w: 14, h: 38, music: 'overworld' },
        { name: 'SHEEP STREET & DRURY LANE', subtitle: 'Historic Pubs & Georgian Homes', x: 74, y: 106, w: 16, h: 40, music: 'overworld' },
        { name: 'LITTLE CHURCH STREET', subtitle: 'The Merchants Inn', x: 104, y: 112, w: 14, h: 34, music: 'overworld' },
        { name: 'LITTLE ELBOROW & ST MATTHEW ST', subtitle: 'Art Gallery & Webb Ellis Museum', x: 56, y: 120, w: 19, h: 26, music: 'overworld' },
        { name: 'LAWRENCE SHERIFF & HILLMORTON RD', subtitle: 'A426 / A428 Southern Arterial', x: 60, y: 145, w: 142, h: 16, music: 'overworld' },
        { name: 'RUGBY SCHOOL & THE CLOSE', subtitle: 'Birthplace of Rugby (1823)', x: 64, y: 156, w: 48, h: 70, music: 'park' },
        { name: 'HORTON CRESCENT & BARBY RD', subtitle: 'Georgian & Edwardian Villas', x: 112, y: 164, w: 52, h: 62, music: 'overworld' },
        { name: "CALDECOTT'S PIECE", subtitle: 'Wildflower Meadow & Critters', x: 164, y: 184, w: 40, h: 42, music: 'park' }
    ];
    return {
        id: 'overworld',
        name: 'RUGBY TOWN CENTRE',
        subtitle: 'Warwickshire • CV21',
        width: w,
        height: h,
        music: 'overworld',
        isOutdoor: true,
        ground,
        overlay,
        solid,
        warps,
        npcs,
        inspectables,
        signs,
        heroProps,
        buildings,
        roundabouts: OSM_ROUNDABOUTS,
        vectorRoads: OSM_ROADS,
        parkPolygons: OSM_PARKS,
        osmBuildingBoxes: OSM_BUILDING_BOXES,
        crosswalks,
        zones
    };
}
