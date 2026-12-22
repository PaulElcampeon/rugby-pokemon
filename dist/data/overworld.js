// Real-scale Rugby Town Centre (CV21): 216x180 (~3.5m/tile) with realistic narrow-to-medium
// British street widths relative to street lengths + full Warwickshire residential terraces!
export const OVERWORLD_W = 216;
export const OVERWORLD_H = 180;
export const OVERWORLD_DOORS = {
    hunts_bookshop: { overworldX: 94, overworldY: 103 },
    cafe_vin_cinq: { overworldX: 106, overworldY: 101 },
    rare_finds: { overworldX: 106, overworldY: 117 },
    the_bull: { overworldX: 66, overworldY: 93 },
    sheep_cobblers: { overworldX: 79, overworldY: 97 },
    the_hideout: { overworldX: 79, overworldY: 122 },
    the_crown: { overworldX: 97, overworldY: 77 },
    molino_coffee: { overworldX: 115, overworldY: 81 },
    rugby_central: { overworldX: 83, overworldY: 68 },
    bacco_lounge: { overworldX: 114, overworldY: 68 },
    rupert_brooke: { overworldX: 136, overworldY: 68 },
    sass_boutique: { overworldX: 157, overworldY: 68 },
    wild_and_free: { overworldX: 120, overworldY: 48 },
    rugby_theatre: { overworldX: 161, overworldY: 49 },
    st_andrews: { overworldX: 147, overworldY: 109 },
    merchants_inn: { overworldX: 118, overworldY: 113 },
    art_gallery: { overworldX: 47, overworldY: 99 },
    webb_ellis_museum: { overworldX: 47, overworldY: 123 },
    rugby_school: { overworldX: 83, overworldY: 156 },
    the_courthouse: { overworldX: 111, overworldY: 48 }
};
export function buildOverworld() {
    const w = OVERWORLD_W;
    const h = OVERWORLD_H;
    const ground = Array.from({ length: h }, () => Array.from({ length: w }, () => 'grass'));
    const overlay = Array.from({ length: h }, () => Array.from({ length: w }, () => null));
    const solid = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
    const reserved = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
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
    // 1. OUTER WARWICKSHIRE WOODED PERIMETER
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
    // Base urban town centre Yorkstone paving inside the Ring Road (x=32..184, y=36..146)
    fillG(32, 36, 184, 146, 'pavement', false, false);
    // Lush green residential garden grounds outside the Ring Road
    fillG(3, 2, 28, h - 3, 'grass', false, false);
    fillG(188, 2, w - 4, h - 3, 'grass', false, false);
    // =========================================================
    // 2. CALDECOTT PARK (North of Evreux Way — x=44..172, y=2..31)
    // =========================================================
    fillG(44, 2, 172, 31, 'grass', false, true);
    for (let x = 48; x <= 168; x += 6) {
        if (ground[5][x] === 'grass')
            ground[5][x] = 'grass_flower';
        if (ground[27][x] === 'grass')
            ground[27][x] = 'grass_flower';
    }
    // Ornate Iron Park Railings along Evreux Way (y=31) with 3 wide pedestrian gates!
    for (let x = 45; x <= 171; x++) {
        if (x >= 68 && x <= 70)
            continue; // West Park Gate
        if (x >= 103 && x <= 107)
            continue; // Main Central Park Gate (facing North St!)
        if (x >= 140 && x <= 142)
            continue; // East Park Gate
        putO(x, 31, 'fence_iron');
    }
    // Caldecott Park footpaths
    clearRect(104, 18, 106, 31, 'cobble_warm', true);
    clearRect(68, 24, 70, 31, 'cobble_warm', true);
    clearRect(140, 24, 142, 31, 'cobble_warm', true);
    clearRect(68, 24, 142, 25, 'cobble_warm', true);
    clearRect(100, 12, 110, 18, 'cobble_warm', true);
    // Duck Pond (west side of park — animated mallards swim around (78, 15)!)
    fillG(70, 11, 86, 19, 'water', true, true);
    // Victorian Bandstand (centre of Caldecott Park)
    heroProps.push({ id: 'caldecott_bandstand', kind: 'park_bandstand', x: 103, y: 13, w: 5, h: 4 });
    for (let y = 14; y <= 16; y++)
        for (let x = 104; x <= 106; x++)
            solid[y][x] = true;
    // TALL GRASS MEADOWS (Wild Warwickshire Critters!)
    fillG(48, 6, 65, 21, 'tall_grass', false, true);
    fillG(116, 6, 138, 19, 'tall_grass', false, true);
    fillG(148, 7, 166, 21, 'tall_grass', false, true);
    for (const [tx, ty] of [
        [46, 4], [46, 27], [67, 7], [90, 8], [94, 18], [113, 8], [142, 6], [144, 17], [169, 5], [168, 26]
    ]) {
        putO(tx, ty, 'tree_oak');
    }
    putO(102, 28, 'bench');
    putO(108, 28, 'bench');
    putO(88, 22, 'bench');
    putO(124, 22, 'bench');
    putO(72, 28, 'bench');
    putO(138, 28, 'bench');
    signs.push({ x: 102, y: 30, w: 6, text: 'CALDECOTT PARK', bg: '#15803d', fg: '#fef9c3' });
    // =========================================================
    // 3. REAL-PROPORTION 3-TILE BRITISH RING ROAD & ALL 5 ROUNDABOUTS!
    // =========================================================
    const roundabouts = [
        {
            id: 'rb_nw',
            name: 'CORPORATION ST / EVREUX WAY',
            cx: 30,
            cy: 34,
            outerRadius: 5.0,
            islandRadius: 2.3,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_ne',
            name: 'EVREUX WAY / RAILWAY TERRACE',
            cx: 186,
            cy: 34,
            outerRadius: 4.8,
            islandRadius: 2.2,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_east',
            name: 'CHURCH ST / CLIFTON RD',
            cx: 186,
            cy: 94,
            outerRadius: 4.6,
            islandRadius: 2.1,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: false
        },
        {
            id: 'rb_se',
            name: 'CLIFTON RD / WHITEHALL RD',
            cx: 186,
            cy: 148,
            outerRadius: 5.0,
            islandRadius: 2.3,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_sw',
            name: 'WARWICK ST / DUNCHURCH GYRATORY',
            cx: 30,
            cy: 148,
            outerRadius: 5.6,
            islandRadius: 2.6,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        }
    ];
    // --- North Ring Road: Evreux Way (B5414) — 3 tiles asphalt y=33..35, sidewalks y=32 & 36 ---
    fillG(3, 32, w - 4, 32, 'pavement', false, true);
    fillG(3, 33, w - 4, 35, 'asphalt', false, true);
    fillG(3, 36, w - 4, 36, 'pavement', false, true);
    for (let x = 37; x <= 179; x++)
        ground[34][x] = 'asphalt_dash_h';
    for (let x = 4; x <= 23; x++)
        ground[34][x] = 'asphalt_dash_h'; // Oliver St
    for (let x = 193; x <= w - 5; x++)
        ground[34][x] = 'asphalt_dash_h'; // Clifton Rd East
    // --- West Ring Road: Corporation St & Warwick St (A426) — 3 tiles asphalt x=29..31, sidewalks x=28 & 32 ---
    fillG(28, 2, 28, h - 3, 'pavement', false, true);
    fillG(29, 2, 31, h - 3, 'asphalt', false, true);
    fillG(32, 2, 32, h - 3, 'pavement', false, true);
    for (let y = 41; y <= 140; y++)
        ground[y][30] = 'asphalt_dash_v';
    for (let y = 3; y <= 27; y++)
        ground[y][30] = 'asphalt_dash_v'; // Newbold Rd (A426)
    for (let y = 156; y <= h - 4; y++)
        ground[y][30] = 'asphalt_dash_v'; // Dunchurch Rd (A426)
    // --- East Ring Road: Clifton Rd (B5414) — 3 tiles asphalt x=185..187, sidewalks x=184 & 188 ---
    fillG(184, 2, 184, h - 3, 'pavement', false, true);
    fillG(185, 2, 187, h - 3, 'asphalt', false, true);
    fillG(188, 2, 188, h - 3, 'pavement', false, true);
    for (let y = 41; y <= 87; y++)
        ground[y][186] = 'asphalt_dash_v';
    for (let y = 101; y <= 141; y++)
        ground[y][186] = 'asphalt_dash_v';
    for (let y = 3; y <= 27; y++)
        ground[y][186] = 'asphalt_dash_v'; // Railway Terrace (→ Rugby Station)
    for (let y = 155; y <= h - 4; y++)
        ground[y][186] = 'asphalt_dash_v'; // Murray Rd
    // --- South Ring Road: Lawrence Sheriff St & Whitehall Rd — 3 tiles asphalt y=147..149, sidewalks y=146 & 150 ---
    fillG(3, 146, w - 4, 146, 'pavement', false, true);
    fillG(3, 147, w - 4, 149, 'asphalt', false, true);
    fillG(3, 150, w - 4, 150, 'pavement', false, true);
    for (let x = 38; x <= 179; x++)
        ground[148][x] = 'asphalt_dash_h';
    for (let x = 4; x <= 22; x++)
        ground[148][x] = 'asphalt_dash_h'; // Lawford Rd (A428)
    for (let x = 193; x <= w - 5; x++)
        ground[148][x] = 'asphalt_dash_h'; // Lower Hillmorton Rd
    // --- East Roundabout Outbound Spur: Moultrie Rd — 3 tiles asphalt y=93..95, sidewalks y=92 & 96 ---
    fillG(188, 92, w - 4, 92, 'pavement', false, true);
    fillG(188, 93, w - 4, 95, 'asphalt', false, true);
    fillG(188, 96, w - 4, 96, 'pavement', false, true);
    for (let x = 193; x <= w - 5; x++)
        ground[94][x] = 'asphalt_dash_h';
    // --- Quiet Parallel Residential Side Lanes outside the Ring Road (so players can explore every house!) ---
    clearRect(17, 37, 18, 145, 'pavement', true); // West residential lane (Bilton / Oliver back terrace)
    clearRect(19, 64, 27, 65, 'pavement', true); // Side road linking West lane to Corporation St
    clearRect(19, 114, 27, 115, 'pavement', true); // Side road linking West lane to Warwick St
    clearRect(201, 37, 202, 145, 'pavement', true); // East residential lane (Clifton / Moultrie terrace)
    clearRect(189, 64, 200, 65, 'pavement', true); // Side lane linking East lane to Clifton Rd
    clearRect(189, 118, 200, 119, 'pavement', true); // Side lane linking East lane to Clifton Rd
    // --- Zebra Crossings across Ring Road ---
    for (let y = 33; y <= 35; y++) {
        for (const zx of [68, 69, 70, 104, 105, 106, 140, 141, 142])
            ground[y][zx] = 'zebra_h';
    }
    for (let y = 147; y <= 149; y++) {
        for (const zx of [65, 66, 67, 99, 100, 101, 123, 124, 125])
            ground[y][zx] = 'zebra_h';
    }
    for (let x = 29; x <= 31; x++) {
        for (const zy of [78, 79, 102, 103, 126, 127])
            ground[zy][x] = 'zebra_h';
    }
    for (let x = 185; x <= 187; x++) {
        for (const zy of [70, 71, 115, 116])
            ground[zy][x] = 'zebra_h';
    }
    // UK Highway Direction Signs at Roundabout Approaches
    signs.push({ x: 20, y: 31, w: 6, text: '← A426 NEWBOLD', bg: '#15803d', fg: '#ffffff' }, { x: 190, y: 31, w: 7, text: 'RUGBY STATION ↑', bg: '#15803d', fg: '#ffffff' }, { x: 192, y: 91, w: 6, text: 'MOULTRIE RD →', bg: '#1e3a8a', fg: '#ffffff' }, { x: 191, y: 145, w: 8, text: 'HILLMORTON →', bg: '#15803d', fg: '#ffffff' }, { x: 14, y: 145, w: 7, text: '← A428 LAWFORD', bg: '#15803d', fg: '#ffffff' }, { x: 20, y: 155, w: 7, text: 'A426 DUNCHURCH ↓', bg: '#15803d', fg: '#ffffff' });
    // =========================================================
    // 4. REAL-PROPORTION INNER STREETS NETWORK (CV21!)
    // =========================================================
    // North Street (42 tiles long × 3 tiles asphalt + 1-tile sidewalks!)
    clearRect(103, 36, 103, 78, 'pavement', true);
    clearRect(104, 36, 106, 78, 'asphalt', true);
    for (let y = 37; y <= 76; y++)
        ground[y][105] = 'asphalt_dash_v';
    clearRect(107, 36, 107, 78, 'pavement', true);
    // Bank Street (45 tiles long × cozy 2-tile cobbled lane!)
    clearRect(107, 49, 152, 49, 'pavement', true);
    clearRect(107, 50, 152, 51, 'cobble', true);
    // Henry Street (36 tiles long × cozy 2-tile cobbled lane + Theatre Plaza!)
    clearRect(152, 36, 153, 72, 'cobble', true);
    clearRect(154, 50, 184, 52, 'cobble', true);
    // Regent Street (77 tiles long × 3-tile warm cobbled Independent Quarter promenade!)
    clearRect(107, 69, 184, 69, 'pavement', true);
    clearRect(107, 70, 184, 72, 'cobble_warm', true);
    // MARKET PLACE & 1887 JUBILEE CLOCK TOWER PLAZA
    clearRect(92, 78, 118, 92, 'cobble_warm', true);
    // Chapel Street (60 tiles long × 3-tile cobbled street west to Corporation St!)
    clearRect(32, 78, 92, 80, 'cobble', true);
    // Church Street (63 tiles long × 3-tile asphalt + 1-tile sidewalks east to East Roundabout!)
    clearRect(118, 92, 181, 92, 'pavement', true);
    clearRect(118, 93, 181, 95, 'asphalt', true);
    for (let x = 120; x <= 179; x++)
        ground[94][x] = 'asphalt_dash_h';
    clearRect(118, 96, 181, 96, 'pavement', true);
    // Little Church Street (50 tiles long × cozy 2-tile cobbled lane!)
    clearRect(123, 96, 124, 146, 'cobble', true);
    // High Street (54 tiles long × 3-tile historic pedestrianized shopping spine!)
    clearRect(99, 92, 101, 146, 'cobble_warm', true);
    // Sheep Street (66 tiles long × 3-tile historic Warwickshire shopping & townhouse street!)
    clearRect(71, 80, 73, 146, 'cobble_warm', true);
    // Drury Passage (24 tiles long × narrow 2-tile historic alleyway!)
    clearRect(74, 113, 98, 114, 'cobble', true);
    // Little Elborow Street (38 tiles long × 2-tile lane past Art Gallery!)
    clearRect(32, 100, 70, 103, 'pavement', true);
    clearRect(32, 102, 70, 103, 'cobble', true);
    // St Matthew's Street (38 tiles long × 2-tile lane past Webb Ellis Museum!)
    clearRect(32, 124, 70, 127, 'cobble', true);
    // Elborow Connector Lane (connecting Chapel St ↔ Little Elborow ↔ St Matthew's ↔ Lawrence Sheriff St)
    clearRect(35, 80, 36, 146, 'cobble', true);
    // Market Mall Forecourt & Connector Paths around Rugby Central
    clearRect(62, 69, 92, 77, 'pavement', true);
    clearRect(58, 37, 60, 78, 'pavement', true);
    // =========================================================
    // 5. STAMP CIRCULAR ROUNDABOUT CARRIAGEWAYS & SOLID ISLANDS
    // (Asphalt strictly inside outerRadius - 0.72 -> silky-smooth circular kerb!)
    // =========================================================
    for (const rb of roundabouts) {
        const rFillSq = (rb.outerRadius - 0.72) * (rb.outerRadius - 0.72);
        const rWalkSq = (rb.outerRadius + 0.15) * (rb.outerRadius + 0.15);
        const rIslSq = (rb.islandRadius - 0.12) * (rb.islandRadius - 0.12);
        const rResSq = (rb.outerRadius + 1.6) * (rb.outerRadius + 1.6);
        const pad = Math.ceil(rb.outerRadius + 2);
        for (let y = Math.max(2, rb.cy - pad); y <= Math.min(h - 3, rb.cy + pad); y++) {
            for (let x = Math.max(3, rb.cx - pad); x <= Math.min(w - 4, rb.cx + pad); x++) {
                const dx = x - rb.cx;
                const dy = y - rb.cy;
                const dSq = dx * dx + dy * dy;
                if (dSq <= rResSq)
                    reserved[y][x] = true;
                if (dSq <= rWalkSq) {
                    if (dSq <= rFillSq)
                        ground[y][x] = 'asphalt';
                    overlay[y][x] = null;
                    solid[y][x] = dSq <= rIslSq;
                }
            }
        }
        const signY = rb.cy + Math.floor(rb.islandRadius - 0.12);
        inspectables.push({
            x: rb.cx,
            y: signY,
            title: `Roundabout: ${rb.name}`,
            lines: [
                `One of Rugby Town Centre's 5 real ring-road roundabouts (${rb.name}).`,
                'Remember UK Highway Code: give way to traffic from the right and circulate clockwise!'
            ]
        });
    }
    // =========================================================
    // 6. BUILDING & RESIDENTIAL HOUSE PLACEMENT HELPERS!
    // =========================================================
    const placeBuilding = (b) => {
        const { x, y, w: bw, h: bh } = b;
        const baseGround = b.groundUnder ?? 'pavement';
        for (let by = y; by < y + bh; by++) {
            for (let bx = x; bx < x + bw; bx++) {
                overlay[by][bx] = null;
                solid[by][bx] = true;
                reserved[by][bx] = true;
                ground[by][bx] = baseGround;
            }
        }
        const facadeY = y + bh - 1;
        if (b.targetMap) {
            solid[facadeY][b.doorX] = false;
            if (facadeY + 1 < h) {
                solid[facadeY + 1][b.doorX] = false;
                overlay[facadeY + 1][b.doorX] = null;
                reserved[facadeY + 1][b.doorX] = true;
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
    let houseCounter = 0;
    const tryPlaceHouse = (x, y, kind, groundUnder, streetLabel, apronDir) => {
        const bw = kind === 'house_georgian_townhouse' ? 5 : 6;
        const bh = 5;
        if (x < 4 || y < 3 || x + bw > w - 4 || y + bh > h - 3)
            return false;
        for (let by = y; by < y + bh; by++) {
            for (let bx = x; bx < x + bw; bx++) {
                if (reserved[by][bx])
                    return false;
            }
        }
        houseCounter++;
        const id = `res_house_${houseCounter}`;
        placeBuilding({
            id,
            spriteKey: kind,
            x,
            y,
            w: bw,
            h: bh,
            doorX: x + Math.floor(bw / 2),
            signText: streetLabel || 'RUGBY RESIDENCE',
            signBg: '#334155',
            signFg: '#ffffff',
            groundUnder,
            hideSign: true,
            extraHeadroomPx: kind === 'house_georgian_townhouse' ? 62 : 44
        });
        // Ensure front garden apron tile row is neat and walkable
        if (apronDir === 's' && y + bh < h - 3) {
            for (let ax = x; ax < x + bw; ax++) {
                if (!solid[y + bh][ax] && !reserved[y + bh][ax]) {
                    ground[y + bh][ax] = groundUnder === 'grass' ? 'pavement' : ground[y + bh][ax];
                }
            }
        }
        return true;
    };
    // =========================================================
    // 7. PLACE ALL 20 REAL WALKABLE SHOPS & ICONIC LANDMARKS!
    // =========================================================
    // --- RUGBY CENTRAL SHOPPING CENTRE ---
    placeBuilding({
        id: 'rugby_central_ext',
        spriteKey: 'rugby_central',
        x: 64, y: 54, w: 26, h: 15,
        doorX: 83,
        signText: 'RUGBY CENTRAL MALL', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_central', targetSpawnX: 16, targetSpawnY: 19, stampId: 'rugby_central',
        extraHeadroomPx: 14
    });
    solid[68][82] = false;
    solid[68][84] = false;
    warps.push({ x: 82, y: 68, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' }, { x: 84, y: 68, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' });
    // --- MARKET PLACE FRAMING BUILDINGS ---
    placeBuilding({
        id: 'the_crown_ext',
        spriteKey: 'shop_pub_tudor',
        x: 94, y: 72, w: 7, h: 6,
        doorX: 97,
        signText: 'THE CROWN', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_crown', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_crown',
        groundUnder: 'cobble_warm', extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'molino_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 112, y: 78, w: 6, h: 4,
        doorX: 115,
        signText: 'MOLINO COFFEE', signBg: '#78350f', signFg: '#fef3c7',
        targetMap: 'molino_coffee', targetSpawnX: 6, targetSpawnY: 8, stampId: 'molino_coffee',
        groundUnder: 'cobble_warm', extraHeadroomPx: 54
    });
    // --- NORTH STREET WEST SHOPS ---
    placeBuilding({
        id: 'north_st_barber_ext',
        spriteKey: 'shop_bookshop',
        x: 95, y: 46, w: 7, h: 5,
        doorX: 98,
        signText: 'NORTH ST BARBERS', signBg: '#1e3a8a', signFg: '#f8fafc',
        extraHeadroomPx: 28
    });
    clearRect(94, 51, 102, 52, 'cobble', true);
    inspectables.push({
        x: 98, y: 50, title: 'North Street Barbers & Newsagent',
        lines: ['A bustling traditional barbershop halfway up North Street with a classic red-and-white pole!']
    });
    placeBuilding({
        id: 'greek_zante_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 95, y: 58, w: 7, h: 5,
        doorX: 98,
        signText: 'GREEK ZANTE', signBg: '#0369a1', signFg: '#fef9c3',
        extraHeadroomPx: 38
    });
    clearRect(94, 63, 102, 64, 'cobble', true);
    inspectables.push({
        x: 98, y: 62, title: 'Greek Zante Taverna (North St)',
        lines: ['Mouth-watering aromas of grilled souvlaki and warm flatbread drift onto North Street!']
    });
    // --- NORTH STREET & BANK STREET (INDEPENDENT QUARTER!) ---
    placeBuilding({
        id: 'courthouse_ext',
        spriteKey: 'shop_pub_tudor',
        x: 109, y: 44, w: 6, h: 5,
        doorX: 111,
        signText: 'THE COURTHOUSE', signBg: '#1e293b', signFg: '#fde047',
        targetMap: 'the_courthouse', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_courthouse',
        extraHeadroomPx: 28
    });
    placeBuilding({
        id: 'wild_and_free_ext',
        spriteKey: 'shop_boutique',
        x: 117, y: 44, w: 6, h: 5,
        doorX: 120,
        signText: 'WILD & FREE', signBg: '#15803d', signFg: '#fef9c3',
        targetMap: 'wild_and_free', targetSpawnX: 6, targetSpawnY: 8, stampId: 'wild_and_free',
        extraHeadroomPx: 32
    });
    placeBuilding({
        id: 'carvells_ext',
        spriteKey: 'shop_bookshop',
        x: 125, y: 44, w: 7, h: 5,
        doorX: 128,
        signText: 'CARVELLS', signBg: '#1d4ed8', signFg: '#ffffff',
        extraHeadroomPx: 32
    });
    inspectables.push({
        x: 128, y: 48, title: 'Carvells Electrical (Bank St)',
        lines: ['A classic Rugby Independent Quarter shopfront! Window display full of vintage radios & appliances.']
    });
    placeBuilding({
        id: 'terracotta_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 134, y: 44, w: 7, h: 5,
        doorX: 137,
        signText: 'TERRACOTTA', signBg: '#9a3412', signFg: '#fef3c7',
        extraHeadroomPx: 38
    });
    inspectables.push({
        x: 137, y: 48, title: 'Terracotta Kitchen (Bank St)',
        lines: ['Cozy Bank Street independent eatery glowing with terracotta lanterns and potted olive trees!']
    });
    // --- HENRY STREET: RUGBY THEATRE & STELLA CRAFTS ---
    placeBuilding({
        id: 'rugby_theatre_ext',
        spriteKey: 'shop_theatre',
        x: 156, y: 44, w: 10, h: 6,
        doorX: 161,
        signText: 'RUGBY THEATRE', signBg: '#881337', signFg: '#fde047',
        targetMap: 'rugby_theatre', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_theatre',
        extraHeadroomPx: 36
    });
    placeBuilding({
        id: 'stella_ext',
        spriteKey: 'shop_boutique',
        x: 168, y: 45, w: 6, h: 5,
        doorX: 171,
        signText: 'STELLA CRAFTS', signBg: '#0f766e', signFg: '#fef9c3',
        extraHeadroomPx: 30
    });
    inspectables.push({
        x: 171, y: 49, title: 'Stella Interiors & Crafts (Henry St)',
        lines: ['Handmade Warwickshire ceramics, textiles, and framed prints of Rugby Clock Tower!']
    });
    // --- REGENT STREET (FULL 77-TILE INDEPENDENT QUARTER AVENUE!) ---
    placeBuilding({
        id: 'bacco_lounge_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 110, y: 64, w: 8, h: 5,
        doorX: 114,
        signText: 'BACCO LOUNGE', signBg: '#581c87', signFg: '#fef08a',
        targetMap: 'bacco_lounge', targetSpawnX: 7, targetSpawnY: 9, stampId: 'bacco_lounge',
        extraHeadroomPx: 46
    });
    placeBuilding({
        id: 'gray_opticians_ext',
        spriteKey: 'shop_bookshop',
        x: 121, y: 64, w: 7, h: 5,
        doorX: 124,
        signText: 'GRAY OPTICIANS', signBg: '#1e293b', signFg: '#e2e8f0',
        extraHeadroomPx: 30
    });
    inspectables.push({
        x: 124, y: 68, title: 'Gray Opticians (Regent Street)',
        lines: ['Independent Regent Street opticians with crisp brass-framed spectacles in the bow window!']
    });
    placeBuilding({
        id: 'rupert_brooke_ext',
        spriteKey: 'shop_theatre',
        x: 132, y: 64, w: 8, h: 5,
        doorX: 136,
        signText: 'THE RUPERT BROOKE', signBg: '#1e3a8a', signFg: '#f8fafc',
        targetMap: 'rupert_brooke', targetSpawnX: 7, targetSpawnY: 9, stampId: 'rupert_brooke',
        extraHeadroomPx: 38
    });
    placeBuilding({
        id: 'prezzo_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 143, y: 64, w: 7, h: 5,
        doorX: 146,
        signText: "NEV'S KITCHEN", signBg: '#991b1b', signFg: '#fef3c7',
        extraHeadroomPx: 38
    });
    inspectables.push({
        x: 146, y: 68, title: "Nev's Kitchen & Regent Dining",
        lines: ['A beloved Regent Street dining spot — outdoor café tables line the warm cobbled walkway!']
    });
    placeBuilding({
        id: 'sass_ext',
        spriteKey: 'shop_boutique',
        x: 154, y: 64, w: 7, h: 5,
        doorX: 157,
        signText: 'SASS GIFTS', signBg: '#0f766e', signFg: '#fef9c3',
        targetMap: 'sass_boutique', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sass_boutique',
        extraHeadroomPx: 36
    });
    placeBuilding({
        id: 'regent_wine_ext',
        spriteKey: 'shop_pub_tudor',
        x: 164, y: 64, w: 7, h: 5,
        doorX: 167,
        signText: 'REGENT WINE BAR', signBg: '#7c2d12', signFg: '#fde047',
        extraHeadroomPx: 26
    });
    inspectables.push({
        x: 167, y: 68, title: 'Regent Street Wine Bar',
        lines: ['Standing right near the eastern end of Regent Street where it meets Clifton Road!']
    });
    // --- CHURCHSIDE ARCADE & REVEL BAKERY (North of Church Street) ---
    placeBuilding({
        id: 'churchside_ext',
        spriteKey: 'shop_theatre',
        x: 122, y: 85, w: 12, h: 6,
        doorX: 128,
        signText: 'CHURCHSIDE ARCADE', signBg: '#92400e', signFg: '#fef3c7',
        extraHeadroomPx: 40
    });
    inspectables.push({
        x: 128, y: 90, title: 'Churchside Arcade (La Casa Loco & Independents)',
        lines: ['A charming arcade overlooking St Andrew’s Churchyard, packed with Warwickshire independents!']
    });
    placeBuilding({
        id: 'revel_bakery_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 136, y: 85, w: 7, h: 6,
        doorX: 139,
        signText: 'REVEL BAKERY', signBg: '#b45309', signFg: '#fef9c3',
        extraHeadroomPx: 40
    });
    inspectables.push({
        x: 139, y: 90, title: 'The Revel Bakery (Church Street)',
        lines: ['Warm crusty Warwickshire sourdough loaves and flaky cinnamon buns cooling in the window!']
    });
    // --- ST ANDREW'S PARISH CHURCH & GRAND CHURCHYARD (x=130..172, y=98..134) ---
    fillG(130, 98, 172, 134, 'grass', false, true);
    for (let x = 130; x <= 172; x++) {
        if (x >= 146 && x <= 149)
            continue; // North Lychgate & South Whitehall Path Gate!
        putO(x, 98, 'fence_iron');
        putO(x, 134, 'fence_iron');
    }
    for (let y = 98; y <= 134; y++) {
        if (y >= 114 && y <= 116)
            continue; // West Gate to Little Church St & East Gate to Clifton Rd!
        putO(130, y, 'fence_iron');
        putO(172, y, 'fence_iron');
    }
    clearRect(146, 97, 149, 145, 'cobble', true);
    clearRect(125, 114, 183, 116, 'cobble', true);
    placeBuilding({
        id: 'st_andrews_ext',
        spriteKey: 'st_andrews_church',
        x: 141, y: 103, w: 13, h: 7,
        doorX: 147,
        signText: "ST ANDREW'S CHURCH", signBg: '#334155', signFg: '#fef08a',
        targetMap: 'st_andrews', targetSpawnX: 8, targetSpawnY: 12, stampId: 'st_andrews',
        groundUnder: 'grass', extraHeadroomPx: 165
    });
    for (const [gx, gy] of [
        [134, 102], [134, 107], [136, 121], [140, 125], [154, 121], [158, 125],
        [160, 104], [166, 108], [162, 123], [168, 128]
    ]) {
        putO(gx, gy, 'gravestone');
    }
    for (const [tx, ty] of [[133, 100], [169, 100], [133, 131], [169, 131], [157, 101], [166, 120]]) {
        putO(tx, ty, 'tree_oak');
    }
    // --- LITTLE CHURCH STREET: THE MERCHANTS INN & BELL TEAROOM ---
    placeBuilding({
        id: 'merchants_inn_ext',
        spriteKey: 'shop_pub_tudor',
        x: 115, y: 108, w: 6, h: 6,
        doorX: 118,
        signText: 'MERCHANTS INN', signBg: '#7f1d1d', signFg: '#fef3c7',
        targetMap: 'merchants_inn', targetSpawnX: 7, targetSpawnY: 9, stampId: 'merchants_inn',
        extraHeadroomPx: 26
    });
    clearRect(115, 114, 122, 115, 'cobble', true);
    placeBuilding({
        id: 'church_tearoom_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 115, y: 124, w: 6, h: 5,
        doorX: 118,
        signText: 'BELL TEAROOM', signBg: '#166534', signFg: '#fef9c3',
        extraHeadroomPx: 36
    });
    clearRect(115, 129, 122, 130, 'cobble', true);
    inspectables.push({
        x: 118, y: 128, title: 'Little Church Street Tearoom',
        lines: ['Quiet cream teas beneath the chimes of St Andrew’s Parish Church bells!']
    });
    // --- HIGH STREET SHOPS (54 TILES LONG!) ---
    placeBuilding({
        id: 'hunts_bookshop_ext',
        spriteKey: 'shop_bookshop',
        x: 91, y: 98, w: 6, h: 6,
        doorX: 94,
        signText: "HUNT'S BOOKSHOP", signBg: '#1e3a8a', signFg: '#fef08a',
        targetMap: 'hunts_bookshop', targetSpawnX: 7, targetSpawnY: 9, stampId: 'hunts_bookshop',
        extraHeadroomPx: 26
    });
    clearRect(91, 104, 98, 105, 'cobble_warm', true);
    placeBuilding({
        id: 'high_st_florist_ext',
        spriteKey: 'shop_boutique',
        x: 91, y: 117, w: 6, h: 5,
        doorX: 94,
        signText: 'AVON FLORIST', signBg: '#15803d', signFg: '#fef9c3',
        extraHeadroomPx: 28
    });
    clearRect(91, 122, 98, 123, 'cobble_warm', true);
    inspectables.push({
        x: 94, y: 121, title: 'Avon Valley Florist (High St)',
        lines: ['Buckets of bright Warwickshire sunflowers, roses, and lavender brighten High Street!']
    });
    placeBuilding({
        id: 'golden_lion_ext',
        spriteKey: 'shop_theatre',
        x: 91, y: 132, w: 6, h: 5,
        doorX: 94,
        signText: 'HIGH ST ARCADE', signBg: '#92400e', signFg: '#fef3c7',
        extraHeadroomPx: 30
    });
    clearRect(91, 137, 98, 138, 'cobble_warm', true);
    inspectables.push({
        x: 94, y: 136, title: 'Lower High Street Arcade',
        lines: ['Historic Victorian brickwork marking the southern entrance to High Street near Lawrence Sheriff St!']
    });
    // East side of High St
    placeBuilding({
        id: 'cafe_vin_cinq_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 104, y: 96, w: 5, h: 6,
        doorX: 106,
        signText: 'CAFÉ VIN CINQ', signBg: '#991b1b', signFg: '#ffffff',
        targetMap: 'cafe_vin_cinq', targetSpawnX: 7, targetSpawnY: 9, stampId: 'cafe_vin_cinq',
        extraHeadroomPx: 32
    });
    clearRect(102, 102, 110, 103, 'cobble_warm', true);
    placeBuilding({
        id: 'rare_finds_ext',
        spriteKey: 'shop_boutique',
        x: 104, y: 112, w: 5, h: 6,
        doorX: 106,
        signText: 'RARE FINDS', signBg: '#6b21a8', signFg: '#fef08a',
        targetMap: 'rare_finds', targetSpawnX: 6, targetSpawnY: 8, stampId: 'rare_finds',
        extraHeadroomPx: 22
    });
    clearRect(102, 118, 110, 119, 'cobble_warm', true);
    placeBuilding({
        id: 'rugby_vinyl_ext',
        spriteKey: 'shop_bookshop',
        x: 104, y: 128, w: 5, h: 5,
        doorX: 106,
        signText: 'RUGBY VINYL', signBg: '#312e81', signFg: '#fde047',
        extraHeadroomPx: 26
    });
    clearRect(102, 133, 110, 134, 'cobble_warm', true);
    inspectables.push({
        x: 106, y: 132, title: 'Rugby Vinyl & Records (High St)',
        lines: ['Crates of classic British indie records and Warwickshire punk LPs spin behind the glass!']
    });
    // --- SHEEP STREET SHOPS (66 TILES LONG!) ---
    placeBuilding({
        id: 'the_bull_ext',
        spriteKey: 'shop_pub_tudor',
        x: 63, y: 88, w: 6, h: 6,
        doorX: 66,
        signText: 'THE BULL', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_bull', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_bull',
        extraHeadroomPx: 26
    });
    clearRect(63, 94, 70, 95, 'cobble_warm', true);
    placeBuilding({
        id: 'rama_thai_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 63, y: 108, w: 6, h: 5,
        doorX: 66,
        signText: 'DAVI DELI', signBg: '#b91c1c', signFg: '#fef3c7',
        extraHeadroomPx: 36
    });
    clearRect(63, 113, 70, 114, 'cobble_warm', true);
    inspectables.push({
        x: 66, y: 112, title: 'Davi Deli & Rama Thai (Sheep St)',
        lines: ['Sheep Street’s international foodie stretch — artisan cheeses, fresh olives, and fragrant curry!']
    });
    placeBuilding({
        id: 'plant_me_ext',
        spriteKey: 'shop_boutique',
        x: 63, y: 130, w: 6, h: 5,
        doorX: 66,
        signText: 'PLANT ME', signBg: '#166534', signFg: '#fef9c3',
        extraHeadroomPx: 28
    });
    clearRect(63, 135, 70, 136, 'cobble_warm', true);
    inspectables.push({
        x: 66, y: 134, title: 'Plant Me & Bar 29 (Lower Sheep St)',
        lines: ['Trailing monstera vines and ceramic terrariums fill every shelf of this independent Sheep St shop!']
    });
    // East side of Sheep St
    placeBuilding({
        id: 'sheep_cobblers_ext',
        spriteKey: 'shop_bookshop',
        x: 76, y: 92, w: 6, h: 6,
        doorX: 79,
        signText: 'COBBLERS', signBg: '#9a3412', signFg: '#fef3c7',
        targetMap: 'sheep_cobblers', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sheep_cobblers',
        extraHeadroomPx: 20
    });
    clearRect(74, 98, 82, 99, 'cobble_warm', true);
    placeBuilding({
        id: 'the_hideout_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 76, y: 118, w: 6, h: 5,
        doorX: 79,
        signText: 'THE HIDEOUT', signBg: '#166534', signFg: '#fef9c3',
        targetMap: 'the_hideout', targetSpawnX: 6, targetSpawnY: 8, stampId: 'the_hideout',
        extraHeadroomPx: 42
    });
    clearRect(74, 123, 82, 124, 'cobble_warm', true);
    // --- CHAPEL STREET INDEPENDENT CAFE ---
    placeBuilding({
        id: 'chapel_roasters_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 42, y: 71, w: 7, h: 5,
        doorX: 45,
        signText: 'CHAPEL ROASTERS', signBg: '#0f766e', signFg: '#fef9c3',
        extraHeadroomPx: 38
    });
    clearRect(41, 76, 50, 77, 'cobble', true);
    inspectables.push({
        x: 45, y: 75, title: 'Chapel Street Coffee Roasters',
        lines: ['Small-batch coffee beans roasting right on the corner of Chapel Street and Corporation Street!']
    });
    // --- LITTLE ELBOROW ST: RUGBY ART GALLERY, MUSEUM & LIBRARY ---
    placeBuilding({
        id: 'art_gallery_ext',
        spriteKey: 'art_gallery_museum',
        x: 41, y: 92, w: 13, h: 8,
        doorX: 47,
        signText: 'ART GALLERY & MUSEUM', signBg: '#312e81', signFg: '#fef08a',
        targetMap: 'art_gallery', targetSpawnX: 9, targetSpawnY: 11, stampId: 'art_gallery',
        extraHeadroomPx: 42
    });
    putO(42, 101, 'planter');
    putO(52, 101, 'planter');
    putO(55, 101, 'phonebox');
    // --- ST MATTHEW'S ST: WEBB ELLIS RUGBY FOOTBALL MUSEUM ---
    placeBuilding({
        id: 'webb_ellis_ext',
        spriteKey: 'shop_bookshop',
        x: 42, y: 118, w: 11, h: 6,
        doorX: 47,
        signText: 'WEBB ELLIS MUSEUM', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'webb_ellis_museum', targetSpawnX: 8, targetSpawnY: 10, stampId: 'webb_ellis_museum',
        extraHeadroomPx: 44
    });
    // =========================================================
    // 8. SOUTH OF LAWRENCE SHERIFF ST: STATUE, RUGBY SCHOOL & THE CLOSE!
    // =========================================================
    fillG(33, 151, 183, h - 3, 'grass', false, false);
    // Reserve school grounds & Close pitch before placing Dunchurch / Murray Rd houses
    markReserved(60, 151, 172, h - 3);
    clearRect(61, 152, 71, 160, 'cobble_warm', true);
    heroProps.push({ id: 'webb_ellis_statue', kind: 'webb_ellis_statue', x: 65, y: 154, w: 2, h: 2 });
    solid[155][65] = true;
    solid[155][66] = true;
    inspectables.push({
        x: 65, y: 155, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    }, {
        x: 66, y: 155, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    });
    // Rugby School Gatehouse (Founded 1567)
    clearRect(76, 151, 89, 160, 'cobble_warm', true);
    placeBuilding({
        id: 'rugby_school_ext',
        spriteKey: 'rugby_school',
        x: 78, y: 152, w: 10, h: 5,
        doorX: 83,
        signText: 'RUGBY SCHOOL • 1567', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_school', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_school',
        groundUnder: 'cobble_warm', extraHeadroomPx: 92
    });
    solid[156][82] = false;
    warps.push({
        x: 82, y: 156, targetMap: 'rugby_school', targetX: 8, targetY: 11, targetDir: 'up', label: 'RUGBY SCHOOL', stampId: 'rugby_school'
    });
    // THE CLOSE — Full-Scale Legendary Rugby Pitch! (x=96..148, y=154..170)
    fillG(96, 154, 148, 170, 'pitch_grass', false, true);
    for (let x = 97; x <= 147; x++) {
        ground[154][x] = 'pitch_line_h';
        ground[170][x] = 'pitch_line_h';
    }
    for (let y = 154; y <= 170; y++) {
        ground[y][97] = 'pitch_line_v';
        ground[y][122] = 'pitch_line_v';
        ground[y][147] = 'pitch_line_v';
    }
    ground[162][122] = 'pitch_center';
    heroProps.push({ id: 'goal_west', kind: 'rugby_goalpost', x: 97, y: 160, w: 2, h: 3 });
    heroProps.push({ id: 'goal_east', kind: 'rugby_goalpost', x: 146, y: 160, w: 2, h: 3 });
    // Eastern Close Wildflower Tall Grass (second wild critter habitat!)
    fillG(152, 154, 170, 171, 'tall_grass', false, true);
    for (const [tx, ty] of [[63, 166], [76, 168], [88, 168], [93, 158], [150, 162], [171, 158], [171, 168]]) {
        putO(tx, ty, 'tree_oak');
    }
    // =========================================================
    // 9. HERO LANDMARK: 1887 JUBILEE CLOCK TOWER & OUTDOOR MARKET!
    // =========================================================
    heroProps.push({ id: 'jubilee_clock_tower', kind: 'clock_tower', x: 103, y: 82, w: 4, h: 5 });
    solid[85][104] = true;
    solid[85][105] = true;
    solid[86][104] = true;
    solid[86][105] = true;
    inspectables.push({
        x: 104, y: 86, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    }, {
        x: 105, y: 86, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    });
    // Friday/Saturday Outdoor Market Stalls in Market Place!
    putO(95, 84, 'stall_veg');
    putO(96, 84, 'stall_veg');
    putO(95, 87, 'stall_bakery');
    putO(96, 87, 'stall_bakery');
    putO(109, 85, 'stall_craft');
    putO(110, 85, 'stall_craft');
    putO(109, 88, 'stall_food');
    putO(110, 88, 'stall_food');
    // =========================================================
    // 10. FILL EVERY SINGLE STREET WITH REAL WARWICKSHIRE HOUSES!
    // (Victorian Red-Brick Terraces, Georgian Townhouses & Edwardian Cottages!)
    // =========================================================
    // --- A. OLIVER STREET (West of NW Roundabout — classic Victorian terraces!) ---
    for (const hx of [5, 11, 17]) {
        tryPlaceHouse(hx, 26, 'house_victorian_terrace', 'grass', 'OLIVER STREET', 's');
        tryPlaceHouse(hx, 38, hx === 17 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'OLIVER STREET', 's');
    }
    // --- B. NEWBOLD ROAD (North of NW Roundabout — Edwardian cottages & terraces!) ---
    for (const hy of [5, 13, 19]) {
        tryPlaceHouse(20, hy, hy === 13 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'NEWBOLD ROAD', 's');
        tryPlaceHouse(34, hy, hy === 5 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'NEWBOLD ROAD', 's');
    }
    for (const hy of [6, 15]) {
        tryPlaceHouse(7, hy, 'house_edwardian_cottage', 'grass', 'NEWBOLD CRESCENT', 's');
    }
    // --- C. RAILWAY TERRACE (North of NE Roundabout — iconic 1850s "Railway Villas"!) ---
    for (const hy of [5, 13, 21]) {
        tryPlaceHouse(176, hy, 'house_victorian_terrace', 'grass', 'RAILWAY TERRACE', 's');
        tryPlaceHouse(191, hy, 'house_victorian_terrace', 'grass', 'RAILWAY TERRACE', 's');
        tryPlaceHouse(198, hy, hy === 13 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'grass', 'RAILWAY TERRACE', 's');
        tryPlaceHouse(205, hy, 'house_edwardian_cottage', 'grass', 'RAILWAY TERRACE', 's');
    }
    inspectables.push({
        x: 194, y: 17, title: 'No. 14 Railway Terrace (1852)',
        lines: ['Historic Victorian "Railway Villas" built in the 1850s for engineers of the London & Birmingham Railway!']
    });
    // --- D. CLIFTON ROAD EAST & MOULTRIE ROAD (Continuous Victorian terraced streets!) ---
    for (const hx of [193, 199, 205]) {
        tryPlaceHouse(hx, 26, 'house_victorian_terrace', 'grass', 'CLIFTON ROAD EAST', 's');
        tryPlaceHouse(hx, 38, hx === 205 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'CLIFTON ROAD EAST', 's');
        tryPlaceHouse(hx, 86, 'house_victorian_terrace', 'grass', 'MOULTRIE ROAD', 's');
        tryPlaceHouse(hx, 98, hx === 199 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'MOULTRIE ROAD', 's');
    }
    // --- E. CLIFTON ROAD OUTER RESIDENTIAL CORRIDOR (East side of Clifton Rd!) ---
    for (const hy of [46, 54, 68, 76, 106, 122, 130]) {
        const k1 = hy % 16 === 6 ? 'house_edwardian_cottage' : 'house_victorian_terrace';
        const k2 = hy % 12 === 2 ? 'house_georgian_townhouse' : 'house_victorian_terrace';
        tryPlaceHouse(191, hy, k1, 'grass', 'CLIFTON ROAD', 's');
        tryPlaceHouse(204, hy, k2, 'grass', 'CLIFTON TERRACE', 's');
    }
    // --- F. LOWER HILLMORTON ROAD & MURRAY ROAD (SE Residential Quarter!) ---
    for (const hx of [193, 199, 205]) {
        tryPlaceHouse(hx, 140, 'house_victorian_terrace', 'grass', 'LOWER HILLMORTON RD', 's');
        tryPlaceHouse(hx, 152, hx === 199 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'LOWER HILLMORTON RD', 's');
    }
    for (const hy of [156, 164, 171]) {
        tryPlaceHouse(176, hy, hy === 164 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'MURRAY ROAD', 's');
        tryPlaceHouse(191, hy, 'house_victorian_terrace', 'grass', 'MURRAY ROAD', 's');
        tryPlaceHouse(198, hy, 'house_victorian_terrace', 'grass', 'MURRAY ROAD', 's');
        tryPlaceHouse(205, hy, 'house_edwardian_cottage', 'grass', 'MURRAY ROAD', 's');
    }
    // --- G. CORPORATION ST & WARWICK ST OUTER RESIDENTIAL NEIGHBORHOOD (West of Ring Road!) ---
    for (const hy of [46, 54, 68, 76, 84, 92, 100, 107, 118, 126, 134]) {
        const kNear = hy % 3 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace';
        const kFar = hy % 2 === 0 ? 'house_edwardian_cottage' : 'house_victorian_terrace';
        tryPlaceHouse(20, hy, kNear, 'grass', 'WARWICK STREET', 's');
        tryPlaceHouse(8, hy, kFar, 'grass', 'WESTWAY TERRACE', 's');
    }
    // --- H. LAWFORD ROAD & DUNCHURCH ROAD (SW Gyratory Residential Streets!) ---
    for (const hx of [5, 11, 17]) {
        tryPlaceHouse(hx, 140, hx === 11 ? 'house_georgian_townhouse' : 'house_edwardian_cottage', 'grass', 'LAWFORD ROAD', 's');
        tryPlaceHouse(hx, 152, hx === 17 ? 'house_georgian_townhouse' : 'house_edwardian_cottage', 'grass', 'LAWFORD ROAD', 's');
    }
    for (const hy of [159, 167]) {
        tryPlaceHouse(8, hy, 'house_edwardian_cottage', 'grass', 'DUNCHURCH ROAD', 's');
        tryPlaceHouse(20, hy, 'house_georgian_townhouse', 'grass', 'DUNCHURCH ROAD', 's');
        tryPlaceHouse(35, hy, 'house_georgian_townhouse', 'grass', 'DUNCHURCH ROAD', 's');
        tryPlaceHouse(42, hy, 'house_edwardian_cottage', 'grass', 'DUNCHURCH ROAD', 's');
        tryPlaceHouse(50, hy, 'house_georgian_townhouse', 'grass', 'DUNCHURCH ROAD', 's');
    }
    // --- I. INNER TOWN CENTRE HOUSING: FILLING EVERY STREET WITH REAL TERRACES & TOWNHOUSES! ---
    // 1. Evreux Way South Frontage & NW Quarter (between Corporation St & North St)
    for (const hx of [35, 41, 48, 53]) {
        tryPlaceHouse(hx, 38, hx % 2 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'EVREUX WAY', 's');
    }
    // West Chapel St / Corporation St inner residential block (north of Chapel St, west of Rugby Central!)
    for (const hy of [47, 56, 64]) {
        tryPlaceHouse(35, hy, hy === 56 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'CORPORATION STREET', 's');
        tryPlaceHouse(43, hy, hy === 47 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'pavement', 'CHAPEL STREET', 's');
        tryPlaceHouse(51, hy, 'house_georgian_townhouse', 'pavement', 'CHAPEL STREET', 's');
    }
    tryPlaceHouse(51, 71, 'house_georgian_townhouse', 'pavement', 'CHAPEL STREET', 's');
    tryPlaceHouse(35, 71, 'house_victorian_terrace', 'pavement', 'CHAPEL STREET', 's');
    // 2. North Street East & West Terraces (filling the full 42-tile length!)
    tryPlaceHouse(95, 38, 'house_georgian_townhouse', 'pavement', 'NORTH STREET', 's');
    tryPlaceHouse(95, 65, 'house_georgian_townhouse', 'pavement', 'NORTH STREET', 's');
    tryPlaceHouse(109, 38, 'house_georgian_townhouse', 'pavement', 'NORTH STREET', 's');
    tryPlaceHouse(116, 38, 'house_victorian_terrace', 'pavement', 'EVREUX WAY', 's');
    tryPlaceHouse(123, 38, 'house_victorian_terrace', 'pavement', 'EVREUX WAY', 's');
    tryPlaceHouse(130, 38, 'house_georgian_townhouse', 'pavement', 'EVREUX WAY', 's');
    tryPlaceHouse(137, 38, 'house_victorian_terrace', 'pavement', 'EVREUX WAY', 's');
    tryPlaceHouse(144, 38, 'house_victorian_terrace', 'pavement', 'EVREUX WAY', 's');
    tryPlaceHouse(156, 38, 'house_victorian_terrace', 'pavement', 'HENRY STREET', 's');
    tryPlaceHouse(163, 38, 'house_victorian_terrace', 'pavement', 'HENRY STREET', 's');
    tryPlaceHouse(170, 38, 'house_georgian_townhouse', 'pavement', 'HENRY STREET', 's');
    tryPlaceHouse(176, 38, 'house_victorian_terrace', 'pavement', 'CLIFTON ROAD', 's');
    // 3. Bank Street & Henry Street South Side Terraces (between Bank St & Regent St!)
    tryPlaceHouse(143, 44, 'house_georgian_townhouse', 'pavement', 'BANK STREET', 's');
    tryPlaceHouse(176, 45, 'house_victorian_terrace', 'pavement', 'HENRY STREET', 's');
    for (const hx of [110, 117, 124, 131, 138, 145]) {
        tryPlaceHouse(hx, 54, hx % 2 === 0 ? 'house_victorian_terrace' : 'house_georgian_townhouse', 'pavement', 'BANK STREET', 's');
    }
    for (const hx of [156, 163, 170, 176]) {
        tryPlaceHouse(hx, 54, hx % 2 === 0 ? 'house_victorian_terrace' : 'house_edwardian_cottage', 'pavement', 'HENRY STREET', 's');
    }
    // 4. Regent Street South Side & Church Street North Side (filling the entire 77-tile Regent / Church block!)
    tryPlaceHouse(173, 64, 'house_georgian_townhouse', 'pavement', 'REGENT STREET', 's');
    for (const hx of [121, 128, 135, 142, 149, 156, 163, 170, 177]) {
        const kind = hx % 3 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace';
        tryPlaceHouse(hx, 75, kind, 'pavement', 'REGENT STREET', 's');
    }
    for (const hx of [145, 152, 159, 166]) {
        tryPlaceHouse(hx, 85, hx % 2 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'CHURCH STREET', 's');
    }
    // 5. Sheep Street (66 tiles long — continuous historic Georgian & Victorian streetscape on BOTH sides!)
    // West side of Sheep St
    tryPlaceHouse(63, 82, 'house_georgian_townhouse', 'pavement', 'SHEEP STREET', 's');
    tryPlaceHouse(63, 96, 'house_georgian_townhouse', 'pavement', 'SHEEP STREET', 's');
    tryPlaceHouse(63, 117, 'house_victorian_terrace', 'pavement', 'SHEEP STREET', 's');
    tryPlaceHouse(63, 138, 'house_georgian_townhouse', 'pavement', 'SHEEP STREET', 's');
    inspectables.push({
        x: 65, y: 100, title: 'No. 42 Sheep Street (Georgian Townhouse)',
        lines: ['A Grade II listed Warwickshire Georgian townhouse with classic sash windows right on Sheep Street!']
    });
    // East side of Sheep St (between Sheep St & High St!)
    tryPlaceHouse(76, 82, 'house_georgian_townhouse', 'pavement', 'SHEEP STREET', 's');
    tryPlaceHouse(83, 82, 'house_victorian_terrace', 'pavement', 'CHAPEL STREET', 's');
    tryPlaceHouse(76, 102, 'house_victorian_terrace', 'pavement', 'SHEEP STREET', 's');
    tryPlaceHouse(84, 106, 'house_georgian_townhouse', 'pavement', 'DRURY PASSAGE', 's');
    tryPlaceHouse(76, 127, 'house_georgian_townhouse', 'pavement', 'SHEEP STREET', 's');
    tryPlaceHouse(76, 136, 'house_victorian_terrace', 'pavement', 'SHEEP STREET', 's');
    tryPlaceHouse(84, 127, 'house_edwardian_cottage', 'pavement', 'HIGH STREET', 's');
    tryPlaceHouse(84, 136, 'house_victorian_terrace', 'pavement', 'HIGH STREET', 's');
    // 6. High Street & Little Church Street (54 tiles long — filling EVERY block down to Lawrence Sheriff St!)
    tryPlaceHouse(91, 107, 'house_georgian_townhouse', 'pavement', 'HIGH STREET', 's');
    tryPlaceHouse(91, 125, 'house_victorian_terrace', 'pavement', 'HIGH STREET', 's');
    tryPlaceHouse(91, 139, 'house_georgian_townhouse', 'pavement', 'HIGH STREET', 's');
    tryPlaceHouse(104, 105, 'house_georgian_townhouse', 'pavement', 'HIGH STREET', 's');
    tryPlaceHouse(104, 121, 'house_georgian_townhouse', 'pavement', 'HIGH STREET', 's');
    tryPlaceHouse(104, 137, 'house_victorian_terrace', 'pavement', 'HIGH STREET', 's');
    // Little Church St west side (between High St & St Andrew's Churchyard!)
    tryPlaceHouse(115, 98, 'house_georgian_townhouse', 'pavement', 'LITTLE CHURCH ST', 's');
    tryPlaceHouse(115, 117, 'house_edwardian_cottage', 'pavement', 'LITTLE CHURCH ST', 's');
    tryPlaceHouse(115, 133, 'house_victorian_terrace', 'pavement', 'LITTLE CHURCH ST', 's');
    tryPlaceHouse(115, 139, 'house_georgian_townhouse', 'pavement', 'LITTLE CHURCH ST', 's');
    // 7. Whitehall Road North Side & Clifton Rd Inner Edge (South & East of St Andrew's Churchyard!)
    for (const hx of [127, 134, 152, 159, 166, 173]) {
        tryPlaceHouse(hx, 138, hx % 2 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'WHITEHALL ROAD', 's');
    }
    for (const hy of [100, 107, 120, 128]) {
        tryPlaceHouse(175, hy, hy % 2 === 0 ? 'house_victorian_terrace' : 'house_georgian_townhouse', 'pavement', 'CLIFTON ROAD', 's');
    }
    // 8. West Cultural Quarter (Little Elborow St, St Matthew's St & Lawrence Sheriff St North!)
    for (const hx of [40, 47, 54]) {
        tryPlaceHouse(hx, 83, hx === 47 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'CHAPEL STREET', 's');
    }
    tryPlaceHouse(56, 94, 'house_georgian_townhouse', 'pavement', 'LITTLE ELBOROW ST', 's');
    for (const hx of [40, 47, 55]) {
        tryPlaceHouse(hx, 108, hx === 47 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'pavement', 'LITTLE ELBOROW ST', 's');
    }
    tryPlaceHouse(55, 118, 'house_georgian_townhouse', 'pavement', "ST MATTHEW'S ST", 's');
    for (const hx of [39, 46, 53]) {
        tryPlaceHouse(hx, 131, hx === 46 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', "ST MATTHEW'S ST", 's');
        tryPlaceHouse(hx, 139, hx === 53 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'pavement', 'LAWRENCE SHERIFF ST', 's');
    }
    // =========================================================
    // 11. POCKET GARDENS, TREE-LINED VERGES & VICTORIAN STREET FURNITURE!
    // =========================================================
    // East Church St / Clifton Rd Pocket Garden (just NW of East Roundabout!)
    fillG(173, 83, 181, 90, 'grass', false, true);
    ground[85][175] = 'grass_flower';
    ground[88][179] = 'grass_flower';
    putO(175, 86, 'tree_oak');
    putO(179, 86, 'tree_oak');
    putO(177, 89, 'bench');
    // Evreux Boulevard Pocket Garden (north of Rugby Central!)
    fillG(64, 39, 89, 51, 'grass', false, true);
    ground[43][70] = 'grass_flower';
    ground[47][82] = 'grass_flower';
    putO(68, 42, 'tree_oak');
    putO(77, 45, 'tree_oak');
    putO(85, 42, 'tree_oak');
    putO(72, 49, 'bench');
    putO(81, 49, 'bench');
    // Subtle decorative back-garden trees on outer edges
    for (const [tx, ty] of [
        [5, 50], [5, 74], [5, 104], [5, 128], [5, 168],
        [211, 50], [211, 74], [211, 110], [211, 132], [211, 166]
    ]) {
        if (!solid[ty][tx])
            putO(tx, ty, 'tree_oak');
    }
    // Ornate Victorian Lamp Posts along every full-length street!
    const lampSpots = [
        // Market Place
        [101, 80], [108, 80], [101, 90], [108, 90],
        // North Street
        [103, 42], [107, 42], [103, 54], [107, 54], [103, 66], [107, 66],
        // Regent Street (77 tiles!)
        [113, 72], [125, 72], [137, 72], [149, 72], [161, 72], [173, 72],
        // Bank & Henry St
        [116, 51], [132, 51], [148, 51], [153, 42], [153, 60],
        // Church Street
        [126, 92], [140, 92], [154, 92], [168, 92],
        // Chapel Street
        [40, 80], [54, 80], [68, 80], [84, 80],
        // High Street (54 tiles!)
        [99, 98], [101, 108], [99, 120], [101, 132], [99, 142],
        // Sheep Street (66 tiles!)
        [71, 86], [73, 98], [71, 112], [73, 126], [71, 140],
        // Ring Road sidewalks
        [46, 36], [82, 36], [126, 36], [162, 36],
        [46, 146], [76, 146], [112, 146], [148, 146], [170, 146],
        [28, 52], [28, 88], [28, 124], [188, 52], [188, 112], [188, 134]
    ];
    for (const [lx, ly] of lampSpots) {
        if (!solid[ly][lx] && !overlay[ly][lx])
            putO(lx, ly, 'lamp_post');
    }
    // Red UK Postboxes, Benches & Planters
    putO(93, 79, 'postbox');
    putO(109, 77, 'postbox');
    putO(152, 69, 'postbox');
    putO(192, 32, 'postbox');
    putO(99, 91, 'bench');
    putO(110, 91, 'bench');
    putO(103, 80, 'planter');
    putO(106, 80, 'planter');
    putO(80, 113, 'bench');
    putO(86, 113, 'planter');
    // Blue Heritage Plaque: Sir Norman Lockyer (Sheep Street!)
    putO(70, 102, 'plaque_post');
    inspectables.push({
        x: 70, y: 102, title: 'Blue Plaque: Sir Norman Lockyer',
        lines: [
            'Born on Sheep Street, Rugby in 1836! Sir Norman Lockyer co-discovered HELIUM in the Sun’s spectrum and founded the journal Nature!'
        ],
        plaqueId: 'norman_lockyer'
    });
    // =========================================================
    // 12. LIVELY RUGBY TOWNSFOLK, RESIDENTS & MARKET TRADERS (NPCs)
    // =========================================================
    npcs.push({
        id: 'market_veg_trader',
        name: 'FARMER GEORGE',
        role: 'Market Stallholder',
        sprite: 'trader',
        x: 95, y: 83, dir: 'down',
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
    }, {
        id: 'market_baker',
        name: 'ROSIE',
        role: 'Market Baker',
        sprite: 'barista',
        x: 95, y: 86, dir: 'down',
        dialogue: ['Warm croissants & Warwickshire bakes straight from the Market Place ovens!'],
        shopId: 'market_bake',
        shopName: 'MARKET BAKERY',
        shopItems: [
            { itemId: 'revel_sourdough', price: 4 },
            { itemId: 'hideout_cake', price: 5 }
        ]
    }, {
        id: 'town_welcomer',
        name: 'GUIDE AMELIA',
        role: 'Rugby Town Guide',
        sprite: 'townsperson_a',
        x: 102, y: 88, dir: 'right',
        dialogue: [
            'Welcome to full-scale RUGBY TOWN CENTRE (CV21), Warwickshire! Right behind you stands our famous 1887 Jubilee Clock Tower!',
            'Every street is proportioned like real Rugby — lined with Georgian townhouses, Victorian red-brick terraces, 20 walkable shops, and all 5 real roundabouts!',
            'Hold SHIFT to jog (or visit Sheep St Cobblers for Turbo Brogues!), and press M anytime for the Town Map & Fast Travel!'
        ]
    }, {
        id: 'high_st_stroller',
        name: 'JACK',
        sprite: 'townsperson_b',
        x: 100, y: 109, dir: 'left',
        wanderRadius: 2,
        dialogue: [
            'This is High Street! Hunt’s Bookshop, Café Vin Cinq, and Rare Finds sit nestled right among historic Warwickshire townhouses.',
            'Head south and you’ll cross Lawrence Sheriff Street right opposite Rugby School!'
        ]
    }, {
        id: 'sheep_st_local',
        name: 'CHARLOTTE',
        sprite: 'walker',
        x: 72, y: 104, dir: 'right',
        wanderRadius: 2,
        dialogue: [
            'Sheep Street runs all the way from Chapel Street down to Lawrence Sheriff Street — lined tightly with historic cottages, Georgian homes, and pubs!',
            'Don’t miss The Bull, Sheep Street Cobblers, The Hideout café, and Sir Norman Lockyer’s Helium blue plaque!'
        ]
    }, {
        id: 'regent_st_shopper',
        name: 'HARRY',
        sprite: 'artist',
        x: 132, y: 71, dir: 'up',
        wanderRadius: 2,
        dialogue: [
            'Welcome to Regent Street in Rugby’s Independent Quarter — 77 tiles of independent shops, cafés, and classic Victorian terraces!',
            'Follow it east to Clifton Road and you’ll see the Victorian houses lining Clifton Rd and Moultrie Rd!'
        ]
    }, {
        id: 'church_st_walker',
        name: 'MARGARET',
        sprite: 'townsperson_a',
        x: 147, y: 96, dir: 'down',
        dialogue: [
            'St Andrew’s Parish Church sits inside its leafy churchyard right off Church Street.',
            'Follow Church Street east to the Clifton Road roundabout, or walk down Little Church Street to The Merchants Inn!'
        ]
    }, {
        id: 'school_student',
        name: 'THEO',
        sprite: 'student',
        x: 118, y: 162, dir: 'left',
        wanderRadius: 3,
        dialogue: [
            'You’re standing on THE CLOSE — the exact field where William Webb Ellis picked up the ball and ran in 1823!',
            'Step inside Rugby School Hall to challenge Coach Ellis, or walk west past Dunchurch Rd’s Georgian townhouses to the Warwick St Gyratory!'
        ]
    }, {
        id: 'park_ranger',
        name: 'RANGER BEN',
        sprite: 'walker',
        x: 106, y: 24, dir: 'down',
        dialogue: [
            'Welcome to Caldecott Park! Walk through the tall grass meadows to encounter wild Warwickshire critters!',
            'Just east of the park is Railway Terrace, lined with 1850s Victorian Railway Villas leading up to Rugby Station!'
        ]
    }, {
        id: 'museum_fan',
        name: 'NINA',
        sprite: 'student',
        x: 49, y: 103, dir: 'up',
        dialogue: [
            'North is the Rugby Art Gallery & Museum (Roman Tripontium finds & free critter healing!).',
            'South along St Matthew’s St is the Webb Ellis Rugby Football Museum — the original 1842 Gilbert ball workshop!'
        ]
    }, {
        id: 'gyratory_cyclist',
        name: 'CALLUM',
        sprite: 'walker',
        x: 38, y: 145, dir: 'left',
        dialogue: [
            'Ahead is the Warwick Street / Dunchurch Road Gyratory — linking Lawford Rd, Dunchurch Rd, and Lawrence Sheriff St!',
            'All the terraced homes and Edwardian cottages along Warwick St and Lawford Rd surround this junction!'
        ]
    }, {
        id: 'railway_terrace_resident',
        name: 'EVELYN',
        sprite: 'townsperson_a',
        x: 188, y: 18, dir: 'left',
        dialogue: [
            'Good morning from Railway Terrace! These red-brick Victorian terraces were built right after Rugby Railway Station opened!',
            'Follow Railway Terrace south through the roundabout and you’re straight onto Clifton Road and Regent Street.'
        ]
    });
    // =========================================================
    // 13. STREET, RESIDENTIAL & ROUNDABOUT NAME ZONES!
    // =========================================================
    const zones = [
        { name: 'CALDECOTT PARK', subtitle: 'Tall Grass, Duck Pond & Bandstand', x: 44, y: 2, w: 128, h: 30, music: 'park' },
        { name: 'NEWBOLD ROAD', subtitle: 'Residential Terraces • A426 North', x: 3, y: 2, w: 40, h: 24, music: 'overworld' },
        { name: 'RAILWAY TERRACE', subtitle: '1850s Victorian Villas → Station', x: 173, y: 2, w: 40, h: 24, music: 'overworld' },
        { name: 'NW ROUNDABOUT', subtitle: 'Corporation St • Evreux Way • A426', x: 23, y: 27, w: 14, h: 14, music: 'overworld' },
        { name: 'NE ROUNDABOUT', subtitle: 'Evreux Way • Railway Terrace • Clifton Rd', x: 179, y: 27, w: 14, h: 14, music: 'overworld' },
        { name: 'EAST ROUNDABOUT', subtitle: 'Church St • Clifton Rd • Moultrie Rd', x: 179, y: 87, w: 14, h: 14, music: 'overworld' },
        { name: 'SE ROUNDABOUT', subtitle: 'Clifton Rd • Whitehall Rd • Hillmorton', x: 179, y: 141, w: 14, h: 14, music: 'overworld' },
        { name: 'DUNCHURCH GYRATORY', subtitle: 'Warwick St • Lawford Rd • A426', x: 23, y: 141, w: 15, h: 15, music: 'overworld' },
        { name: 'OLIVER STREET', subtitle: 'Victorian Terraces • West Rugby', x: 3, y: 26, w: 20, h: 18, music: 'overworld' },
        { name: 'EVREUX WAY (B5414)', subtitle: 'Northern Ring Road', x: 38, y: 32, w: 140, h: 6, music: 'overworld' },
        { name: 'CORPORATION & WARWICK ST', subtitle: 'Western Ring Road & Terraces', x: 4, y: 44, w: 29, h: 96, music: 'overworld' },
        { name: 'CLIFTON ROAD & MOULTRIE RD', subtitle: 'Victorian Terraces • East Rugby', x: 184, y: 42, w: 29, h: 98, music: 'overworld' },
        { name: 'LAWFORD & DUNCHURCH RD', subtitle: 'Georgian & Edwardian Cottages', x: 3, y: 141, w: 56, h: 36, music: 'overworld' },
        { name: 'MURRAY & HILLMORTON RD', subtitle: 'Victorian Terraced Quarter', x: 173, y: 141, w: 40, h: 36, music: 'overworld' },
        { name: 'LAWRENCE SHERIFF ST', subtitle: 'Rugby School & Whitehall Rd', x: 38, y: 145, w: 140, h: 6, music: 'overworld' },
        { name: 'RUGBY CENTRAL', subtitle: 'Market Mall Shopping Centre', x: 61, y: 52, w: 31, h: 25, music: 'overworld' },
        { name: 'NORTH STREET', subtitle: 'CV21 • Evreux Way to Market Place', x: 93, y: 38, w: 15, h: 40, music: 'overworld' },
        { name: 'BANK STREET', subtitle: 'Independent Quarter & Terraces', x: 108, y: 38, w: 44, h: 22, music: 'overworld' },
        { name: 'HENRY STREET', subtitle: 'Rugby Theatre & Victorian Terraces', x: 152, y: 38, w: 31, h: 22, music: 'overworld' },
        { name: 'REGENT STREET', subtitle: 'Independent Quarter Avenue', x: 108, y: 63, w: 75, h: 17, music: 'overworld' },
        { name: 'MARKET PLACE', subtitle: '1887 Jubilee Clock Tower', x: 92, y: 77, w: 27, h: 16, music: 'overworld' },
        { name: 'CHAPEL STREET', subtitle: 'West Town Centre & Townhouses', x: 33, y: 70, w: 59, h: 18, music: 'overworld' },
        { name: 'CHURCH STREET', subtitle: "St Andrew's Parish Church", x: 119, y: 84, w: 60, h: 13, music: 'overworld' },
        { name: "ST ANDREW'S CHURCHYARD", subtitle: 'Church Street', x: 129, y: 97, w: 44, h: 38, music: 'park' },
        { name: 'LITTLE CHURCH STREET', subtitle: 'The Merchants Inn & Cottages', x: 114, y: 97, w: 14, h: 48, music: 'overworld' },
        { name: 'HIGH STREET', subtitle: 'Historic Pedestrian Shopping Spine', x: 90, y: 93, w: 23, h: 52, music: 'overworld' },
        { name: 'SHEEP STREET', subtitle: 'Historic Shops & Georgian Homes', x: 62, y: 81, w: 27, h: 64, music: 'overworld' },
        { name: 'LITTLE ELBOROW ST', subtitle: 'Art Gallery, Museum & Terraces', x: 33, y: 89, w: 28, h: 26, music: 'overworld' },
        { name: "ST MATTHEW'S STREET", subtitle: 'Webb Ellis Museum & Cottages', x: 33, y: 116, w: 28, h: 29, music: 'overworld' },
        { name: 'RUGBY SCHOOL & THE CLOSE', subtitle: 'Birthplace of Rugby (1823)', x: 60, y: 151, w: 112, h: 26, music: 'park' }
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
        roundabouts,
        zones
    };
}
