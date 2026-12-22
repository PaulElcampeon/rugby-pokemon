import { TILE_SIZE } from './pixelArt.js';
const ROAD_SET = new Set(['asphalt', 'asphalt_dash_h', 'asphalt_dash_v', 'zebra_h', 'zebra_v']);
const WALKWAY_SET = new Set(['pavement', 'cobble', 'cobble_warm']);
const GRASS_SET = new Set(['grass', 'grass_flower', 'tall_grass', 'pitch_grass', 'pitch_line_h', 'pitch_line_v', 'pitch_center']);
function hash2d(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
export function isRoadTile(t) {
    return t !== undefined && ROAD_SET.has(t);
}
export function isWalkwayTile(t) {
    return t !== undefined && WALKWAY_SET.has(t);
}
export function isGrassTile(t) {
    return t !== undefined && GRASS_SET.has(t);
}
// Renders seamless painterly base terrain + architectural kerbs, UK double-yellow lines,
// zebra crossings + tactile paving, organic grass-over-stone edges, feathered stone transitions,
// lush swaying tall grass, and the Caldecott Park duck pond!
export function drawOutdoorGroundTile(ctx, map, sprites, x, y, sx, sy, animClock) {
    const gt = map.ground[y][x];
    const grassTex = sprites.get('tile_grass');
    const cobbleWarmTex = sprites.get('tile_cobble_warm');
    const cobbleGreyTex = sprites.get('tile_cobble_grey');
    const pavementTex = sprites.get('tile_pavement');
    const asphaltTex = sprites.get('tile_asphalt');
    const tx = (x & 3) * 32;
    const ty = (y & 3) * 32;
    const drawTex = (img, fallbackColor) => {
        if (img) {
            ctx.drawImage(img, tx, ty, 32, 32, sx, sy, 32, 32);
        }
        else {
            ctx.fillStyle = fallbackColor;
            ctx.fillRect(sx, sy, 32, 32);
        }
    };
    // 1. Base Painterly Surface
    if (gt === 'grass' || gt === 'grass_flower' || gt === 'tall_grass') {
        drawTex(grassTex, '#5cb85c');
        if (gt === 'grass_flower') {
            drawMeadowFlowers(ctx, x, y, sx, sy, animClock);
        }
        else if (gt === 'tall_grass') {
            drawOrganicTallGrass(ctx, map, x, y, sx, sy, animClock);
        }
        return true;
    }
    if (gt === 'pitch_grass' || gt === 'pitch_line_h' || gt === 'pitch_line_v' || gt === 'pitch_center') {
        drawTex(grassTex, '#45a849');
        // Subtle mowed alternating turf bands on The Close!
        ctx.fillStyle = x % 2 === 0 ? 'rgba(34, 197, 94, 0.16)' : 'rgba(21, 128, 61, 0.12)';
        ctx.fillRect(sx, sy, 32, 32);
        // Crisp chalk pitch markings
        if (gt === 'pitch_line_h') {
            ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
            ctx.fillRect(sx, sy + 14, 32, 4);
        }
        else if (gt === 'pitch_line_v') {
            ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
            ctx.fillRect(sx + 14, sy, 4, 32);
        }
        else if (gt === 'pitch_center') {
            ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
            ctx.fillRect(sx + 14, sy, 4, 32);
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(sx + 16, sy + 16, 10, 0, Math.PI * 2);
            ctx.stroke();
        }
        return true;
    }
    if (gt === 'cobble_warm') {
        drawTex(cobbleWarmTex, '#d2c0a5');
        return true;
    }
    if (gt === 'cobble') {
        drawTex(cobbleGreyTex, '#9a968e');
        return true;
    }
    if (gt === 'pavement') {
        drawTex(pavementTex, '#cfcbc2');
        // Subtle buff blister tactile paving right at Zebra Crossing curbs!
        const up = map.ground[y - 1]?.[x];
        const dn = map.ground[y + 1]?.[x];
        if (up === 'zebra_h' || dn === 'zebra_h') {
            const py = up === 'zebra_h' ? sy + 3 : sy + 20;
            ctx.fillStyle = '#dec99b';
            ctx.fillRect(sx + 2, py, 28, 9);
            ctx.fillStyle = '#b89f6d';
            for (let bx = sx + 5; bx < sx + 29; bx += 5) {
                ctx.fillRect(bx, py + 2, 2, 2);
                ctx.fillRect(bx, py + 6, 2, 2);
            }
        }
        return true;
    }
    if (isRoadTile(gt)) {
        drawTex(asphaltTex, '#3d434f');
        // Subtle weathered road wheel-track patina
        const upIsRoad = isRoadTile(map.ground[y - 1]?.[x]);
        const dnIsRoad = isRoadTile(map.ground[y + 1]?.[x]);
        const ltIsRoad = isRoadTile(map.ground[y]?.[x - 1]);
        const rtIsRoad = isRoadTile(map.ground[y]?.[x + 1]);
        if (upIsRoad && dnIsRoad && !ltIsRoad) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
            ctx.fillRect(sx + 10, sy, 12, 32);
        }
        // Authentic UK Road Markings
        if (gt === 'asphalt_dash_h' && !(upIsRoad && dnIsRoad && ltIsRoad && rtIsRoad)) {
            // Stop dashes cleanly right before zebra crossings!
            const nearZebra = map.ground[y]?.[x - 1] === 'zebra_h' || map.ground[y]?.[x + 1] === 'zebra_h';
            if (!nearZebra) {
                ctx.fillStyle = 'rgba(241, 245, 249, 0.82)';
                ctx.fillRect(sx + 5, sy + 14, 18, 3);
            }
        }
        else if (gt === 'asphalt_dash_v') {
            const nearHoriz = map.ground[y - 1]?.[x] === 'asphalt_dash_h' || map.ground[y + 1]?.[x] === 'asphalt_dash_h';
            if (!nearHoriz) {
                ctx.fillStyle = 'rgba(241, 245, 249, 0.82)';
                ctx.fillRect(sx + 14, sy + 5, 3, 18);
            }
        }
        else if (gt === 'zebra_h') {
            // Crisp slightly-weathered British Zebra Crossing stripes!
            ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
            ctx.fillRect(sx + 3, sy + 3, 26, 6);
            ctx.fillRect(sx + 3, sy + 13, 26, 6);
            ctx.fillRect(sx + 3, sy + 23, 26, 6);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
            ctx.fillRect(sx + 3, sy + 8, 26, 1);
            ctx.fillRect(sx + 3, sy + 18, 26, 1);
            ctx.fillRect(sx + 3, sy + 28, 26, 1);
        }
        else if (gt === 'zebra_v') {
            ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
            ctx.fillRect(sx + 3, sy + 3, 6, 26);
            ctx.fillRect(sx + 13, sy + 3, 6, 26);
            ctx.fillRect(sx + 23, sy + 3, 6, 26);
        }
        return true;
    }
    if (gt === 'water') {
        drawParkPondTile(ctx, map, x, y, sx, sy, animClock);
        return true;
    }
    return false;
}
// Pass 2: Seamless Edge Transitions, Raised Stone Kerbs, Double-Yellow UK Lines,
// Organic Grass Overhangs & Soft Stone Borders!
export function drawTerrainTransitions(ctx, map, sprites, x, y, sx, sy) {
    const gt = map.ground[y][x];
    const up = map.ground[y - 1]?.[x];
    const dn = map.ground[y + 1]?.[x];
    const lt = map.ground[y]?.[x - 1];
    const rt = map.ground[y]?.[x + 1];
    // =========================================================
    // A. ARCHITECTURAL STONE KERBS & UK DOUBLE-YELLOW LINES ON ROADS!
    // =========================================================
    if (isRoadTile(gt)) {
        // When smooth OSM vector roads are enabled, curved kerbs & markings are rendered cleanly by drawSmoothVectorRoads!
        if (map.vectorRoads && map.vectorRoads.length > 0)
            return;
        // Skip square kerbs/double-yellows on tiles covered by a smooth circular roundabout!
        if (map.roundabouts) {
            for (const rb of map.roundabouts) {
                const dx = x - rb.cx;
                const dy = y - rb.cy;
                if (dx * dx + dy * dy <= (rb.outerRadius + 0.15) * (rb.outerRadius + 0.15)) {
                    return;
                }
            }
        }
        const isZebra = gt === 'zebra_h' || gt === 'zebra_v';
        // North Kerb (where road meets pavement/walkway/grass above)
        if (up && !isRoadTile(up)) {
            ctx.fillStyle = '#ddd7cb'; // light chamfered Yorkstone kerbstone
            ctx.fillRect(sx, sy, 32, 4);
            ctx.fillStyle = '#b4ada0';
            ctx.fillRect(sx, sy + 4, 32, 2);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.34)'; // recessed road gutter shadow
            ctx.fillRect(sx, sy + 6, 32, 3);
            // Individual kerbstone joints
            ctx.fillStyle = 'rgba(71, 85, 105, 0.35)';
            ctx.fillRect(sx + 15, sy, 1, 6);
            ctx.fillRect(sx + 31, sy, 1, 6);
            // Periodic British cast-iron storm drain grate!
            if (!isZebra && x % 9 === 3) {
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(sx + 8, sy + 5, 14, 5);
                ctx.fillStyle = '#475569';
                for (let gx = sx + 10; gx <= sx + 20; gx += 3)
                    ctx.fillRect(gx, sy + 6, 1, 3);
            }
            // Subtle British double-yellow edge lines!
            if (!isZebra) {
                ctx.fillStyle = 'rgba(234, 179, 8, 0.72)';
                ctx.fillRect(sx, sy + 10, 32, 1.5);
                ctx.fillRect(sx, sy + 13, 32, 1.5);
            }
        }
        // South Kerb
        if (dn && !isRoadTile(dn)) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
            ctx.fillRect(sx, sy + 24, 32, 3);
            ctx.fillStyle = '#c4beb2';
            ctx.fillRect(sx, sy + 27, 32, 2);
            ctx.fillStyle = '#e0dad0';
            ctx.fillRect(sx, sy + 29, 32, 3);
            ctx.fillStyle = 'rgba(71, 85, 105, 0.35)';
            ctx.fillRect(sx + 15, sy + 27, 1, 5);
            if (!isZebra) {
                ctx.fillStyle = 'rgba(234, 179, 8, 0.72)';
                ctx.fillRect(sx, sy + 18.5, 32, 1.5);
                ctx.fillRect(sx, sy + 21.5, 32, 1.5);
            }
        }
        // West Kerb (e.g. North Street!)
        if (lt && !isRoadTile(lt)) {
            ctx.fillStyle = '#ddd7cb';
            ctx.fillRect(sx, sy, 4, 32);
            ctx.fillStyle = '#b4ada0';
            ctx.fillRect(sx + 4, sy, 2, 32);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
            ctx.fillRect(sx + 6, sy, 3, 32);
            if (!isZebra) {
                ctx.fillStyle = 'rgba(234, 179, 8, 0.72)';
                ctx.fillRect(sx + 10, sy, 1.5, 32);
                ctx.fillRect(sx + 13, sy, 1.5, 32);
            }
        }
        // East Kerb
        if (rt && !isRoadTile(rt)) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
            ctx.fillRect(sx + 24, sy, 3, 32);
            ctx.fillStyle = '#c4beb2';
            ctx.fillRect(sx + 27, sy, 2, 32);
            ctx.fillStyle = '#e0dad0';
            ctx.fillRect(sx + 29, sy, 3, 32);
            if (!isZebra) {
                ctx.fillStyle = 'rgba(234, 179, 8, 0.72)';
                ctx.fillRect(sx + 18.5, sy, 1.5, 32);
                ctx.fillRect(sx + 21.5, sy, 1.5, 32);
            }
        }
        // Rounded Kerb Corner Fillets at Road T-Junctions!
        const ul = map.ground[y - 1]?.[x - 1];
        const ur = map.ground[y - 1]?.[x + 1];
        const dl = map.ground[y + 1]?.[x - 1];
        const dr = map.ground[y + 1]?.[x + 1];
        ctx.fillStyle = '#ddd7cb';
        if (up && isRoadTile(up) && lt && isRoadTile(lt) && ul && !isRoadTile(ul)) {
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + 9, sy);
            ctx.quadraticCurveTo(sx, sy, sx, sy + 9);
            ctx.fill();
        }
        if (up && isRoadTile(up) && rt && isRoadTile(rt) && ur && !isRoadTile(ur)) {
            ctx.beginPath();
            ctx.moveTo(sx + 32, sy);
            ctx.lineTo(sx + 23, sy);
            ctx.quadraticCurveTo(sx + 32, sy, sx + 32, sy + 9);
            ctx.fill();
        }
        if (dn && isRoadTile(dn) && lt && isRoadTile(lt) && dl && !isRoadTile(dl)) {
            ctx.beginPath();
            ctx.moveTo(sx, sy + 32);
            ctx.lineTo(sx + 9, sy + 32);
            ctx.quadraticCurveTo(sx, sy + 32, sx, sy + 23);
            ctx.fill();
        }
        if (dn && isRoadTile(dn) && rt && isRoadTile(rt) && dr && !isRoadTile(dr)) {
            ctx.beginPath();
            ctx.moveTo(sx + 32, sy + 32);
            ctx.lineTo(sx + 23, sy + 32);
            ctx.quadraticCurveTo(sx + 32, sy + 32, sx + 32, sy + 23);
            ctx.fill();
        }
        return;
    }
    // =========================================================
    // B. SEAMLESS WALKWAY BLENDING (COBBLE WARM <-> COBBLE GREY <-> PAVEMENT!)
    // =========================================================
    if (isWalkwayTile(gt)) {
        const drawStoneSeam = (side, neighbor) => {
            if (!neighbor || neighbor === gt || !isWalkwayTile(neighbor))
                return;
            // Draw a soft feathered stone edging strip & gentle shadow bevel so surfaces blend harmoniously!
            if (side === 'n') {
                const g = ctx.createLinearGradient(sx, sy, sx, sy + 10);
                g.addColorStop(0, 'rgba(78, 72, 62, 0.30)');
                g.addColorStop(0.35, 'rgba(218, 210, 194, 0.55)');
                g.addColorStop(1, 'rgba(218, 210, 194, 0)');
                ctx.fillStyle = g;
                ctx.fillRect(sx, sy, 32, 10);
                ctx.fillStyle = 'rgba(235, 228, 215, 0.55)';
                ctx.fillRect(sx, sy, 32, 2);
            }
            else if (side === 's') {
                const g = ctx.createLinearGradient(sx, sy + 32, sx, sy + 22);
                g.addColorStop(0, 'rgba(78, 72, 62, 0.28)');
                g.addColorStop(0.35, 'rgba(218, 210, 194, 0.45)');
                g.addColorStop(1, 'rgba(218, 210, 194, 0)');
                ctx.fillStyle = g;
                ctx.fillRect(sx, sy + 22, 32, 10);
            }
            else if (side === 'w') {
                const g = ctx.createLinearGradient(sx, sy, sx + 10, sy);
                g.addColorStop(0, 'rgba(78, 72, 62, 0.30)');
                g.addColorStop(0.35, 'rgba(218, 210, 194, 0.55)');
                g.addColorStop(1, 'rgba(218, 210, 194, 0)');
                ctx.fillStyle = g;
                ctx.fillRect(sx, sy, 10, 32);
                ctx.fillStyle = 'rgba(235, 228, 215, 0.50)';
                ctx.fillRect(sx, sy, 2, 32);
            }
            else {
                const g = ctx.createLinearGradient(sx + 32, sy, sx + 22, sy);
                g.addColorStop(0, 'rgba(78, 72, 62, 0.28)');
                g.addColorStop(0.35, 'rgba(218, 210, 194, 0.45)');
                g.addColorStop(1, 'rgba(218, 210, 194, 0)');
                ctx.fillStyle = g;
                ctx.fillRect(sx + 22, sy, 10, 32);
            }
        };
        drawStoneSeam('n', up);
        drawStoneSeam('s', dn);
        drawStoneSeam('w', lt);
        drawStoneSeam('e', rt);
        // =========================================================
        // C. ORGANIC GRASS-OVER-STONE EDGE OVERHANGS! (Caldecott Park, Churchyard, Close)
        // =========================================================
        const drawGrassTuftEdge = (side, neighbor) => {
            if (!neighbor || !isGrassTile(neighbor))
                return;
            const seed = Math.floor(hash2d(x * 3, y * 5) * 100);
            if (side === 'n') {
                // Subtle earthy stone border
                ctx.fillStyle = 'rgba(74, 58, 38, 0.24)';
                ctx.fillRect(sx, sy, 32, 4);
                // Organic scalloped grass overhang tufts!
                for (let i = 0; i < 4; i++) {
                    const cx = sx + 4 + i * 8 + ((seed + i) % 3 - 1);
                    const r = 4.5 + ((seed + i * 7) % 3);
                    ctx.fillStyle = '#3b823c';
                    ctx.beginPath();
                    ctx.arc(cx, sy + 1, r, 0, Math.PI);
                    ctx.fill();
                    ctx.fillStyle = '#5cb85c';
                    ctx.beginPath();
                    ctx.arc(cx, sy, r - 1.5, 0, Math.PI);
                    ctx.fill();
                }
            }
            else if (side === 's') {
                ctx.fillStyle = 'rgba(74, 58, 38, 0.24)';
                ctx.fillRect(sx, sy + 28, 32, 4);
                for (let i = 0; i < 4; i++) {
                    const cx = sx + 4 + i * 8 + ((seed + i) % 3 - 1);
                    const r = 4.5 + ((seed + i * 5) % 3);
                    ctx.fillStyle = '#3b823c';
                    ctx.beginPath();
                    ctx.arc(cx, sy + 31, r, Math.PI, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#62bf5e';
                    ctx.beginPath();
                    ctx.arc(cx, sy + 32, r - 1.5, Math.PI, Math.PI * 2);
                    ctx.fill();
                }
            }
            else if (side === 'w') {
                ctx.fillStyle = 'rgba(74, 58, 38, 0.22)';
                ctx.fillRect(sx, sy, 4, 32);
                for (let i = 0; i < 4; i++) {
                    const cy = sy + 4 + i * 8;
                    const r = 4.5 + ((seed + i * 3) % 3);
                    ctx.fillStyle = '#3b823c';
                    ctx.beginPath();
                    ctx.arc(sx + 1, cy, r, -Math.PI / 2, Math.PI / 2);
                    ctx.fill();
                    ctx.fillStyle = '#5cb85c';
                    ctx.beginPath();
                    ctx.arc(sx, cy, r - 1.5, -Math.PI / 2, Math.PI / 2);
                    ctx.fill();
                }
            }
            else {
                ctx.fillStyle = 'rgba(74, 58, 38, 0.22)';
                ctx.fillRect(sx + 28, sy, 4, 32);
                for (let i = 0; i < 4; i++) {
                    const cy = sy + 4 + i * 8;
                    const r = 4.5 + ((seed + i * 9) % 3);
                    ctx.fillStyle = '#3b823c';
                    ctx.beginPath();
                    ctx.arc(sx + 31, cy, r, Math.PI / 2, Math.PI * 1.5);
                    ctx.fill();
                    ctx.fillStyle = '#5cb85c';
                    ctx.beginPath();
                    ctx.arc(sx + 32, cy, r - 1.5, Math.PI / 2, Math.PI * 1.5);
                    ctx.fill();
                }
            }
        };
        drawGrassTuftEdge('n', up);
        drawGrassTuftEdge('s', dn);
        drawGrassTuftEdge('w', lt);
        drawGrassTuftEdge('e', rt);
    }
    // Silence unused warning for future texture-blending extensions
    void sprites;
}
function drawMeadowFlowers(ctx, x, y, sx, sy, animClock) {
    const sway = Math.sin(animClock * 2.2 + x + y) * 1.2;
    const h = hash2d(x, y);
    const petals = h > 0.6 ? ['#ffffff', '#fef08a'] : h > 0.3 ? ['#f472b6', '#ffffff'] : ['#fbbf24', '#f43f5e'];
    const spots = [
        [8 + sway, 9, petals[0]],
        [22 - sway, 13, petals[1]],
        [13 + sway, 23, petals[1]],
        [25 - sway, 24, petals[0]]
    ];
    for (const [fx, fy, col] of spots) {
        ctx.fillStyle = '#2d7d36';
        ctx.fillRect(sx + fx, sy + fy + 2, 1.5, 4);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sx + fx + 0.5, sy + fy, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(sx + fx, sy + fy - 0.5, 1.5, 1.5);
    }
}
function drawOrganicTallGrass(ctx, map, x, y, sx, sy, animClock) {
    // Soft organic shady wildflower-meadow patch (blends naturally into meadow grass!)
    const upTall = map.ground[y - 1]?.[x] === 'tall_grass';
    const dnTall = map.ground[y + 1]?.[x] === 'tall_grass';
    const ltTall = map.ground[y]?.[x - 1] === 'tall_grass';
    const rtTall = map.ground[y]?.[x + 1] === 'tall_grass';
    const padL = ltTall ? 0 : 4;
    const padR = rtTall ? 0 : 4;
    const padT = upTall ? 0 : 4;
    const padB = dnTall ? 0 : 3;
    // Soft mossy meadow floor cushion
    ctx.fillStyle = 'rgba(22, 101, 52, 0.28)';
    ctx.beginPath();
    ctx.roundRect(sx + padL, sy + padT, 32 - padL - padR, 32 - padT - padB, 8);
    ctx.fill();
    const sway = Math.sin(animClock * 2.6 + x * 0.7 + y * 0.5) * 1.8;
    const seed = hash2d(x, y);
    // Layered lush swaying blades (varied organically per tile — zero rigid grid look!)
    for (let row = 0; row < 2; row++) {
        const baseY = sy + 14 + row * 14 - (row === 1 && !dnTall ? 2 : 0);
        for (let i = 0; i < 4; i++) {
            const bx = sx + 5 + i * 7 + ((seed * 13 + i * 3) % 3 - 1);
            if (bx < sx + padL + 1 || bx > sx + 30 - padR)
                continue;
            // Dark shadow blade
            ctx.strokeStyle = '#165b27';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(bx, baseY);
            ctx.quadraticCurveTo(bx - 1 + sway * 0.6, baseY - 6, bx - 2 + sway, baseY - 12);
            ctx.stroke();
            // Sunlit vibrant blade tip
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(bx + 2, baseY);
            ctx.quadraticCurveTo(bx + 2 + sway * 0.5, baseY - 5, bx + 3 + sway, baseY - 10);
            ctx.stroke();
        }
    }
    // Occasional tiny wild buttercup in tall grass!
    if (seed > 0.72) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(sx + 16 + sway * 0.5, sy + 14, 2.2, 0, Math.PI * 2);
        ctx.fill();
    }
}
function drawParkPondTile(ctx, map, x, y, sx, sy, animClock) {
    const upW = map.ground[y - 1]?.[x] === 'water';
    const dnW = map.ground[y + 1]?.[x] === 'water';
    const ltW = map.ground[y]?.[x - 1] === 'water';
    const rtW = map.ground[y]?.[x + 1] === 'water';
    // Rich Caldecott Park turquoise water gradient
    ctx.fillStyle = '#2580bd';
    ctx.fillRect(sx, sy, 32, 32);
    // Shallow sandy/pebble shoreline + lush grassy rounded corners where pond meets park grass!
    if (!upW) {
        ctx.fillStyle = '#5cb85c';
        ctx.fillRect(sx, sy, 32, 5);
        ctx.fillStyle = '#c4b189';
        ctx.fillRect(sx, sy + 4, 32, 4);
        ctx.fillStyle = '#60b8e6';
        ctx.fillRect(sx, sy + 8, 32, 5);
        // Natural shoreline pebbles
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(sx + 9, sy + 6, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a8a29e';
        ctx.beginPath();
        ctx.ellipse(sx + 23, sy + 6.5, 3, 2, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    if (!dnW) {
        ctx.fillStyle = '#60b8e6';
        ctx.fillRect(sx, sy + 20, 32, 4);
        ctx.fillStyle = '#c4b189';
        ctx.fillRect(sx, sy + 24, 32, 4);
        ctx.fillStyle = '#5cb85c';
        ctx.fillRect(sx, sy + 28, 32, 4);
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(sx + 13, sy + 26, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    if (!ltW) {
        ctx.fillStyle = '#5cb85c';
        ctx.fillRect(sx, sy, 5, 32);
        ctx.fillStyle = '#c4b189';
        ctx.fillRect(sx + 4, sy, 4, 32);
        ctx.fillStyle = '#60b8e6';
        ctx.fillRect(sx + 8, sy, 4, 32);
    }
    if (!rtW) {
        ctx.fillStyle = '#60b8e6';
        ctx.fillRect(sx + 20, sy, 4, 32);
        ctx.fillStyle = '#c4b189';
        ctx.fillRect(sx + 24, sy, 4, 32);
        ctx.fillStyle = '#5cb85c';
        ctx.fillRect(sx + 28, sy, 4, 32);
    }
    // Organic rounded grassy outer corners so the duck pond feels natural instead of boxy!
    ctx.fillStyle = '#5cb85c';
    if (!upW && !ltW) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 18, sy);
        ctx.quadraticCurveTo(sx + 4, sy + 4, sx, sy + 18);
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(sx + 10, sy + 10, 5, 3.5, -0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    if (!upW && !rtW) {
        ctx.beginPath();
        ctx.moveTo(sx + 32, sy);
        ctx.lineTo(sx + 14, sy);
        ctx.quadraticCurveTo(sx + 28, sy + 4, sx + 32, sy + 18);
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(sx + 22, sy + 10, 5, 3.5, 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    if (!dnW && !ltW) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + 32);
        ctx.lineTo(sx + 18, sy + 32);
        ctx.quadraticCurveTo(sx + 4, sy + 28, sx, sy + 14);
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(sx + 10, sy + 22, 5, 3.5, 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    if (!dnW && !rtW) {
        ctx.beginPath();
        ctx.moveTo(sx + 32, sy + 32);
        ctx.lineTo(sx + 14, sy + 32);
        ctx.quadraticCurveTo(sx + 28, sy + 28, sx + 32, sy + 14);
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(sx + 22, sy + 22, 5, 3.5, -0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    // Animated shimmering water ripples
    const wave = Math.sin(animClock * 2.4 + x * 0.9 + y * 1.1) * 3;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.fillRect(sx + 7 + wave, sy + 12, 10, 2);
    ctx.fillRect(sx + 14 - wave, sy + 22, 8, 1.5);
    // Floating Lily Pads & Pink Water-Lilies on interior pond tiles!
    const h = hash2d(x, y);
    if (upW && dnW && ltW && rtW && h > 0.62) {
        const lx = sx + 16 + Math.sin(animClock + x) * 1.5;
        const ly = sy + 16;
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(lx, ly, 7, 0.25, Math.PI * 1.9);
        ctx.lineTo(lx, ly);
        ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(lx - 1, ly - 1, 5, 0.35, Math.PI * 1.85);
        ctx.lineTo(lx, ly);
        ctx.fill();
        if (h > 0.8) {
            ctx.fillStyle = '#f472b6';
            ctx.beginPath();
            ctx.arc(lx + 1, ly - 1, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(lx, ly - 2, 2, 2);
        }
    }
}
// =========================================================
// ORNATE ILLUSTRATED BRITISH STREET FURNITURE (LAMPS, BENCHES, PLANTERS, BELISHA BEACONS!)
// =========================================================
export function drawOrnateStreetProp(ctx, tile, sx, sy, isDusk, animClock) {
    switch (tile) {
        case 'lamp_post': {
            // Ornate Black Cast-Iron Victorian Streetlamp + Hanging Floral Basket + Warm Lantern!
            ctx.fillStyle = 'rgba(12, 20, 38, 0.26)';
            ctx.beginPath();
            ctx.ellipse(sx + 18, sy + 29, 10, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            // Fluted cast-iron pedestal & slender post (rising nicely tall!)
            ctx.fillStyle = '#111827';
            ctx.fillRect(sx + 11, sy + 24, 10, 6);
            ctx.fillRect(sx + 13, sy + 18, 6, 8);
            ctx.fillRect(sx + 14.5, sy - 10, 3, 30);
            ctx.fillStyle = '#475569';
            ctx.fillRect(sx + 15, sy - 10, 1, 28);
            // Scrolled flower-basket bracket + hanging bloom basket!
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(sx + 17, sy + 4);
            ctx.quadraticCurveTo(sx + 25, sy + 2, sx + 25, sy + 9);
            ctx.stroke();
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(sx + 25, sy + 12, 4.5, 0, Math.PI);
            ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.arc(sx + 25, sy + 10, 5, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(sx + 22, sy + 8, 2.5, 2.5);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(sx + 26, sy + 7, 2.5, 2.5);
            // Hexagonal Victorian Glass Lantern Head
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.moveTo(sx + 9, sy - 10);
            ctx.lineTo(sx + 16, sy - 18);
            ctx.lineTo(sx + 23, sy - 10);
            ctx.closePath();
            ctx.fill();
            ctx.fillRect(sx + 10, sy - 10, 12, 11);
            ctx.fillStyle = isDusk ? '#fef08a' : '#fef9c3';
            ctx.fillRect(sx + 12, sy - 8, 8, 7);
            ctx.fillStyle = '#eab308';
            ctx.fillRect(sx + 15, sy - 21, 2, 4);
            return true;
        }
        case 'bench': {
            // Classic Ornate Oak-Slat & Cast-Iron British Town Bench!
            ctx.fillStyle = 'rgba(12, 20, 38, 0.24)';
            ctx.beginPath();
            ctx.ellipse(sx + 16, sy + 28, 15, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            // Scrolled wrought-iron side frames & legs
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(sx + 3, sy + 10, 3, 18);
            ctx.fillRect(sx + 26, sy + 10, 3, 18);
            // Varnished warm oak backrest & seat slats
            ctx.fillStyle = '#7c441c';
            ctx.fillRect(sx + 2, sy + 8, 28, 4);
            ctx.fillStyle = '#a35d29';
            ctx.fillRect(sx + 2, sy + 13, 28, 4);
            ctx.fillStyle = '#b86d35';
            ctx.fillRect(sx + 2, sy + 19, 28, 5);
            ctx.fillStyle = '#d98f52';
            ctx.fillRect(sx + 3, sy + 19, 26, 1.5);
            ctx.strokeStyle = '#291509';
            ctx.lineWidth = 1;
            ctx.strokeRect(sx + 2, sy + 8, 28, 4);
            ctx.strokeRect(sx + 2, sy + 19, 28, 5);
            return true;
        }
        case 'planter': {
            // Carved Cotswold Sandstone Planter Overflowing with Geraniums, Lavender & Ivy!
            ctx.fillStyle = 'rgba(12, 20, 38, 0.24)';
            ctx.beginPath();
            ctx.ellipse(sx + 16, sy + 28, 13, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            // Carved cream stone trough
            ctx.fillStyle = '#a89a82';
            ctx.beginPath();
            ctx.roundRect(sx + 4, sy + 14, 24, 14, 3);
            ctx.fill();
            ctx.fillStyle = '#dfd4be';
            ctx.beginPath();
            ctx.roundRect(sx + 3, sy + 13, 26, 4, 2);
            ctx.fill();
            ctx.fillStyle = '#cfc2a9';
            ctx.fillRect(sx + 6, sy + 18, 20, 8);
            ctx.strokeStyle = '#3b3328';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(sx + 4, sy + 14, 24, 14);
            // Lush foliage & colourful flowers
            ctx.fillStyle = '#15803d';
            ctx.beginPath();
            ctx.ellipse(sx + 16, sy + 11, 12, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.ellipse(sx + 16, sy + 9, 10, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            // Trailing ivy
            ctx.fillStyle = '#16a34a';
            ctx.fillRect(sx + 6, sy + 15, 3, 6);
            ctx.fillRect(sx + 23, sy + 15, 3, 5);
            // Blooms (geranium red, lavender purple, marigold yellow!)
            for (const [fx, fy, col] of [[9, 9, '#f43f5e'], [15, 6, '#a855f7'], [21, 9, '#facc15'], [12, 12, '#fb7185'], [19, 12, '#c084fc']]) {
                ctx.fillStyle = col;
                ctx.beginPath();
                ctx.arc(sx + fx, sy + fy, 2.6, 0, Math.PI * 2);
                ctx.fill();
            }
            return true;
        }
        case 'postbox': {
            // Iconic Red Royal Mail Pillar Box!
            ctx.fillStyle = 'rgba(12, 20, 38, 0.25)';
            ctx.beginPath();
            ctx.ellipse(sx + 16, sy + 29, 9, 3.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#1f2937';
            ctx.fillRect(sx + 9, sy + 25, 14, 5);
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.roundRect(sx + 9, sy + 4, 14, 23, 5);
            ctx.fill();
            ctx.fillStyle = '#b91c1c';
            ctx.fillRect(sx + 7, sy + 6, 18, 3);
            ctx.fillStyle = '#111827';
            ctx.fillRect(sx + 12, sy + 11, 8, 2);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(sx + 13, sy + 15, 6, 5);
            ctx.strokeStyle = '#450a0a';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(sx + 9, sy + 7, 14, 19);
            return true;
        }
        case 'phonebox': {
            // Classic Red British K6 Telephone Box!
            ctx.fillStyle = 'rgba(12, 20, 38, 0.28)';
            ctx.beginPath();
            ctx.ellipse(sx + 16, sy + 30, 11, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#b91c1c';
            ctx.beginPath();
            ctx.roundRect(sx + 6, sy - 6, 20, 36, 4);
            ctx.fill();
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(sx + 7, sy - 2, 18, 31);
            ctx.fillStyle = isDusk ? '#fef08a' : '#bae6fd';
            ctx.fillRect(sx + 10, sy + 3, 12, 20);
            // Classic red Georgian pane grid
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(sx + 15, sy + 3, 2, 20);
            ctx.fillRect(sx + 10, sy + 9, 12, 2);
            ctx.fillRect(sx + 10, sy + 16, 12, 2);
            // Crown header sign
            ctx.fillStyle = '#fef9c3';
            ctx.fillRect(sx + 9, sy - 2, 14, 3);
            ctx.strokeStyle = '#450a0a';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(sx + 6, sy - 4, 20, 34);
            return true;
        }
        default:
            void animClock;
            return false;
    }
}
// Draws iconic flashing UK Belisha Beacons beside Zebra Crossings!
export function drawBelishaBeacon(ctx, sx, sy, animClock) {
    const pulse = 0.72 + Math.sin(animClock * 4.5) * 0.28;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(sx + 6, sy + 28, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Black & white striped pole
    for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#111827' : '#f8fafc';
        ctx.fillRect(sx + 4.5, sy + 6 + i * 3.5, 3, 3.5);
    }
    // Glowing Amber Globe
    ctx.fillStyle = `rgba(251, 146, 60, ${0.32 * pulse})`;
    ctx.beginPath();
    ctx.arc(sx + 6, sy + 3, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(sx + 6, sy + 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(sx + 5, sy + 2, 2, 0, Math.PI * 2);
    ctx.fill();
}
// =========================================================
// TRUE CIRCULAR BRITISH TOWN-CENTRE ROUNDABOUT RENDERER!
// (Weathered tarmac ring, raised Yorkstone kerbs, UK clockwise arrows,
// give-way lines, black/white chevron boards, landscaped floral island!)
// =========================================================
let asphaltPatternCache = null;
let grassPatternCache = null;
let cobbleWarmPatternCache = null;
let cobbleGreyPatternCache = null;
let pavementPatternCache = null;
function ensurePatterns(ctx, sprites) {
    const aImg = sprites.get('tile_asphalt');
    const gImg = sprites.get('tile_grass');
    const cwImg = sprites.get('tile_cobble_warm');
    const cgImg = sprites.get('tile_cobble_grey');
    const pvImg = sprites.get('tile_pavement');
    if (aImg && !asphaltPatternCache)
        asphaltPatternCache = ctx.createPattern(aImg, 'repeat');
    if (gImg && !grassPatternCache)
        grassPatternCache = ctx.createPattern(gImg, 'repeat');
    if (cwImg && !cobbleWarmPatternCache)
        cobbleWarmPatternCache = ctx.createPattern(cwImg, 'repeat');
    if (cgImg && !cobbleGreyPatternCache)
        cobbleGreyPatternCache = ctx.createPattern(cgImg, 'repeat');
    if (pvImg && !pavementPatternCache)
        pavementPatternCache = ctx.createPattern(pvImg, 'repeat');
}
// =========================================================
// SMOOTH CURVED OPENSTREETMAP BRITISH ROAD & SIDEWALK RENDERER!
// Quadratic Bezier smoothing + continuous Yorkstone sidewalks +
// clean pedestrian/motor layering with zero kerb overlaps or yellow-line breaks!
// =========================================================
export function drawSmoothVectorRoads(ctx, map, sprites, camX, camY, viewW, viewH) {
    const roads = map.vectorRoads;
    if (!roads || roads.length === 0)
        return;
    ensurePatterns(ctx, sprites);
    const minTx = camX / TILE_SIZE - 6;
    const maxTx = (camX + viewW) / TILE_SIZE + 6;
    const minTy = camY / TILE_SIZE - 6;
    const maxTy = (camY + viewH) / TILE_SIZE + 6;
    const visible = [];
    for (const r of roads) {
        let rMinX = 1e9, rMaxX = -1e9, rMinY = 1e9, rMaxY = -1e9;
        for (const [px, py] of r.points) {
            if (px < rMinX)
                rMinX = px;
            if (px > rMaxX)
                rMaxX = px;
            if (py < rMinY)
                rMinY = py;
            if (py > rMaxY)
                rMaxY = py;
        }
        if (rMaxX < minTx || rMinX > maxTx || rMaxY < minTy || rMinY > maxTy)
            continue;
        visible.push(r);
    }
    if (visible.length === 0)
        return;
    const isMotor = (k) => k === 'trunk' || k === 'primary' || k === 'secondary' || k === 'tertiary' || k === 'residential';
    const isArterial = (k) => k === 'trunk' || k === 'primary' || k === 'secondary';
    const isWarmPed = (r) => r.kind === 'pedestrian' && /Market|High|Sheep|Regent|St Andrew/i.test(r.name);
    // Smooth quadratic Bezier midpoint curve so OSM road bends sweep organically without sharp kinks!
    const tracePath = (pts) => {
        ctx.beginPath();
        const x0 = pts[0][0] * TILE_SIZE;
        const y0 = pts[0][1] * TILE_SIZE;
        ctx.moveTo(x0, y0);
        if (pts.length === 2) {
            ctx.lineTo(pts[1][0] * TILE_SIZE, pts[1][1] * TILE_SIZE);
            return;
        }
        for (let i = 1; i < pts.length - 1; i++) {
            const xc = pts[i][0] * TILE_SIZE;
            const yc = pts[i][1] * TILE_SIZE;
            const xn = pts[i + 1][0] * TILE_SIZE;
            const yn = pts[i + 1][1] * TILE_SIZE;
            const mx = (xc + xn) * 0.5;
            const my = (yc + yn) * 0.5;
            ctx.quadraticCurveTo(xc, yc, mx, my);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last[0] * TILE_SIZE, last[1] * TILE_SIZE);
    };
    ctx.save();
    ctx.translate(-camX, -camY);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // PASS 0: Continuous Curved Yorkstone Sidewalks smoothly flanking EVERY motor road!
    // Eliminates harsh jagged pavement-vs-grass steps behind curved streets!
    for (const r of visible) {
        if (!isMotor(r.kind))
            continue;
        const sw = r.widthTiles * TILE_SIZE + (isArterial(r.kind) ? 38 : 28);
        tracePath(r.points);
        ctx.strokeStyle = 'rgba(130, 122, 108, 0.42)';
        ctx.lineWidth = sw + 3;
        ctx.stroke();
        ctx.strokeStyle = pavementPatternCache || '#d8d2c5';
        ctx.lineWidth = sw;
        ctx.stroke();
    }
    // PASS 1A: Park footpaths (soft warm natural edge — no chunky motor kerb!)
    for (const r of visible) {
        if (r.kind !== 'park_path')
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = 'rgba(74, 58, 38, 0.28)';
        ctx.lineWidth = wPx + 4;
        ctx.stroke();
        ctx.strokeStyle = cobbleWarmPatternCache || '#d8c59e';
        ctx.lineWidth = wPx;
        ctx.stroke();
    }
    // PASS 1B: Pedestrian cobblestone streets (grey cobble lanes first, then warm cobbles — soft 2px stone trim, ZERO bulky white motor kerbs!)
    for (const r of visible) {
        if (r.kind !== 'pedestrian' || isWarmPed(r))
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = 'rgba(110, 104, 94, 0.52)';
        ctx.lineWidth = wPx + 5;
        ctx.stroke();
        ctx.strokeStyle = '#d4cdc0';
        ctx.lineWidth = wPx + 2.5;
        ctx.stroke();
        ctx.strokeStyle = cobbleGreyPatternCache || '#9ca3af';
        ctx.lineWidth = wPx;
        ctx.stroke();
    }
    for (const r of visible) {
        if (r.kind !== 'pedestrian' || !isWarmPed(r))
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = 'rgba(135, 118, 92, 0.45)';
        ctx.lineWidth = wPx + 4;
        ctx.stroke();
        ctx.strokeStyle = cobbleWarmPatternCache || '#d6c2a0';
        ctx.lineWidth = wPx;
        ctx.stroke();
    }
    // PASS 2: Raised chamfered Yorkstone kerbs & recessed gutter shadows ONLY on motor roads!
    for (const r of visible) {
        if (!isMotor(r.kind))
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = '#9a9386';
        ctx.lineWidth = wPx + 11;
        ctx.stroke();
        ctx.strokeStyle = '#e0dad0';
        ctx.lineWidth = wPx + 7.5;
        ctx.stroke();
    }
    for (const r of visible) {
        if (!isMotor(r.kind))
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
        ctx.lineWidth = wPx + 2;
        ctx.stroke();
    }
    // PASS 3: Seamless World-Locked Weathered British Tarmac Carriageways!
    for (const r of visible) {
        if (!isMotor(r.kind))
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = asphaltPatternCache || '#3d434f';
        ctx.lineWidth = wPx;
        ctx.stroke();
    }
    // PASS 4A: UK Double-Yellow Kerb Lines — ALL arterials first with round joins & butt endpoints!
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    for (const r of visible) {
        if (!isArterial(r.kind))
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.78)';
        ctx.lineWidth = wPx - 5;
        ctx.stroke();
    }
    // PASS 4B: Inner Weathered Tarmac over ALL motor roads so every junction & bend stays 100% seamless!
    ctx.lineCap = 'round';
    for (const r of visible) {
        if (!isMotor(r.kind))
            continue;
        const wPx = r.widthTiles * TILE_SIZE;
        tracePath(r.points);
        ctx.strokeStyle = asphaltPatternCache || '#3d434f';
        ctx.lineWidth = Math.max(8, wPx - 9.5);
        ctx.stroke();
    }
    // PASS 5: Crisp White Dashed UK Centerlines ONLY on two-way arterial & tertiary roads!
    // Trim start/end by 18px so centerlines NEVER crash into intersections or roundabout edges!
    ctx.setLineDash([14, 13]);
    ctx.lineCap = 'butt';
    const trimEndpoints = (pts, trimPx) => {
        const pxPts = pts.map(([x, y]) => [x * TILE_SIZE, y * TILE_SIZE]);
        // Trim start
        let rem = trimPx;
        while (pxPts.length >= 2 && rem > 0) {
            const dx = pxPts[1][0] - pxPts[0][0];
            const dy = pxPts[1][1] - pxPts[0][1];
            const d = Math.hypot(dx, dy);
            if (d <= rem) {
                rem -= d;
                pxPts.shift();
            }
            else {
                pxPts[0] = [pxPts[0][0] + (dx / d) * rem, pxPts[0][1] + (dy / d) * rem];
                rem = 0;
            }
        }
        // Trim end
        rem = trimPx;
        while (pxPts.length >= 2 && rem > 0) {
            const n = pxPts.length;
            const dx = pxPts[n - 2][0] - pxPts[n - 1][0];
            const dy = pxPts[n - 2][1] - pxPts[n - 1][1];
            const d = Math.hypot(dx, dy);
            if (d <= rem) {
                rem -= d;
                pxPts.pop();
            }
            else {
                pxPts[n - 1] = [pxPts[n - 1][0] + (dx / d) * rem, pxPts[n - 1][1] + (dy / d) * rem];
                rem = 0;
            }
        }
        return pxPts.length >= 2 ? pxPts : null;
    };
    for (const r of visible) {
        if (r.oneway)
            continue;
        if (r.kind !== 'trunk' && r.kind !== 'primary' && r.kind !== 'secondary' && r.kind !== 'tertiary')
            continue;
        const trimmed = trimEndpoints(r.points, 18);
        if (!trimmed)
            continue;
        ctx.beginPath();
        ctx.moveTo(trimmed[0][0], trimmed[0][1]);
        if (trimmed.length === 2) {
            ctx.lineTo(trimmed[1][0], trimmed[1][1]);
        }
        else {
            for (let i = 1; i < trimmed.length - 1; i++) {
                const mx = (trimmed[i][0] + trimmed[i + 1][0]) * 0.5;
                const my = (trimmed[i][1] + trimmed[i + 1][1]) * 0.5;
                ctx.quadraticCurveTo(trimmed[i][0], trimmed[i][1], mx, my);
            }
            ctx.lineTo(trimmed[trimmed.length - 1][0], trimmed[trimmed.length - 1][1]);
        }
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.74)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
    }
    ctx.setLineDash([]);
    // PASS 6: Subtle UK Give-Way Yield Bars where residential side streets meet major arterials!
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    for (const r of visible) {
        if (r.kind !== 'residential' || r.points.length < 2)
            continue;
        const drawEndBar = (pA, pB) => {
            const xA = pA[0] * TILE_SIZE, yA = pA[1] * TILE_SIZE;
            const xB = pB[0] * TILE_SIZE, yB = pB[1] * TILE_SIZE;
            const ang = Math.atan2(yB - yA, xB - xA);
            const len = Math.hypot(xB - xA, yB - yA);
            if (len < 36)
                return;
            const bx = xA + Math.cos(ang) * 28;
            const by = yA + Math.sin(ang) * 28;
            const halfW = r.widthTiles * TILE_SIZE * 0.42;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(ang);
            ctx.beginPath();
            ctx.moveTo(0, -halfW);
            ctx.lineTo(0, halfW);
            ctx.stroke();
            ctx.restore();
        };
        drawEndBar(r.points[0], r.points[1]);
        drawEndBar(r.points[r.points.length - 1], r.points[r.points.length - 2]);
    }
    ctx.setLineDash([]);
    ctx.restore();
}
// =========================================================
// ANGLE-ALIGNED BRITISH ZEBRA CROSSINGS + BELISHA BEACONS!
// (Verified against Google Maps Satellite view of Rugby Town Centre!)
// =========================================================
export function drawCurvedCrosswalks(ctx, crosswalks, camX, camY, viewW, viewH, animClock) {
    const pulse = 0.55 + 0.45 * Math.sin(animClock * 5.2);
    for (const cw of crosswalks) {
        const sx = cw.x * TILE_SIZE - camX;
        const sy = cw.y * TILE_SIZE - camY;
        if (sx < -120 || sx > viewW + 120 || sy < -120 || sy > viewH + 120)
            continue;
        const halfW = cw.widthTiles * TILE_SIZE * 0.46;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(cw.angle);
        // Subtle dark asphalt backing pad under stripes so centerline dashes never show through stripes!
        ctx.fillStyle = '#3c424e';
        ctx.fillRect(-15, -halfW, 30, halfW * 2);
        // Crisp British white Zebra Crossing stripes!
        ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
        for (let y = -halfW + 4; y <= halfW - 9; y += 11) {
            ctx.fillRect(-13, y, 26, 6);
        }
        // Authentic UK white stud dots flanking the zebra crossing!
        ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
        for (let y = -halfW + 5; y <= halfW - 5; y += 10) {
            ctx.fillRect(-19, y, 2.5, 2.5);
            ctx.fillRect(16.5, y, 2.5, 2.5);
        }
        ctx.restore();
        // Standing 3/4 British Belisha Beacons (black-and-white striped vertical pole + glowing amber sphere!)
        for (const side of [-1, 1]) {
            const dist = halfW + 13;
            const bx = sx - Math.sin(cw.angle) * side * dist;
            const by = sy + Math.cos(cw.angle) * side * dist;
            // Soft ground shadow
            ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
            ctx.beginPath();
            ctx.ellipse(bx + 2, by + 2, 5.5, 2.5, 0, 0, Math.PI * 2);
            ctx.fill();
            // Iconic UK black-and-white striped post rising vertically in 3/4 RPG perspective!
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx - 1.8, by - 16, 3.6, 17);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(bx - 1.3, by - 13, 2.6, 3.2);
            ctx.fillRect(bx - 1.3, by - 6.5, 2.6, 3.2);
            // Warm pulsing amber halo
            const glow = ctx.createRadialGradient(bx, by - 18, 1.5, bx, by - 18, 13);
            glow.addColorStop(0, `rgba(251, 191, 36, ${0.52 * pulse})`);
            glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(bx - 13, by - 31, 26, 26);
            // Amber glass globe + specular highlight
            ctx.fillStyle = '#9a3412';
            ctx.beginPath();
            ctx.arc(bx, by - 18, 4.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(bx, by - 18.2, 3.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(bx - 1.2, by - 19.5, 1.6, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
export function drawBritishRoundabout(ctx, rb, sprites, camX, camY) {
    const cx = rb.cx * TILE_SIZE - camX + TILE_SIZE / 2;
    const cy = rb.cy * TILE_SIZE - camY + TILE_SIZE / 2;
    const outerR = rb.outerRadius * TILE_SIZE;
    const islandR = rb.islandRadius * TILE_SIZE;
    ensurePatterns(ctx, sprites);
    const approachAngles = rb.exitAngles && rb.exitAngles.length > 0
        ? rb.exitAngles
        : rb.exits.map((dir) => (dir === 'n' ? -Math.PI / 2 : dir === 's' ? Math.PI / 2 : dir === 'w' ? Math.PI : 0));
    ctx.save();
    // 1. Outer raised circular Yorkstone kerb ring (blends seamlessly with surrounding pavement!)
    ctx.fillStyle = '#ddd7cb';
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9e978a';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 2. Circular Weathered Tarmac Circulatory Carriageway (aligned to world pattern!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(-camX, -camY);
    ctx.fillStyle = asphaltPatternCache || '#3d434f';
    ctx.fillRect(cx + camX - outerR - 4, cy + camY - outerR - 4, outerR * 2 + 8, outerR * 2 + 8);
    ctx.restore();
    // Carve smooth tarmac approach flares along EXACT real OSM road angles!
    const flareW = TILE_SIZE * 2.2;
    for (const ang of approachAngles) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.rect(outerR - 14, -flareW / 2, 28, flareW);
        ctx.clip();
        ctx.rotate(-ang);
        ctx.translate(-cx - camX, -cy - camY);
        ctx.fillStyle = asphaltPatternCache || '#3d434f';
        ctx.fillRect(cx + camX - outerR - 24, cy + camY - outerR - 24, outerR * 2 + 48, outerR * 2 + 48);
        ctx.restore();
    }
    // 3. Recessed outer gutter shadow
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 2, 0, Math.PI * 2);
    ctx.stroke();
    // 4. Concentric UK Circulatory White Dashed Lane Divider
    const midR = (outerR + islandR) / 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.arc(cx, cy, midR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // 5. Authentic UK CLOCKWISE Circulatory Lane Arrows (4 around the carriageway!)
    for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const ax = cx + Math.cos(ang) * midR;
        const ay = cy + Math.sin(ang) * midR;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = 'rgba(248, 250, 252, 0.62)';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(1, -6);
        ctx.lineTo(1, -2.5);
        ctx.lineTo(-9, -2.5);
        ctx.lineTo(-9, 2.5);
        ctx.lineTo(1, 2.5);
        ctx.lineTo(1, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    // 6. UK Give-Way Double Dashed Lines + Inverted Yield Triangles at every real approach arm!
    for (const ang of approachAngles) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(outerR + 2, -flareW * 0.42);
        ctx.lineTo(outerR + 2, flareW * 0.42);
        ctx.moveTo(outerR + 7, -flareW * 0.42);
        ctx.lineTo(outerR + 7, flareW * 0.42);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.74)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(outerR + 13, -15);
        ctx.lineTo(outerR + 23, -20);
        ctx.lineTo(outerR + 23, -10);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }
    // 7. Raised Central Landscaped Roundabout Island!
    ctx.fillStyle = 'rgba(12, 20, 38, 0.32)';
    ctx.beginPath();
    ctx.arc(cx + 3, cy + 4, islandR + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ddd7cb';
    ctx.beginPath();
    ctx.arc(cx, cy, islandR + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, islandR - 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(-camX, -camY);
    ctx.fillStyle = grassPatternCache || '#5cb85c';
    ctx.fillRect(cx + camX - islandR, cy + camY - islandR, islandR * 2, islandR * 2);
    ctx.restore();
    if (islandR >= 46) {
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(cx, cy, islandR - 12, 0, Math.PI * 2);
        ctx.stroke();
        const flowerCount = Math.max(12, Math.round(islandR / 4));
        for (let i = 0; i < flowerCount; i++) {
            const a = (i / flowerCount) * Math.PI * 2;
            const fx = cx + Math.cos(a) * (islandR - 12);
            const fy = cy + Math.sin(a) * (islandR - 12);
            ctx.fillStyle = i % 3 === 0 ? '#f43f5e' : i % 3 === 1 ? '#facc15' : '#a855f7';
            ctx.beginPath();
            ctx.arc(fx, fy, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    // Iconic UK Black-and-White Roundabout Chevron Boards (`>>>`) aligned to real approach angles!
    for (const ang of approachAngles) {
        const bx = cx + Math.cos(ang) * (islandR - 3);
        const by = cy + Math.sin(ang) * (islandR - 3);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-13, -3.5, 26, 7);
        ctx.fillStyle = '#f8fafc';
        for (let kx = -9; kx <= 7; kx += 7) {
            ctx.beginPath();
            ctx.moveTo(kx, -2.5);
            ctx.lineTo(kx + 3.5, 0);
            ctx.lineTo(kx, 2.5);
            ctx.lineTo(kx + 2, 2.5);
            ctx.lineTo(kx + 5.5, 0);
            ctx.lineTo(kx + 2, -2.5);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }
    // Roundabout Name Signpost Pill cleanly at bottom of island
    const labelW = Math.min(Math.max(124, islandR * 2.3), rb.name.length * 6.5 + 18);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(cx - labelW / 2, cy + islandR - 10, labelW, 16, 4);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rb.name, cx, cy + islandR - 2, labelW - 8);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
}
