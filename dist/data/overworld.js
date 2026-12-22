// Real-scale Rugby Town Centre (CV21): ~3.5m/tile matching GPS proportions (~616m E-W × ~518m N-S)!
export const OVERWORLD_W = 176;
export const OVERWORLD_H = 148;
export const OVERWORLD_DOORS = {
    hunts_bookshop: { overworldX: 75, overworldY: 87 },
    cafe_vin_cinq: { overworldX: 88, overworldY: 85 },
    rare_finds: { overworldX: 88, overworldY: 97 },
    the_bull: { overworldX: 51, overworldY: 77 },
    sheep_cobblers: { overworldX: 65, overworldY: 80 },
    the_hideout: { overworldX: 65, overworldY: 100 },
    the_crown: { overworldX: 78, overworldY: 62 },
    molino_coffee: { overworldX: 98, overworldY: 66 },
    rugby_central: { overworldX: 65, overworldY: 54 },
    bacco_lounge: { overworldX: 97, overworldY: 54 },
    rupert_brooke: { overworldX: 116, overworldY: 54 },
    sass_boutique: { overworldX: 134, overworldY: 54 },
    wild_and_free: { overworldX: 102, overworldY: 39 },
    rugby_theatre: { overworldX: 136, overworldY: 41 },
    st_andrews: { overworldX: 121, overworldY: 91 },
    merchants_inn: { overworldX: 96, overworldY: 93 },
    art_gallery: { overworldX: 36, overworldY: 81 },
    webb_ellis_museum: { overworldX: 36, overworldY: 101 },
    rugby_school: { overworldX: 67, overworldY: 126 },
    the_courthouse: { overworldX: 93, overworldY: 39 }
};
export function buildOverworld() {
    const w = OVERWORLD_W;
    const h = OVERWORLD_H;
    const ground = Array.from({ length: h }, () => Array.from({ length: w }, () => 'grass'));
    const overlay = Array.from({ length: h }, () => Array.from({ length: w }, () => null));
    const solid = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
    const warps = [];
    const npcs = [];
    const inspectables = [];
    const signs = [];
    const heroProps = [];
    const buildings = [];
    const fillG = (x0, y0, x1, y1, t, isSolid = false) => {
        for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
            for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
                ground[y][x] = t;
                solid[y][x] = isSolid;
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
    const clearRect = (x0, y0, x1, y1, t) => {
        for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
            for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
                ground[y][x] = t;
                overlay[y][x] = null;
                solid[y][x] = false;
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
    // Base urban town centre Yorkstone paving inside the Ring Road (x=25..149, y=31..115)
    fillG(25, 31, 149, 115, 'pavement', false);
    // Subtle leafy residential verges outside the Ring Road
    fillG(3, 31, 19, 115, 'grass', false);
    fillG(155, 31, 172, 115, 'grass', false);
    for (const [tx, ty] of [
        [6, 36], [11, 44], [7, 55], [13, 62], [6, 74], [12, 84], [7, 96], [13, 105],
        [160, 36], [166, 46], [161, 58], [167, 68], [161, 86], [167, 96], [161, 107]
    ]) {
        putO(tx, ty, 'tree_oak');
    }
    // =========================================================
    // 2. CALDECOTT PARK (North of Evreux Way — x=27..147, y=2..24)
    // =========================================================
    fillG(27, 2, 147, 24, 'grass', false);
    // Scattered Warwickshire wildflowers
    for (let x = 30; x <= 144; x += 6) {
        if (ground[4][x] === 'grass')
            ground[4][x] = 'grass_flower';
        if (ground[21][x] === 'grass')
            ground[21][x] = 'grass_flower';
    }
    // Ornate Iron Park Railings along Evreux Way (y=24) with 3 wide pedestrian gates!
    for (let x = 28; x <= 146; x++) {
        if (x >= 48 && x <= 50)
            continue; // West Park Gate
        if (x >= 85 && x <= 89)
            continue; // Main Central Park Gate (facing North St!)
        if (x >= 122 && x <= 124)
            continue; // East Park Gate
        putO(x, 24, 'fence_iron');
    }
    // Caldecott Park footpaths
    clearRect(85, 14, 89, 24, 'cobble_warm');
    clearRect(48, 18, 50, 24, 'cobble_warm');
    clearRect(122, 18, 124, 24, 'cobble_warm');
    clearRect(48, 18, 124, 20, 'cobble_warm');
    clearRect(81, 9, 92, 15, 'cobble_warm');
    // Duck Pond (west side of park — ducks swim around (61, 12)!)
    fillG(54, 8, 68, 16, 'water', true);
    // Victorian Bandstand (centre of Caldecott Park)
    heroProps.push({ id: 'caldecott_bandstand', kind: 'park_bandstand', x: 84, y: 10, w: 5, h: 4 });
    for (let y = 11; y <= 13; y++)
        for (let x = 85; x <= 87; x++)
            solid[y][x] = true;
    // TALL GRASS MEADOWS (Wild Warwickshire Critters!)
    fillG(31, 5, 46, 16, 'tall_grass', false);
    fillG(97, 5, 118, 15, 'tall_grass', false);
    fillG(128, 6, 143, 16, 'tall_grass', false);
    // Park Mature Oaks & Benches
    for (const [tx, ty] of [
        [29, 3], [30, 20], [50, 5], [72, 6], [76, 14], [94, 6], [122, 5], [125, 13], [145, 4], [144, 20]
    ]) {
        putO(tx, ty, 'tree_oak');
    }
    putO(83, 22, 'bench');
    putO(91, 22, 'bench');
    putO(70, 17, 'bench');
    putO(106, 17, 'bench');
    putO(52, 22, 'bench');
    putO(120, 22, 'bench');
    signs.push({ x: 84, y: 23, w: 6, text: 'CALDECOTT PARK', bg: '#15803d', fg: '#fef9c3' });
    // =========================================================
    // 3. REAL RUGBY RING ROAD & ALL 5 BRITISH ROUNDABOUTS!
    // =========================================================
    const roundabouts = [
        {
            id: 'rb_nw',
            name: 'CORPORATION ST / EVREUX WAY',
            cx: 22,
            cy: 28,
            outerRadius: 6.2,
            islandRadius: 2.8,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_ne',
            name: 'EVREUX WAY / RAILWAY TERRACE',
            cx: 152,
            cy: 28,
            outerRadius: 5.8,
            islandRadius: 2.5,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_east',
            name: 'CHURCH ST / CLIFTON RD',
            cx: 152,
            cy: 76,
            outerRadius: 5.4,
            islandRadius: 2.3,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: false
        },
        {
            id: 'rb_se',
            name: 'CLIFTON RD / WHITEHALL RD',
            cx: 152,
            cy: 118,
            outerRadius: 6.0,
            islandRadius: 2.7,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_sw',
            name: 'WARWICK ST / DUNCHURCH GYRATORY',
            cx: 22,
            cy: 118,
            outerRadius: 7.0,
            islandRadius: 3.2,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        }
    ];
    // --- North Ring Road: Evreux Way (B5414) y=26..30 ---
    fillG(3, 25, 172, 25, 'pavement', false);
    fillG(3, 26, 172, 30, 'asphalt', false);
    fillG(3, 31, 172, 31, 'pavement', false);
    for (let x = 30; x <= 144; x++)
        ground[28][x] = 'asphalt_dash_h';
    // Outbound West: Oliver St
    for (let x = 4; x <= 14; x++)
        ground[28][x] = 'asphalt_dash_h';
    // Outbound East: Clifton Rd East
    for (let x = 160; x <= 171; x++)
        ground[28][x] = 'asphalt_dash_h';
    // --- West Ring Road: Corporation St & Warwick St (A426) x=20..24 ---
    fillG(19, 2, 19, 145, 'pavement', false);
    fillG(20, 2, 24, 145, 'asphalt', false);
    fillG(25, 2, 25, 145, 'pavement', false);
    for (let y = 36; y <= 109; y++)
        ground[y][22] = 'asphalt_dash_v';
    // Outbound North: Newbold Rd (A426)
    for (let y = 3; y <= 20; y++)
        ground[y][22] = 'asphalt_dash_v';
    // Outbound South: Dunchurch Rd (A426)
    for (let y = 127; y <= 144; y++)
        ground[y][22] = 'asphalt_dash_v';
    // --- East Ring Road: Clifton Rd (B5414) x=150..154 ---
    fillG(149, 2, 149, 145, 'pavement', false);
    fillG(150, 2, 154, 145, 'asphalt', false);
    fillG(155, 2, 155, 145, 'pavement', false);
    for (let y = 36; y <= 69; y++)
        ground[y][152] = 'asphalt_dash_v';
    for (let y = 83; y <= 110; y++)
        ground[y][152] = 'asphalt_dash_v';
    // Outbound North: Railway Terrace (→ Rugby Station)
    for (let y = 3; y <= 20; y++)
        ground[y][152] = 'asphalt_dash_v';
    // Outbound South: Murray Rd
    for (let y = 126; y <= 144; y++)
        ground[y][152] = 'asphalt_dash_v';
    // --- South Ring Road: Lawrence Sheriff St & Whitehall Rd y=116..120 ---
    fillG(3, 115, 172, 115, 'pavement', false);
    fillG(3, 116, 172, 120, 'asphalt', false);
    fillG(3, 121, 172, 121, 'pavement', false);
    for (let x = 31; x <= 144; x++)
        ground[118][x] = 'asphalt_dash_h';
    // Outbound West: Lawford Rd (A428)
    for (let x = 4; x <= 13; x++)
        ground[118][x] = 'asphalt_dash_h';
    // Outbound East: Lower Hillmorton Rd
    for (let x = 160; x <= 171; x++)
        ground[118][x] = 'asphalt_dash_h';
    // --- East Roundabout Outbound Spur: Moultrie Rd / Clifton Spur ---
    fillG(155, 73, 172, 73, 'pavement', false);
    fillG(155, 74, 172, 78, 'asphalt', false);
    fillG(155, 79, 172, 79, 'pavement', false);
    for (let x = 159; x <= 171; x++)
        ground[76][x] = 'asphalt_dash_h';
    // --- Zebra Crossings across Ring Road ---
    // Evreux Way (Caldecott Park Gates)
    for (let y = 26; y <= 30; y++) {
        for (const zx of [48, 49, 50, 85, 86, 87, 88, 122, 123, 124]) {
            ground[y][zx] = 'zebra_h';
        }
    }
    // Lawrence Sheriff St & Whitehall Rd (Webb Ellis Statue, High St & The Close)
    for (let y = 116; y <= 120; y++) {
        for (const zx of [50, 51, 52, 81, 82, 83, 102, 103, 104]) {
            ground[y][zx] = 'zebra_h';
        }
    }
    // Corporation/Warwick St (West crossings at Chapel St & Little Elborow St)
    for (let x = 20; x <= 24; x++) {
        for (const zy of [64, 65, 85, 86]) {
            ground[zy][x] = 'zebra_h';
        }
    }
    // Clifton Rd (East crossings at Regent St & South Churchyard)
    for (let x = 150; x <= 154; x++) {
        for (const zy of [57, 58, 96, 97]) {
            ground[zy][x] = 'zebra_h';
        }
    }
    // UK Highway Direction Signs at Roundabout Approaches!
    signs.push({ x: 12, y: 24, w: 6, text: '← A426 NEWBOLD', bg: '#15803d', fg: '#ffffff' }, { x: 158, y: 24, w: 7, text: 'RUGBY STATION ↑', bg: '#15803d', fg: '#ffffff' }, { x: 159, y: 72, w: 6, text: 'CLIFTON RD →', bg: '#1e3a8a', fg: '#ffffff' }, { x: 158, y: 114, w: 8, text: 'HILLMORTON →', bg: '#15803d', fg: '#ffffff' }, { x: 6, y: 114, w: 7, text: '← A428 LAWFORD', bg: '#15803d', fg: '#ffffff' }, { x: 12, y: 125, w: 7, text: 'A426 DUNCHURCH ↓', bg: '#15803d', fg: '#ffffff' });
    // =========================================================
    // 4. REAL-LENGTH CORE STREETS NETWORK (CV21 PROPORTIONAL!)
    // =========================================================
    // North Street (33 tiles long! Connecting Evreux Way south to Market Place!)
    clearRect(85, 31, 89, 63, 'asphalt');
    for (let y = 32; y <= 61; y++)
        ground[y][87] = 'asphalt_dash_v';
    clearRect(84, 31, 84, 63, 'pavement');
    clearRect(90, 31, 90, 63, 'pavement');
    // Bank Street (36 tiles long! East from North St into Independent Quarter!)
    clearRect(90, 40, 126, 40, 'pavement');
    clearRect(90, 41, 126, 43, 'cobble');
    // Henry Street (26 tiles long! East side of Independent Quarter & Rugby Theatre!)
    clearRect(126, 31, 129, 56, 'cobble');
    clearRect(129, 42, 148, 45, 'cobble');
    // Regent Street (60 tiles long! Grand Independent Quarter avenue right to Clifton Rd!)
    clearRect(90, 55, 149, 55, 'pavement');
    clearRect(90, 56, 149, 59, 'cobble_warm');
    // MARKET PLACE & 1887 CLOCK TOWER PLAZA (The Heart of Rugby!)
    clearRect(73, 63, 101, 77, 'cobble_warm');
    // Chapel Street (49 tiles long! West from Market Place to Corporation St!)
    clearRect(25, 63, 73, 66, 'cobble');
    // Church Street (46 tiles long! Straight east from Market Place into East Roundabout!)
    clearRect(101, 73, 146, 73, 'pavement');
    clearRect(101, 74, 146, 78, 'asphalt');
    for (let x = 103; x <= 144; x++)
        ground[76][x] = 'asphalt_dash_h';
    clearRect(101, 79, 146, 79, 'pavement');
    // Little Church Street (38 tiles long! South from Church St past Merchants Inn & St Andrew's!)
    clearRect(101, 79, 104, 115, 'cobble');
    // High Street (38 tiles long! Historic pedestrianized spine south from Market Place!)
    clearRect(80, 78, 84, 115, 'cobble_warm');
    // Sheep Street (50 tiles long! Historic independent street parallel to High St!)
    clearRect(56, 66, 60, 115, 'cobble_warm');
    // Drury Passage (historic cobbled cut-through connecting Sheep St <-> High St!)
    clearRect(61, 90, 79, 92, 'cobble');
    // Little Elborow Street & Museum Forecourt (31 tiles west from Sheep St to Warwick St!)
    clearRect(25, 82, 56, 87, 'pavement');
    clearRect(27, 66, 29, 115, 'cobble');
    // St Matthew's Street (south of Art Gallery, opposite Rugby School!)
    clearRect(25, 104, 56, 107, 'cobble');
    // Market Mall Plaza & Boulevard paths around Rugby Central
    clearRect(44, 55, 73, 62, 'pavement');
    clearRect(38, 32, 40, 63, 'pavement');
    // =========================================================
    // 5. STAMP CIRCULAR ROUNDABOUT CARRIAGEWAYS & SOLID ISLANDS
    // (Only stamp asphalt strictly inside outerRadius - 0.72 so ZERO square road
    // tile corners ever poke outside the smooth circular Yorkstone kerb!)
    // =========================================================
    for (const rb of roundabouts) {
        const rFillSq = (rb.outerRadius - 0.72) * (rb.outerRadius - 0.72);
        const rWalkSq = (rb.outerRadius + 0.15) * (rb.outerRadius + 0.15);
        const rIslSq = (rb.islandRadius - 0.12) * (rb.islandRadius - 0.12);
        const pad = Math.ceil(rb.outerRadius + 2);
        for (let y = Math.max(2, rb.cy - pad); y <= Math.min(h - 3, rb.cy + pad); y++) {
            for (let x = Math.max(3, rb.cx - pad); x <= Math.min(w - 4, rb.cx + pad); x++) {
                const dx = x - rb.cx;
                const dy = y - rb.cy;
                const dSq = dx * dx + dy * dy;
                if (dSq <= rWalkSq) {
                    if (dSq <= rFillSq) {
                        ground[y][x] = 'asphalt';
                    }
                    overlay[y][x] = null;
                    solid[y][x] = dSq <= rIslSq;
                }
            }
        }
        // Inspectable signpost on exact southernmost solid rim tile of each roundabout island!
        const signY = rb.cy + Math.floor(rb.islandRadius - 0.12);
        inspectables.push({
            x: rb.cx,
            y: signY,
            title: `Roundabout: ${rb.name}`,
            lines: [
                `One of Rugby Town Centre's key ring-road roundabouts (${rb.name}).`,
                'Remember UK Highway Code: give way to traffic from the right and circulate clockwise!'
            ]
        });
    }
    // =========================================================
    // 6. PLACE ALL 20 REAL WALKABLE RUGBY SHOPS + AUTHENTIC TERRACES!
    // =========================================================
    const placeBuilding = (b) => {
        const { x, y, w: bw, h: bh } = b;
        const baseGround = b.groundUnder ?? 'pavement';
        for (let by = y; by < y + bh; by++) {
            for (let bx = x; bx < x + bw; bx++) {
                overlay[by][bx] = null;
                solid[by][bx] = true;
                ground[by][bx] = baseGround;
            }
        }
        const facadeY = y + bh - 1;
        solid[facadeY][b.doorX] = false;
        if (facadeY + 1 < h) {
            solid[facadeY + 1][b.doorX] = false;
            overlay[facadeY + 1][b.doorX] = null;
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
            extraHeadroomPx: b.extraHeadroomPx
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
    // --- RUGBY CENTRAL SHOPPING CENTRE (Northwest of Market Place!) ---
    placeBuilding({
        id: 'rugby_central_ext',
        spriteKey: 'rugby_central',
        x: 46, y: 40, w: 26, h: 15,
        roof: 'roof_slate', wall: 'mall_glass', windowTile: 'mall_glass',
        doorTile: 'door_glass', doorX: 65,
        signText: 'RUGBY CENTRAL MALL', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_central', targetSpawnX: 16, targetSpawnY: 19, stampId: 'rugby_central',
        extraHeadroomPx: 14
    });
    // Triple glass entrance bay spanning tiles 64, 65, 66!
    solid[54][64] = false;
    solid[54][66] = false;
    warps.push({ x: 64, y: 54, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' }, { x: 66, y: 54, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' });
    // --- MARKET PLACE FRAMING BUILDINGS ---
    placeBuilding({
        id: 'the_crown_ext',
        spriteKey: 'shop_pub_tudor',
        x: 75, y: 57, w: 7, h: 6,
        roof: 'roof_terra', wall: 'brick_tudor', windowTile: 'window_pub', awning: 'awning_red',
        doorTile: 'door_pub', doorX: 78,
        signText: 'THE CROWN', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_crown', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_crown',
        groundUnder: 'cobble_warm', extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'molino_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 95, y: 63, w: 6, h: 4,
        roof: 'roof_gold', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 98,
        signText: 'MOLINO COFFEE', signBg: '#78350f', signFg: '#fef3c7',
        targetMap: 'molino_coffee', targetSpawnX: 6, targetSpawnY: 8, stampId: 'molino_coffee',
        groundUnder: 'cobble_warm', extraHeadroomPx: 54
    });
    // --- NORTH STREET WEST TERRACES (Filling the real 33-tile North St walk!) ---
    placeBuilding({
        id: 'north_st_barber_ext',
        spriteKey: 'shop_bookshop',
        x: 75, y: 34, w: 7, h: 5,
        roof: 'roof_blue', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 78,
        signText: 'NORTH ST BARBERS', signBg: '#1e3a8a', signFg: '#f8fafc',
        extraHeadroomPx: 28
    });
    solid[38][78] = true;
    clearRect(74, 39, 83, 40, 'cobble');
    inspectables.push({
        x: 78, y: 38, title: 'North Street Barbers & Newsagent',
        lines: ['A bustling traditional barbershop halfway up North Street with a classic red-and-white pole!']
    });
    placeBuilding({
        id: 'greek_zante_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 75, y: 44, w: 7, h: 5,
        roof: 'roof_blue', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 78,
        signText: 'GREEK ZANTE', signBg: '#0369a1', signFg: '#fef9c3',
        extraHeadroomPx: 38
    });
    solid[48][78] = true;
    clearRect(74, 49, 83, 50, 'cobble');
    inspectables.push({
        x: 78, y: 48, title: 'Greek Zante Taverna (North St)',
        lines: ['Mouth-watering aromas of grilled souvlaki and warm flatbread drift onto North Street!']
    });
    // --- NORTH STREET & BANK STREET (INDEPENDENT QUARTER!) ---
    placeBuilding({
        id: 'courthouse_ext',
        spriteKey: 'shop_pub_tudor',
        x: 91, y: 35, w: 6, h: 5,
        roof: 'roof_slate', wall: 'brick_red', windowTile: 'window_pub',
        doorTile: 'door_pub', doorX: 93,
        signText: 'THE COURTHOUSE', signBg: '#1e293b', signFg: '#fde047',
        targetMap: 'the_courthouse', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_courthouse',
        extraHeadroomPx: 28
    });
    placeBuilding({
        id: 'wild_and_free_ext',
        spriteKey: 'shop_boutique',
        x: 99, y: 35, w: 6, h: 5,
        roof: 'roof_green', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_green',
        doorTile: 'door_wood', doorX: 102,
        signText: 'WILD & FREE', signBg: '#15803d', signFg: '#fef9c3',
        targetMap: 'wild_and_free', targetSpawnX: 6, targetSpawnY: 8, stampId: 'wild_and_free',
        extraHeadroomPx: 32
    });
    placeBuilding({
        id: 'carvells_ext',
        spriteKey: 'shop_bookshop',
        x: 107, y: 35, w: 7, h: 5,
        roof: 'roof_blue', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 110,
        signText: 'CARVELLS', signBg: '#1d4ed8', signFg: '#ffffff',
        extraHeadroomPx: 32
    });
    solid[39][110] = true;
    inspectables.push({
        x: 110, y: 39, title: 'Carvells Electrical (Bank St)',
        lines: ['A classic Rugby Independent Quarter shopfront! Window display full of vintage radios & appliances.']
    });
    placeBuilding({
        id: 'terracotta_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 116, y: 35, w: 7, h: 5,
        roof: 'roof_terra', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_red',
        doorTile: 'door_wood', doorX: 119,
        signText: 'TERRACOTTA', signBg: '#9a3412', signFg: '#fef3c7',
        extraHeadroomPx: 38
    });
    solid[39][119] = true;
    inspectables.push({
        x: 119, y: 39, title: 'Terracotta Kitchen (Bank St)',
        lines: ['Cozy Bank Street independent eatery glowing with terracotta lanterns and potted olive trees!']
    });
    // --- HENRY STREET: RUGBY THEATRE & STELLA INTERIORS ---
    placeBuilding({
        id: 'rugby_theatre_ext',
        spriteKey: 'shop_theatre',
        x: 131, y: 36, w: 10, h: 6,
        roof: 'roof_purple', wall: 'brick_red', windowTile: 'window_modern', awning: 'awning_red',
        doorTile: 'door_glass', doorX: 136,
        signText: 'RUGBY THEATRE', signBg: '#881337', signFg: '#fde047',
        targetMap: 'rugby_theatre', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_theatre',
        extraHeadroomPx: 36
    });
    placeBuilding({
        id: 'stella_ext',
        spriteKey: 'shop_boutique',
        x: 142, y: 37, w: 6, h: 5,
        roof: 'roof_gold', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_teal',
        doorTile: 'door_wood', doorX: 145,
        signText: 'STELLA CRAFTS', signBg: '#0f766e', signFg: '#fef9c3',
        extraHeadroomPx: 30
    });
    solid[41][145] = true;
    inspectables.push({
        x: 145, y: 41, title: 'Stella Interiors & Crafts (Henry St)',
        lines: ['Handmade Warwickshire ceramics, textiles, and framed prints of Rugby Clock Tower!']
    });
    // --- REGENT STREET (FULL 60-TILE INDEPENDENT QUARTER AVENUE!) ---
    placeBuilding({
        id: 'bacco_lounge_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 93, y: 50, w: 8, h: 5,
        roof: 'roof_purple', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_purple',
        doorTile: 'door_wood', doorX: 97,
        signText: 'BACCO LOUNGE', signBg: '#581c87', signFg: '#fef08a',
        targetMap: 'bacco_lounge', targetSpawnX: 7, targetSpawnY: 9, stampId: 'bacco_lounge',
        extraHeadroomPx: 46
    });
    placeBuilding({
        id: 'gray_opticians_ext',
        spriteKey: 'shop_bookshop',
        x: 103, y: 50, w: 7, h: 5,
        roof: 'roof_slate', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 106,
        signText: 'GRAY OPTICIANS', signBg: '#1e293b', signFg: '#e2e8f0',
        extraHeadroomPx: 30
    });
    solid[54][106] = true;
    inspectables.push({
        x: 106, y: 54, title: 'Gray Opticians (Regent Street)',
        lines: ['Independent Regent Street opticians with crisp brass-framed spectacles in the bow window!']
    });
    placeBuilding({
        id: 'rupert_brooke_ext',
        spriteKey: 'shop_theatre',
        x: 112, y: 50, w: 8, h: 5,
        roof: 'roof_slate', wall: 'brick_red', windowTile: 'window_pub', awning: 'awning_blue',
        doorTile: 'door_pub', doorX: 116,
        signText: 'THE RUPERT BROOKE', signBg: '#1e3a8a', signFg: '#f8fafc',
        targetMap: 'rupert_brooke', targetSpawnX: 7, targetSpawnY: 9, stampId: 'rupert_brooke',
        extraHeadroomPx: 38
    });
    placeBuilding({
        id: 'prezzo_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 122, y: 50, w: 7, h: 5,
        roof: 'roof_terra', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_red',
        doorTile: 'door_wood', doorX: 125,
        signText: "NEV'S KITCHEN", signBg: '#991b1b', signFg: '#fef3c7',
        extraHeadroomPx: 38
    });
    solid[54][125] = true;
    inspectables.push({
        x: 125, y: 54, title: "Nev's Kitchen & Regent Dining",
        lines: ['A beloved Regent Street dining spot — outdoor café tables line the warm cobbled walkway!']
    });
    placeBuilding({
        id: 'sass_ext',
        spriteKey: 'shop_boutique',
        x: 131, y: 50, w: 7, h: 5,
        roof: 'roof_gold', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_teal',
        doorTile: 'door_wood', doorX: 134,
        signText: 'SASS GIFTS', signBg: '#0f766e', signFg: '#fef9c3',
        targetMap: 'sass_boutique', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sass_boutique',
        extraHeadroomPx: 36
    });
    placeBuilding({
        id: 'regent_wine_ext',
        spriteKey: 'shop_pub_tudor',
        x: 140, y: 50, w: 7, h: 5,
        roof: 'roof_terra', wall: 'brick_tudor', windowTile: 'window_pub', awning: 'awning_gold',
        doorTile: 'door_pub', doorX: 143,
        signText: 'REGENT WINE BAR', signBg: '#7c2d12', signFg: '#fde047',
        extraHeadroomPx: 26
    });
    solid[54][143] = true;
    inspectables.push({
        x: 143, y: 54, title: 'Regent Street Wine Bar',
        lines: ['Standing right near the eastern end of Regent Street where it meets Clifton Road!']
    });
    // --- CHURCHSIDE ARCADE & REVEL BAKERY (North of Church Street) ---
    placeBuilding({
        id: 'churchside_ext',
        spriteKey: 'shop_theatre',
        x: 106, y: 66, w: 12, h: 6,
        roof: 'roof_terra', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 112,
        signText: 'CHURCHSIDE ARCADE', signBg: '#92400e', signFg: '#fef3c7',
        extraHeadroomPx: 40
    });
    solid[71][112] = true;
    inspectables.push({
        x: 112, y: 71, title: 'Churchside Arcade (La Casa Loco & Independents)',
        lines: ['A charming arcade overlooking St Andrew’s Churchyard, packed with Warwickshire independents!']
    });
    placeBuilding({
        id: 'revel_bakery_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 120, y: 66, w: 7, h: 6,
        roof: 'roof_gold', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 123,
        signText: 'REVEL BAKERY', signBg: '#b45309', signFg: '#fef9c3',
        extraHeadroomPx: 40
    });
    solid[71][123] = true;
    inspectables.push({
        x: 123, y: 71, title: 'The Revel Bakery (Church Street)',
        lines: ['Warm crusty Warwickshire sourdough loaves and flaky cinnamon buns cooling in the window!']
    });
    // --- ST ANDREW'S PARISH CHURCH & GRAND CHURCHYARD (x=109..144, y=81..111) ---
    fillG(109, 81, 144, 111, 'grass', false);
    for (let x = 109; x <= 144; x++) {
        if (x >= 120 && x <= 123)
            continue; // North Lychgate & South Whitehall Gate!
        putO(x, 81, 'fence_iron');
        putO(x, 111, 'fence_iron');
    }
    for (let y = 81; y <= 111; y++) {
        if (y >= 93 && y <= 96)
            continue; // West Gate to Little Church St & East Gate to Clifton Rd!
        putO(109, y, 'fence_iron');
        putO(144, y, 'fence_iron');
    }
    clearRect(120, 80, 123, 114, 'cobble');
    clearRect(105, 93, 148, 96, 'cobble');
    placeBuilding({
        id: 'st_andrews_ext',
        spriteKey: 'st_andrews_church',
        x: 115, y: 85, w: 13, h: 7,
        roof: 'roof_slate', wall: 'brick_stone', windowTile: 'window_gothic',
        doorTile: 'door_arch', doorX: 121,
        signText: "ST ANDREW'S CHURCH", signBg: '#334155', signFg: '#fef08a',
        targetMap: 'st_andrews', targetSpawnX: 8, targetSpawnY: 12, stampId: 'st_andrews',
        groundUnder: 'grass', extraHeadroomPx: 165
    });
    for (const [gx, gy] of [
        [112, 85], [112, 89], [114, 100], [117, 103], [126, 100], [130, 103],
        [134, 86], [138, 90], [135, 102], [140, 105]
    ]) {
        putO(gx, gy, 'gravestone');
    }
    for (const [tx, ty] of [[111, 83], [141, 83], [111, 108], [141, 108], [132, 84], [139, 99]]) {
        putO(tx, ty, 'tree_oak');
    }
    // --- LITTLE CHURCH STREET: THE MERCHANTS INN & TEAROOM ---
    placeBuilding({
        id: 'merchants_inn_ext',
        spriteKey: 'shop_pub_tudor',
        x: 93, y: 88, w: 6, h: 6,
        roof: 'roof_terra', wall: 'brick_tudor', windowTile: 'window_pub', awning: 'awning_red',
        doorTile: 'door_pub', doorX: 96,
        signText: 'MERCHANTS INN', signBg: '#7f1d1d', signFg: '#fef3c7',
        targetMap: 'merchants_inn', targetSpawnX: 7, targetSpawnY: 9, stampId: 'merchants_inn',
        extraHeadroomPx: 26
    });
    clearRect(93, 94, 101, 95, 'cobble');
    placeBuilding({
        id: 'church_tearoom_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 93, y: 100, w: 6, h: 5,
        roof: 'roof_green', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_green',
        doorTile: 'door_wood', doorX: 96,
        signText: 'BELL TEAROOM', signBg: '#166534', signFg: '#fef9c3',
        extraHeadroomPx: 36
    });
    solid[104][96] = true;
    clearRect(93, 105, 101, 106, 'cobble');
    inspectables.push({
        x: 96, y: 104, title: 'Little Church Street Tearoom',
        lines: ['Quiet cream teas beneath the chimes of St Andrew’s Parish Church bells!']
    });
    // --- HIGH STREET SHOPS (FULL 38-TILE PEDESTRIANIZED SPINE!) ---
    placeBuilding({
        id: 'hunts_bookshop_ext',
        spriteKey: 'shop_bookshop',
        x: 72, y: 82, w: 6, h: 6,
        roof: 'roof_blue', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 75,
        signText: "HUNT'S BOOKSHOP", signBg: '#1e3a8a', signFg: '#fef08a',
        targetMap: 'hunts_bookshop', targetSpawnX: 7, targetSpawnY: 9, stampId: 'hunts_bookshop',
        extraHeadroomPx: 26
    });
    clearRect(72, 88, 80, 89, 'cobble_warm');
    placeBuilding({
        id: 'high_st_florist_ext',
        spriteKey: 'shop_boutique',
        x: 72, y: 94, w: 6, h: 5,
        roof: 'roof_green', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_green',
        doorTile: 'door_wood', doorX: 75,
        signText: 'AVON FLORIST', signBg: '#15803d', signFg: '#fef9c3',
        extraHeadroomPx: 28
    });
    solid[98][75] = true;
    clearRect(72, 99, 80, 100, 'cobble_warm');
    inspectables.push({
        x: 75, y: 98, title: 'Avon Valley Florist (High St)',
        lines: ['Buckets of bright Warwickshire sunflowers, roses, and lavender brighten High Street!']
    });
    placeBuilding({
        id: 'golden_lion_ext',
        spriteKey: 'shop_theatre',
        x: 72, y: 104, w: 6, h: 5,
        roof: 'roof_gold', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 75,
        signText: 'HIGH ST ARCADE', signBg: '#92400e', signFg: '#fef3c7',
        extraHeadroomPx: 30
    });
    solid[108][75] = true;
    clearRect(72, 109, 80, 110, 'cobble_warm');
    inspectables.push({
        x: 75, y: 108, title: 'Lower High Street Arcade',
        lines: ['Historic Victorian brickwork marking the southern entrance to High Street near Lawrence Sheriff St!']
    });
    // East side of High St
    placeBuilding({
        id: 'cafe_vin_cinq_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 86, y: 80, w: 5, h: 6,
        roof: 'roof_slate', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_red',
        doorTile: 'door_wood', doorX: 88,
        signText: 'CAFÉ VIN CINQ', signBg: '#991b1b', signFg: '#ffffff',
        targetMap: 'cafe_vin_cinq', targetSpawnX: 7, targetSpawnY: 9, stampId: 'cafe_vin_cinq',
        extraHeadroomPx: 32
    });
    clearRect(84, 86, 91, 87, 'cobble_warm');
    placeBuilding({
        id: 'rare_finds_ext',
        spriteKey: 'shop_boutique',
        x: 86, y: 92, w: 5, h: 6,
        roof: 'roof_purple', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_purple',
        doorTile: 'door_wood', doorX: 88,
        signText: 'RARE FINDS', signBg: '#6b21a8', signFg: '#fef08a',
        targetMap: 'rare_finds', targetSpawnX: 6, targetSpawnY: 8, stampId: 'rare_finds',
        extraHeadroomPx: 22
    });
    clearRect(84, 98, 91, 99, 'cobble_warm');
    placeBuilding({
        id: 'rugby_vinyl_ext',
        spriteKey: 'shop_bookshop',
        x: 86, y: 104, w: 5, h: 5,
        roof: 'roof_blue', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 88,
        signText: 'RUGBY VINYL', signBg: '#312e81', signFg: '#fde047',
        extraHeadroomPx: 26
    });
    solid[108][88] = true;
    clearRect(84, 109, 91, 110, 'cobble_warm');
    inspectables.push({
        x: 88, y: 108, title: 'Rugby Vinyl & Records (High St)',
        lines: ['Crates of classic British indie records and Warwickshire punk LPs spin behind the glass!']
    });
    // --- SHEEP STREET SHOPS (FULL 50-TILE HISTORIC AVENUE!) ---
    placeBuilding({
        id: 'the_bull_ext',
        spriteKey: 'shop_pub_tudor',
        x: 48, y: 72, w: 6, h: 6,
        roof: 'roof_terra', wall: 'brick_tudor', windowTile: 'window_pub', awning: 'awning_red',
        doorTile: 'door_pub', doorX: 51,
        signText: 'THE BULL', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_bull', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_bull',
        extraHeadroomPx: 26
    });
    clearRect(48, 78, 56, 79, 'cobble_warm');
    placeBuilding({
        id: 'rama_thai_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 48, y: 86, w: 6, h: 5,
        roof: 'roof_gold', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_red',
        doorTile: 'door_wood', doorX: 51,
        signText: 'DAVI DELI', signBg: '#b91c1c', signFg: '#fef3c7',
        extraHeadroomPx: 36
    });
    solid[90][51] = true;
    clearRect(48, 91, 56, 92, 'cobble_warm');
    inspectables.push({
        x: 51, y: 90, title: 'Davi Deli & Rama Thai (Sheep St)',
        lines: ['Sheep Street’s international foodie stretch — artisan cheeses, fresh olives, and fragrant curry!']
    });
    placeBuilding({
        id: 'plant_me_ext',
        spriteKey: 'shop_boutique',
        x: 48, y: 100, w: 6, h: 5,
        roof: 'roof_green', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_green',
        doorTile: 'door_wood', doorX: 51,
        signText: 'PLANT ME', signBg: '#166534', signFg: '#fef9c3',
        extraHeadroomPx: 28
    });
    solid[104][51] = true;
    clearRect(48, 105, 56, 106, 'cobble_warm');
    inspectables.push({
        x: 51, y: 104, title: 'Plant Me & Bar 29 (Lower Sheep St)',
        lines: ['Trailing monstera vines and ceramic terrariums fill every shelf of this independent Sheep St shop!']
    });
    // East side of Sheep St
    placeBuilding({
        id: 'sheep_cobblers_ext',
        spriteKey: 'shop_bookshop',
        x: 62, y: 75, w: 6, h: 6,
        roof: 'roof_gold', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 65,
        signText: 'COBBLERS', signBg: '#9a3412', signFg: '#fef3c7',
        targetMap: 'sheep_cobblers', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sheep_cobblers',
        extraHeadroomPx: 20
    });
    clearRect(60, 81, 68, 82, 'cobble_warm');
    placeBuilding({
        id: 'the_hideout_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 62, y: 96, w: 6, h: 5,
        roof: 'roof_green', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_green',
        doorTile: 'door_wood', doorX: 65,
        signText: 'THE HIDEOUT', signBg: '#166534', signFg: '#fef9c3',
        targetMap: 'the_hideout', targetSpawnX: 6, targetSpawnY: 8, stampId: 'the_hideout',
        extraHeadroomPx: 42
    });
    clearRect(60, 101, 68, 102, 'cobble_warm');
    // --- CHAPEL STREET INDEPENDENT CAFE ---
    placeBuilding({
        id: 'chapel_roasters_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 30, y: 56, w: 7, h: 5,
        roof: 'roof_slate', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_teal',
        doorTile: 'door_wood', doorX: 33,
        signText: 'CHAPEL ROASTERS', signBg: '#0f766e', signFg: '#fef9c3',
        extraHeadroomPx: 38
    });
    solid[60][33] = true;
    clearRect(29, 61, 38, 62, 'cobble');
    inspectables.push({
        x: 33, y: 60, title: 'Chapel Street Coffee Roasters',
        lines: ['Small-batch coffee beans roasting right on the corner of Chapel Street and Corporation Street!']
    });
    // --- LITTLE ELBOROW ST: RUGBY ART GALLERY, MUSEUM & LIBRARY ---
    placeBuilding({
        id: 'art_gallery_ext',
        spriteKey: 'art_gallery_museum',
        x: 30, y: 74, w: 13, h: 8,
        roof: 'roof_glass', wall: 'brick_red', windowTile: 'window_modern',
        doorTile: 'door_glass', doorX: 36,
        signText: 'ART GALLERY & MUSEUM', signBg: '#312e81', signFg: '#fef08a',
        targetMap: 'art_gallery', targetSpawnX: 9, targetSpawnY: 11, stampId: 'art_gallery',
        extraHeadroomPx: 42
    });
    putO(31, 83, 'planter');
    putO(41, 83, 'planter');
    putO(43, 84, 'phonebox');
    // --- ST MATTHEW'S ST: WEBB ELLIS RUGBY FOOTBALL MUSEUM ---
    placeBuilding({
        id: 'webb_ellis_ext',
        spriteKey: 'shop_bookshop',
        x: 31, y: 96, w: 11, h: 6,
        roof: 'roof_terra', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 36,
        signText: 'WEBB ELLIS MUSEUM', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'webb_ellis_museum', targetSpawnX: 8, targetSpawnY: 10, stampId: 'webb_ellis_museum',
        extraHeadroomPx: 44
    });
    clearRect(30, 102, 43, 104, 'pavement');
    // =========================================================
    // 7. SOUTH OF LAWRENCE SHERIFF ST: STATUE, RUGBY SCHOOL & THE CLOSE!
    // =========================================================
    fillG(26, 122, 148, 145, 'grass', false);
    // William Webb Ellis Bronze Statue Plaza
    clearRect(46, 122, 56, 130, 'cobble_warm');
    heroProps.push({ id: 'webb_ellis_statue', kind: 'webb_ellis_statue', x: 50, y: 124, w: 2, h: 2 });
    solid[125][50] = true;
    solid[125][51] = true;
    inspectables.push({
        x: 50, y: 125, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    }, {
        x: 51, y: 125, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    });
    // Rugby School Gatehouse (Founded 1567)
    clearRect(60, 121, 73, 130, 'cobble_warm');
    placeBuilding({
        id: 'rugby_school_ext',
        spriteKey: 'rugby_school',
        x: 62, y: 122, w: 10, h: 5,
        roof: 'roof_slate', wall: 'brick_red', windowTile: 'window_gothic',
        doorTile: 'door_arch', doorX: 67,
        signText: 'RUGBY SCHOOL • 1567', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_school', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_school',
        groundUnder: 'cobble_warm', extraHeadroomPx: 92
    });
    // Double arched gatehouse doors (tiles 66 and 67!)
    solid[126][66] = false;
    warps.push({
        x: 66, y: 126, targetMap: 'rugby_school', targetX: 8, targetY: 11, targetDir: 'up', label: 'RUGBY SCHOOL', stampId: 'rugby_school'
    });
    // THE CLOSE — Full-Scale Legendary Rugby Pitch! (x=78..126, y=124..140)
    fillG(78, 124, 126, 140, 'pitch_grass', false);
    for (let x = 79; x <= 125; x++) {
        ground[124][x] = 'pitch_line_h';
        ground[140][x] = 'pitch_line_h';
    }
    for (let y = 124; y <= 140; y++) {
        ground[y][79] = 'pitch_line_v';
        ground[y][102] = 'pitch_line_v';
        ground[y][125] = 'pitch_line_v';
    }
    ground[132][102] = 'pitch_center';
    heroProps.push({ id: 'goal_west', kind: 'rugby_goalpost', x: 79, y: 130, w: 2, h: 3 });
    heroProps.push({ id: 'goal_east', kind: 'rugby_goalpost', x: 124, y: 130, w: 2, h: 3 });
    // Eastern Close Wildflower Tall Grass (second wild critter habitat!)
    fillG(130, 124, 144, 141, 'tall_grass', false);
    for (const [tx, ty] of [
        [32, 126], [38, 132], [33, 139], [44, 136], [56, 137], [68, 138], [146, 128], [146, 138]
    ]) {
        putO(tx, ty, 'tree_oak');
    }
    // =========================================================
    // 8. HERO LANDMARK: 1887 JUBILEE CLOCK TOWER & OUTDOOR MARKET!
    // =========================================================
    heroProps.push({ id: 'jubilee_clock_tower', kind: 'clock_tower', x: 85, y: 67, w: 4, h: 5 });
    solid[70][86] = true;
    solid[70][87] = true;
    solid[71][86] = true;
    solid[71][87] = true;
    inspectables.push({
        x: 86, y: 71, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    }, {
        x: 87, y: 71, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    });
    // Friday/Saturday Outdoor Market Stalls in Market Place!
    putO(77, 69, 'stall_veg');
    putO(78, 69, 'stall_veg');
    putO(77, 72, 'stall_bakery');
    putO(78, 72, 'stall_bakery');
    putO(91, 70, 'stall_craft');
    putO(92, 70, 'stall_craft');
    putO(91, 73, 'stall_food');
    putO(92, 73, 'stall_food');
    // =========================================================
    // 9. LUSH POCKET GARDENS & VICTORIAN STREET FURNITURE!
    // =========================================================
    // East Regent St / Churchside Pocket Garden (x=130..146, y=63..71)
    fillG(130, 63, 146, 71, 'grass', false);
    ground[65][134] = 'grass_flower';
    ground[68][141] = 'grass_flower';
    putO(132, 65, 'tree_oak');
    putO(143, 65, 'tree_oak');
    putO(138, 69, 'tree_oak');
    putO(136, 66, 'bench');
    putO(140, 66, 'bench');
    putO(129, 66, 'planter');
    putO(147, 66, 'planter');
    // Northwest Evreux Boulevard Garden (north of Rugby Central, x=32..70, y=33..38)
    fillG(44, 33, 71, 38, 'grass', false);
    ground[35][50] = 'grass_flower';
    ground[36][64] = 'grass_flower';
    putO(47, 35, 'tree_oak');
    putO(58, 35, 'tree_oak');
    putO(68, 35, 'tree_oak');
    putO(53, 36, 'bench');
    putO(62, 36, 'bench');
    // West Chapel St Leafy Pocket Park (x=28..36, y=42..53)
    fillG(28, 42, 36, 53, 'grass', false);
    ground[46][32] = 'grass_flower';
    putO(30, 44, 'tree_oak');
    putO(34, 49, 'tree_oak');
    putO(31, 51, 'bench');
    // Ornate Victorian Lamp Posts along every full-length street!
    for (const [lx, ly] of [
        // Market Place
        [83, 65], [90, 65], [83, 75], [90, 75],
        // North Street (every ~8 tiles)
        [84, 36], [90, 36], [84, 46], [90, 46], [84, 56], [90, 56],
        // Regent Street (full 60-tile promenade!)
        [95, 59], [105, 59], [115, 59], [125, 59], [135, 59], [145, 59],
        // Bank & Henry Street
        [98, 43], [112, 43], [124, 43], [129, 36], [129, 48],
        // Church Street
        [108, 73], [120, 73], [132, 73], [142, 73],
        // Chapel Street
        [32, 66], [44, 66], [56, 66], [68, 66],
        // High Street (38 tiles)
        [80, 82], [84, 88], [80, 96], [84, 102], [80, 110],
        // Sheep Street (50 tiles)
        [56, 70], [60, 78], [56, 88], [60, 96], [56, 106], [60, 112],
        // Lawrence Sheriff St & Whitehall Rd
        [36, 115], [54, 115], [70, 115], [94, 115], [116, 115], [136, 115],
        // Evreux Way
        [36, 31], [62, 31], [104, 31], [134, 31]
    ]) {
        putO(lx, ly, 'lamp_post');
    }
    // Red UK Postboxes, Benches & Stone Planters
    putO(74, 64, 'postbox');
    putO(91, 62, 'postbox');
    putO(130, 56, 'postbox');
    putO(81, 76, 'bench');
    putO(92, 76, 'bench');
    putO(85, 65, 'planter');
    putO(88, 65, 'planter');
    putO(66, 90, 'bench');
    putO(70, 90, 'planter');
    putO(94, 82, 'bench');
    putO(97, 82, 'planter');
    putO(94, 111, 'bench');
    putO(97, 111, 'planter');
    putO(66, 111, 'bench');
    putO(69, 111, 'planter');
    // Blue Heritage Plaque: Sir Norman Lockyer (Sheep Street!)
    putO(54, 82, 'plaque_post');
    inspectables.push({
        x: 54, y: 82, title: 'Blue Plaque: Sir Norman Lockyer',
        lines: [
            'Born on Sheep Street, Rugby in 1836! Sir Norman Lockyer co-discovered HELIUM in the Sun’s spectrum and founded the journal Nature!'
        ],
        plaqueId: 'norman_lockyer'
    });
    // =========================================================
    // 10. LIVELY RUGBY TOWNSFOLK & MARKET TRADERS (NPCs)
    // =========================================================
    npcs.push({
        id: 'market_veg_trader',
        name: 'FARMER GEORGE',
        role: 'Market Stallholder',
        sprite: 'trader',
        x: 77, y: 68, dir: 'down',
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
        x: 77, y: 71, dir: 'down',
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
        x: 84, y: 73, dir: 'right',
        dialogue: [
            'Welcome to full-scale RUGBY TOWN CENTRE (CV21), Warwickshire! Right behind you stands our famous 1887 Jubilee Clock Tower!',
            'Every street is laid out to real Rugby proportions — ringed by Evreux Way, Corporation St, Warwick St, Clifton Rd & all 5 real roundabouts!',
            'Hold SHIFT to jog (or visit Sheep St Cobblers for Turbo Brogues!), and press M anytime for the Town Map & Fast Travel!'
        ]
    }, {
        id: 'high_st_stroller',
        name: 'JACK',
        sprite: 'townsperson_b',
        x: 82, y: 89, dir: 'left',
        wanderRadius: 2,
        dialogue: [
            'This is High Street! Hunt’s Bookshop is on the west side, Café Vin Cinq and Rare Finds on the east.',
            'Walk straight south and you’ll cross Lawrence Sheriff Street right opposite Rugby School!'
        ]
    }, {
        id: 'sheep_st_local',
        name: 'CHARLOTTE',
        sprite: 'walker',
        x: 58, y: 85, dir: 'right',
        wanderRadius: 2,
        dialogue: [
            'Sheep Street runs all the way from Chapel Street down to Lawrence Sheriff Street!',
            'Don’t miss The Bull, Sheep Street Cobblers, The Hideout café, and Sir Norman Lockyer’s Helium blue plaque!'
        ]
    }, {
        id: 'regent_st_shopper',
        name: 'HARRY',
        sprite: 'artist',
        x: 110, y: 57, dir: 'up',
        wanderRadius: 2,
        dialogue: [
            'Welcome to the Independent Quarter — Regent Street, Bank Street, and Henry Street!',
            'Stroll all the way east down Regent Street and you’ll reach Clifton Road right between two roundabouts!'
        ]
    }, {
        id: 'church_st_walker',
        name: 'MARGARET',
        sprite: 'townsperson_a',
        x: 121, y: 79, dir: 'down',
        dialogue: [
            'St Andrew’s Parish Church sits inside its historic leafy churchyard right off Church Street.',
            'Follow Church Street east to the Clifton Road roundabout, or stroll down Little Church Street to The Merchants Inn!'
        ]
    }, {
        id: 'school_student',
        name: 'THEO',
        sprite: 'student',
        x: 96, y: 132, dir: 'left',
        wanderRadius: 3,
        dialogue: [
            'You’re standing on THE CLOSE — the exact pitch where William Webb Ellis picked up the ball and ran in 1823!',
            'Step inside Rugby School Hall to challenge Coach Ellis, or head west past the statue to the Warwick St Gyratory Roundabout!'
        ]
    }, {
        id: 'park_ranger',
        name: 'RANGER BEN',
        sprite: 'walker',
        x: 89, y: 19, dir: 'down',
        dialogue: [
            'Welcome to Caldecott Park! Walk through the tall grass meadows to encounter wild Warwickshire critters!',
            'Cross Evreux Way by any of the zebra crossings — or follow Evreux Way east toward Railway Terrace & Rugby Station!'
        ]
    }, {
        id: 'museum_fan',
        name: 'NINA',
        sprite: 'student',
        x: 38, y: 86, dir: 'up',
        dialogue: [
            'North is the Rugby Art Gallery & Museum (Roman Tripontium finds & free critter healing!).',
            'South is the Webb Ellis Rugby Football Museum — the original 1842 Gilbert ball workshop!'
        ]
    }, {
        id: 'gyratory_cyclist',
        name: 'CALLUM',
        sprite: 'walker',
        x: 31, y: 114, dir: 'left',
        dialogue: [
            'Ahead of you is the big Warwick Street / Dunchurch Road Gyratory — linking Lawford Rd, Dunchurch Rd, and Lawrence Sheriff St!',
            'Every Rugby driver knows these 5 town-centre roundabouts by heart!'
        ]
    });
    // =========================================================
    // 11. STREET & ROUNDABOUT NAME ZONES (GBA Slide-In Banners!)
    // =========================================================
    const zones = [
        { name: 'CALDECOTT PARK', subtitle: 'Tall Grass, Duck Pond & Bandstand', x: 26, y: 2, w: 123, h: 23, music: 'park' },
        { name: 'NW ROUNDABOUT', subtitle: 'Corporation St • Evreux Way • A426', x: 14, y: 20, w: 16, h: 16, music: 'overworld' },
        { name: 'NE ROUNDABOUT', subtitle: 'Evreux Way • Railway Terrace • Clifton Rd', x: 144, y: 20, w: 16, h: 16, music: 'overworld' },
        { name: 'EAST ROUNDABOUT', subtitle: 'Church St • Clifton Rd', x: 144, y: 68, w: 16, h: 16, music: 'overworld' },
        { name: 'SE ROUNDABOUT', subtitle: 'Clifton Rd • Whitehall Rd • Hillmorton', x: 144, y: 110, w: 16, h: 16, music: 'overworld' },
        { name: 'DUNCHURCH GYRATORY', subtitle: 'Warwick St • Lawford Rd • A426', x: 13, y: 109, w: 18, h: 18, music: 'overworld' },
        { name: 'EVREUX WAY (B5414)', subtitle: 'Northern Ring Road', x: 30, y: 25, w: 114, h: 7, music: 'overworld' },
        { name: 'CORPORATION & WARWICK ST', subtitle: 'Western Ring Road (A426)', x: 19, y: 36, w: 7, h: 74, music: 'overworld' },
        { name: 'CLIFTON ROAD (B5414)', subtitle: 'Eastern Ring Road', x: 149, y: 36, w: 7, h: 74, music: 'overworld' },
        { name: 'LAWRENCE SHERIFF ST', subtitle: 'Rugby School & Whitehall Rd', x: 31, y: 115, w: 113, h: 7, music: 'overworld' },
        { name: 'RUGBY CENTRAL', subtitle: 'Market Mall Shopping Centre', x: 44, y: 39, w: 30, h: 23, music: 'overworld' },
        { name: 'NORTH STREET', subtitle: 'CV21 • Evreux Way to Market Place', x: 74, y: 32, w: 17, h: 31, music: 'overworld' },
        { name: 'BANK STREET', subtitle: 'Independent Quarter', x: 91, y: 34, w: 35, h: 11, music: 'overworld' },
        { name: 'HENRY STREET', subtitle: 'Rugby Theatre Quarter', x: 126, y: 32, w: 23, h: 16, music: 'overworld' },
        { name: 'REGENT STREET', subtitle: 'Independent Quarter Avenue', x: 91, y: 49, w: 58, h: 12, music: 'overworld' },
        { name: 'MARKET PLACE', subtitle: '1887 Jubilee Clock Tower', x: 73, y: 62, w: 29, h: 16, music: 'overworld' },
        { name: 'CHAPEL STREET', subtitle: 'West Town Centre', x: 26, y: 55, w: 47, h: 12, music: 'overworld' },
        { name: 'CHURCH STREET', subtitle: "St Andrew's Parish Church", x: 102, y: 65, w: 43, h: 15, music: 'overworld' },
        { name: "ST ANDREW'S CHURCHYARD", subtitle: 'Church Street', x: 108, y: 80, w: 37, h: 33, music: 'park' },
        { name: 'LITTLE CHURCH STREET', subtitle: 'The Merchants Inn', x: 92, y: 80, w: 15, h: 34, music: 'overworld' },
        { name: 'HIGH STREET', subtitle: 'Historic Pedestrian Shopping Spine', x: 71, y: 78, w: 21, h: 37, music: 'overworld' },
        { name: 'SHEEP STREET', subtitle: 'Historic Independent Quarter', x: 47, y: 67, w: 23, h: 48, music: 'overworld' },
        { name: 'LITTLE ELBOROW ST', subtitle: 'Art Gallery, Museum & Library', x: 26, y: 72, w: 21, h: 17, music: 'overworld' },
        { name: "ST MATTHEW'S STREET", subtitle: 'Webb Ellis Rugby Museum', x: 26, y: 94, w: 21, h: 15, music: 'overworld' },
        { name: 'RUGBY SCHOOL & THE CLOSE', subtitle: 'Birthplace of Rugby (1823)', x: 26, y: 122, w: 122, h: 24, music: 'park' }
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
