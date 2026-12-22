// OpenStreetMap-faithful Rugby Town Centre (CV21): 224x184 tiles (~4.0m/tile)
// Projected directly from official OpenStreetMap geometry (52.3680..52.3765, -1.2668..-1.2542)!
export const OVERWORLD_W = 224;
export const OVERWORLD_H = 184;
export const OVERWORLD_DOORS = {
    hunts_bookshop: { overworldX: 82, overworldY: 115 },
    cafe_vin_cinq: { overworldX: 69, overworldY: 137 },
    rare_finds: { overworldX: 82, overworldY: 131 },
    the_bull: { overworldX: 56, overworldY: 117 },
    sheep_cobblers: { overworldX: 69, overworldY: 109 },
    the_hideout: { overworldX: 69, overworldY: 98 },
    the_crown: { overworldX: 72, overworldY: 83 },
    molino_coffee: { overworldX: 84, overworldY: 87 },
    rugby_central: { overworldX: 54, overworldY: 66 },
    bacco_lounge: { overworldX: 91, overworldY: 64 },
    rupert_brooke: { overworldX: 117, overworldY: 80 },
    sass_boutique: { overworldX: 90, overworldY: 54 },
    wild_and_free: { overworldX: 104, overworldY: 67 },
    rugby_theatre: { overworldX: 108, overworldY: 52 },
    st_andrews: { overworldX: 98, overworldY: 105 },
    merchants_inn: { overworldX: 95, overworldY: 123 },
    art_gallery: { overworldX: 40, overworldY: 109 },
    webb_ellis_museum: { overworldX: 40, overworldY: 132 },
    rugby_school: { overworldX: 57, overworldY: 152 },
    the_courthouse: { overworldX: 71, overworldY: 43 }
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
    // Base urban Yorkstone paving across core commercial Rugby Town Centre (between Corporation St & Railway Terrace)
    fillG(31, 35, 154, 144, 'pavement', false, false);
    // Green Warwickshire residential grounds outside core commercial zone (west of Corporation St, east of Railway Terrace, south of Hillmorton Rd)
    fillG(3, 2, 26, h - 3, 'grass', false, false);
    fillG(155, 2, w - 4, h - 3, 'grass', false, false);
    fillG(27, 146, 194, h - 3, 'grass', false, false);
    // =========================================================
    // 2. CALDECOTT PARK (Top-Centre, EXACT OSM location: x=46..108, y=2..30!)
    // =========================================================
    fillG(46, 2, 108, 30, 'grass', false, true);
    for (let x = 50; x <= 104; x += 6) {
        if (ground[5][x] === 'grass')
            ground[5][x] = 'grass_flower';
        if (ground[26][x] === 'grass')
            ground[26][x] = 'grass_flower';
    }
    // Ornate Iron Park Railings along Evreux Way / Regent Place (y=30) with 3 gates!
    for (let x = 47; x <= 107; x++) {
        if (x >= 64 && x <= 67)
            continue; // Main South Gate (facing North Street!)
        if (x >= 95 && x <= 98)
            continue; // East Gate (facing Regent Street!)
        putO(x, 30, 'fence_iron');
    }
    clearRect(64, 16, 67, 30, 'cobble_warm', true);
    clearRect(95, 22, 98, 30, 'cobble_warm', true);
    clearRect(64, 22, 98, 23, 'cobble_warm', true);
    clearRect(74, 11, 86, 17, 'cobble_warm', true);
    // Caldecott Duck Pond (west side of park — ducks swim around (58, 14)!)
    fillG(51, 10, 65, 18, 'water', true, true);
    // Victorian Bandstand (centre of Caldecott Park)
    heroProps.push({ id: 'caldecott_bandstand', kind: 'park_bandstand', x: 78, y: 12, w: 5, h: 4 });
    for (let y = 13; y <= 15; y++)
        for (let x = 79; x <= 81; x++)
            solid[y][x] = true;
    // TALL GRASS MEADOWS (Wild Warwickshire Critters!)
    fillG(48, 20, 61, 28, 'tall_grass', false, true);
    fillG(88, 5, 105, 19, 'tall_grass', false, true);
    for (const [tx, ty] of [[48, 4], [69, 6], [73, 18], [85, 7], [105, 25], [63, 27]]) {
        putO(tx, ty, 'tree_oak');
    }
    putO(62, 28, 'bench');
    putO(69, 28, 'bench');
    putO(93, 28, 'bench');
    signs.push({ x: 63, y: 29, w: 6, text: 'CALDECOTT PARK', bg: '#15803d', fg: '#fef9c3' });
    // =========================================================
    // 3. REAL OPENSTREETMAP ARTERIAL ROADS & ALL 4 REAL ROUNDABOUTS!
    // =========================================================
    const roundabouts = [
        {
            id: 'rb_nw',
            name: 'CORPORATION ST / EVREUX WAY',
            cx: 28,
            cy: 28,
            outerRadius: 5.0,
            islandRadius: 2.3,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_sw',
            name: 'WARWICK ST / LAWFORD GYRATORY',
            cx: 28,
            cy: 144,
            outerRadius: 5.4,
            islandRadius: 2.5,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_east',
            name: 'CLIFTON RD / MURRAY RD / WHITEHALL',
            cx: 194,
            cy: 114,
            outerRadius: 4.8,
            islandRadius: 2.2,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        },
        {
            id: 'rb_se',
            name: 'HILLMORTON RD / WHITEHALL B5414',
            cx: 194,
            cy: 152,
            outerRadius: 5.2,
            islandRadius: 2.4,
            exits: ['n', 'e', 's', 'w'],
            hasTrees: true
        }
    ];
    // --- WEST ARTERIAL (Orange A426/A428): Newbold Rd → Corporation St → Dunchurch Rd (x=27..29) ---
    fillG(26, 2, 26, h - 3, 'pavement', false, true);
    fillG(27, 2, 29, h - 3, 'asphalt', false, true);
    fillG(30, 2, 30, h - 3, 'pavement', false, true);
    for (let y = 3; y <= 21; y++)
        ground[y][28] = 'asphalt_dash_v'; // Newbold Rd (A426)
    for (let y = 35; y <= 136; y++)
        ground[y][28] = 'asphalt_dash_v'; // Corporation St (A426/A428)
    for (let y = 152; y <= h - 4; y++)
        ground[y][28] = 'asphalt_dash_v'; // Dunchurch Rd (A426)
    // --- OLIVER STREET (West from NW Roundabout, y=27..29, x=3..24) ---
    fillG(3, 26, 24, 26, 'pavement', false, true);
    fillG(3, 27, 24, 29, 'asphalt', false, true);
    fillG(3, 30, 24, 30, 'pavement', false, true);
    for (let x = 4; x <= 21; x++)
        ground[28][x] = 'asphalt_dash_h';
    // --- EVREUX WAY (NW Roundabout east to North St, y=31..33, x=28..66) ---
    // Note: connects cleanly into NW Roundabout east exit at y=27..29 via gentle step at x=33..38!
    fillG(28, 26, 36, 26, 'pavement', false, true);
    fillG(28, 27, 36, 29, 'asphalt', false, true);
    fillG(34, 29, 36, 34, 'asphalt', false, true);
    fillG(34, 31, 67, 31, 'pavement', false, true);
    fillG(34, 32, 67, 34, 'asphalt', false, true);
    fillG(34, 35, 67, 35, 'pavement', false, true);
    for (let x = 38; x <= 63; x++)
        ground[33][x] = 'asphalt_dash_h';
    // --- REGENT PLACE (South of Caldecott Park east to Railway Terrace, y=32..34, x=67..156!) ---
    fillG(67, 31, 156, 31, 'pavement', false, true);
    fillG(67, 32, 156, 34, 'asphalt', false, true);
    fillG(67, 35, 156, 35, 'pavement', false, true);
    for (let x = 69; x <= 152; x++)
        ground[33][x] = 'asphalt_dash_h';
    // --- NORTH STREET (Evreux Way south past Rugby Central to Market Place & Church St, x=64..66, y=34..84!) ---
    clearRect(63, 35, 63, 84, 'pavement', true);
    clearRect(64, 35, 66, 84, 'asphalt', true);
    for (let y = 36; y <= 82; y++)
        ground[y][65] = 'asphalt_dash_v';
    clearRect(67, 35, 67, 84, 'pavement', true);
    // --- CHURCH STREET (Market Place east past St Andrew's Church & Gardens to Railway Terrace, y=94..96, x=86..156!) ---
    clearRect(86, 93, 156, 93, 'pavement', true);
    clearRect(86, 94, 156, 96, 'asphalt', true);
    for (let x = 88; x <= 152; x++)
        ground[95][x] = 'asphalt_dash_h';
    clearRect(86, 97, 156, 97, 'pavement', true);
    // --- RAILWAY TERRACE (North–South linking Rugby Station -> Church St -> Clifton Rd, x=154..156, y=2..115!) ---
    fillG(153, 2, 153, 116, 'pavement', false, true);
    fillG(154, 2, 156, 116, 'asphalt', false, true);
    fillG(157, 2, 157, 116, 'pavement', false, true);
    for (let y = 3; y <= 91; y++)
        ground[y][155] = 'asphalt_dash_v';
    for (let y = 98; y <= 111; y++)
        ground[y][155] = 'asphalt_dash_v';
    // --- CLIFTON ROAD (Railway Terrace east to Clifton/Murray/Whitehall Roundabout + east outbound, y=113..115, x=154..w-4!) ---
    fillG(154, 112, w - 4, 112, 'pavement', false, true);
    fillG(154, 113, w - 4, 115, 'asphalt', false, true);
    fillG(154, 116, w - 4, 116, 'pavement', false, true);
    for (let x = 158; x <= 187; x++)
        ground[114][x] = 'asphalt_dash_h';
    for (let x = 201; x <= w - 5; x++)
        ground[114][x] = 'asphalt_dash_h'; // Clifton Rd East / Earl St
    // --- MURRAY ROAD -> WHITEHALL ROAD (B5414) -> BRUCE WILLIAMS WAY (Far-East N–S spine, x=193..195, y=2..h-3!) ---
    fillG(192, 2, 192, h - 3, 'pavement', false, true);
    fillG(193, 2, 195, h - 3, 'asphalt', false, true);
    fillG(196, 2, 196, h - 3, 'pavement', false, true);
    for (let y = 3; y <= 107; y++)
        ground[y][194] = 'asphalt_dash_v'; // Murray Road
    for (let y = 121; y <= 145; y++)
        ground[y][194] = 'asphalt_dash_v'; // Whitehall Road (B5414)
    for (let y = 159; y <= h - 4; y++)
        ground[y][194] = 'asphalt_dash_v'; // Bruce Williams Way
    // --- LAWFORD ROAD (A428 West from SW Gyratory, y=143..145, x=3..24) ---
    fillG(3, 142, 24, 142, 'pavement', false, true);
    fillG(3, 143, 24, 145, 'asphalt', false, true);
    fillG(3, 146, 24, 146, 'pavement', false, true);
    for (let x = 4; x <= 20; x++)
        ground[144][x] = 'asphalt_dash_h';
    // --- LAWRENCE SHERIFF STREET (SW Gyratory east past Webb Ellis Statue & Rugby School, y=143..145, x=28..96) ---
    fillG(28, 142, 96, 142, 'pavement', false, true);
    fillG(28, 143, 96, 145, 'asphalt', false, true);
    fillG(28, 146, 96, 146, 'pavement', false, true);
    for (let x = 36; x <= 92; x++)
        ground[144][x] = 'asphalt_dash_h';
    // --- HILLMORTON ROAD (A428 — steps smoothly ESE at Barby Rd x=94..96 to SE Roundabout y=151..153!) ---
    fillG(93, 143, 93, 153, 'pavement', false, true);
    fillG(94, 143, 96, 153, 'asphalt', false, true);
    fillG(97, 143, 97, 153, 'pavement', false, true);
    fillG(94, 150, w - 4, 150, 'pavement', false, true);
    fillG(94, 151, w - 4, 153, 'asphalt', false, true);
    fillG(94, 154, w - 4, 154, 'pavement', false, true);
    for (let x = 98; x <= 186; x++)
        ground[152][x] = 'asphalt_dash_h'; // Hillmorton Road (A428)
    for (let x = 202; x <= w - 5; x++)
        ground[152][x] = 'asphalt_dash_h'; // Hillmorton Road East
    // --- BARBY ROAD (South from Lawrence Sheriff / Hillmorton Rd between The Close & Rugby School/Horton Cres!) ---
    fillG(94, 154, 95, h - 3, 'asphalt', false, true);
    fillG(93, 154, 93, h - 3, 'pavement', false, true);
    fillG(96, 154, 96, h - 3, 'pavement', false, true);
    // =========================================================
    // 4. REAL OPENSTREETMAP INNER STREETS & RESIDENTIAL GRIDS!
    // =========================================================
    // MARKET PLACE & 1887 JUBILEE CLOCK TOWER PLAZA
    clearRect(64, 84, 88, 98, 'cobble_warm', true);
    // --- INDEPENDENT QUARTER (TRUE OSM ORIENTATION: N-S REGENT ST + E-W BANK / HENRY / CASTLE STS!) ---
    // Regent Street (NORTH-SOUTH from Church St up to Regent Place / Caldecott Park!)
    clearRect(96, 35, 98, 93, 'cobble_warm', true);
    // Albert Street (NORTH-SOUTH parallel east of Regent St!)
    clearRect(125, 35, 126, 93, 'cobble', true);
    // Henry Street / James Street (EAST-WEST connecting Regent St -> Albert St -> Railway Terrace!)
    clearRect(99, 53, 153, 55, 'cobble', true);
    // Bank Street (EAST-WEST connecting Regent St -> Albert St!)
    clearRect(99, 68, 124, 70, 'cobble', true);
    // Castle Street (EAST-WEST connecting Regent St -> Albert St -> Gas St!)
    clearRect(99, 81, 139, 83, 'cobble', true);
    // Gas Street (NORTH-SOUTH linking Castle St -> Church St!)
    clearRect(138, 82, 139, 93, 'cobble', true);
    // --- HISTORIC SOUTH-CENTRAL SHOPPING STREETS (Market Place -> Lawrence Sheriff St!) ---
    // Chapel Street (WEST from Market Place to Corporation St!)
    clearRect(30, 84, 64, 86, 'cobble', true);
    // High Street (NORTH-SOUTH pedestrianized shopping spine!)
    clearRect(74, 98, 76, 142, 'cobble_warm', true);
    // Sheep Street (NORTH-SOUTH historic independent street west of High St!)
    clearRect(60, 86, 62, 142, 'cobble_warm', true);
    // Drury Lane (NORTH-SOUTH cozy cobbled lane west of Sheep St!)
    clearRect(50, 86, 51, 142, 'cobble', true);
    // Little Church Street (NORTH-SOUTH along west side of St Andrew's Church to Lawrence Sheriff St!)
    clearRect(89, 97, 90, 142, 'cobble', true);
    // Little Elborow Street & St Matthew's Street (West Cultural Quarter!)
    clearRect(30, 110, 50, 113, 'pavement', true);
    clearRect(30, 112, 50, 113, 'cobble', true);
    clearRect(30, 133, 50, 135, 'cobble', true);
    // Market Mall Forecourt (south of Rugby Central) & side access lane
    clearRect(35, 67, 63, 77, 'pavement', true);
    clearRect(33, 35, 34, 84, 'pavement', true);
    // --- SOUTHEAST HISTORIC STREETS (St Andrew's Gardens -> Hillmorton Rd!) ---
    // Church Walk (NORTH-SOUTH east of St Andrew's Church down to Hillmorton Rd!)
    clearRect(108, 97, 109, 150, 'cobble', true);
    // Elsee Road (EAST-WEST south of St Andrew's Gardens linking Church Walk -> Moultrie Rd!)
    clearRect(110, 124, 156, 125, 'cobble', true);
    // Moultrie Road (NORTH-SOUTH linking Clifton Rd -> Hillmorton Rd!)
    clearRect(155, 116, 157, 150, 'cobble', true);
    // --- EAST RUGBY VICTORIAN TERRACED GRID (Railway Terrace <-> Bath St <-> Murray Rd!) ---
    clearRect(172, 2, 173, 112, 'pavement', true); // Bath Street (N-S!)
    clearRect(157, 32, 192, 33, 'pavement', true); // Market St / Park Rd continuation
    clearRect(157, 48, 192, 49, 'pavement', true); // Spring Street (E-W!)
    clearRect(157, 66, 192, 67, 'pavement', true); // Arnold Street (E-W!)
    clearRect(157, 82, 192, 83, 'pavement', true); // Charlotte Street (E-W!)
    clearRect(157, 96, 192, 97, 'pavement', true); // William Street (E-W!)
    clearRect(206, 2, 207, 178, 'pavement', true); // Grosvenor / East Terrace lane (N-S!)
    // --- WEST RUGBY RESIDENTIAL STREETS (West of Corporation St — Oliver / Westway / Plowman!) ---
    clearRect(15, 30, 16, 142, 'pavement', true); // Westway / Plowman Street (N-S!)
    clearRect(4, 62, 26, 63, 'pavement', true); // Bridget Street (E-W!)
    clearRect(4, 96, 26, 97, 'pavement', true); // West Leyes (E-W!)
    clearRect(4, 122, 26, 123, 'pavement', true); // Frederick Street (E-W!)
    // --- ZEBRA CROSSINGS ---
    for (let y = 32; y <= 34; y++) {
        for (const zx of [64, 65, 66, 96, 97, 98])
            ground[y][zx] = 'zebra_h';
    }
    for (let y = 143; y <= 145; y++) {
        for (const zx of [40, 41, 42, 56, 57, 58, 74, 75, 76])
            ground[y][zx] = 'zebra_h';
    }
    for (let y = 151; y <= 153; y++) {
        for (const zx of [108, 109, 110, 155, 156, 157])
            ground[y][zx] = 'zebra_h';
    }
    for (let x = 27; x <= 29; x++) {
        for (const zy of [84, 85, 112, 113])
            ground[zy][x] = 'zebra_h';
    }
    // UK Highway Direction Signs
    signs.push({ x: 18, y: 25, w: 6, text: '← A426 NEWBOLD', bg: '#15803d', fg: '#ffffff' }, { x: 158, y: 12, w: 7, text: 'RUGBY STATION ↑', bg: '#15803d', fg: '#ffffff' }, { x: 199, y: 111, w: 7, text: 'CLIFTON RD →', bg: '#1e3a8a', fg: '#ffffff' }, { x: 199, y: 149, w: 8, text: 'A428 HILLMORTON →', bg: '#15803d', fg: '#ffffff' }, { x: 12, y: 141, w: 7, text: '← A428 LAWFORD', bg: '#15803d', fg: '#ffffff' }, { x: 18, y: 152, w: 7, text: 'A426 DUNCHURCH ↓', bg: '#15803d', fg: '#ffffff' });
    // =========================================================
    // 5. STAMP ALL 4 REAL CIRCULAR ROUNDABOUTS!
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
                `One of Rugby Town Centre's real ring-road roundabouts (${rb.name}).`,
                'Remember UK Highway Code: give way to traffic from the right and circulate clockwise!'
            ]
        });
    }
    // =========================================================
    // 6. BUILDING & RESIDENTIAL HOUSE HELPERS!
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
    const tryPlaceHouse = (x, y, kind, groundUnder, streetLabel) => {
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
        placeBuilding({
            id: `res_house_${houseCounter}`,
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
        if (y + bh < h - 3 && groundUnder === 'grass') {
            for (let ax = x; ax < x + bw; ax++) {
                if (!solid[y + bh][ax] && !reserved[y + bh][ax])
                    ground[y + bh][ax] = 'pavement';
            }
        }
        return true;
    };
    // =========================================================
    // 7. ALL 20 WALKABLE SHOPS & LANDMARKS IN EXACT OSM POSITIONS!
    // =========================================================
    // --- RUGBY CENTRAL SHOPPING CENTRE (West of North St, North of Chapel St!) ---
    placeBuilding({
        id: 'rugby_central_ext',
        spriteKey: 'rugby_central',
        x: 37, y: 52, w: 24, h: 15,
        doorX: 54,
        signText: 'RUGBY CENTRAL MALL', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_central', targetSpawnX: 16, targetSpawnY: 19, stampId: 'rugby_central',
        extraHeadroomPx: 14
    });
    solid[66][53] = false;
    solid[66][55] = false;
    warps.push({ x: 53, y: 66, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' }, { x: 55, y: 66, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central' });
    // --- NORTH STREET: THE COURTHOUSE (23 North St — exact OSM spot near Evreux Way!) ---
    placeBuilding({
        id: 'courthouse_ext',
        spriteKey: 'shop_pub_tudor',
        x: 69, y: 39, w: 6, h: 5,
        doorX: 71,
        signText: 'THE COURTHOUSE', signBg: '#1e293b', signFg: '#fde047',
        targetMap: 'the_courthouse', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_courthouse',
        extraHeadroomPx: 28
    });
    clearRect(67, 44, 76, 45, 'cobble', true);
    // --- MARKET PLACE: THE CROWN & MOLINO COFFEE ---
    placeBuilding({
        id: 'the_crown_ext',
        spriteKey: 'shop_pub_tudor',
        x: 69, y: 78, w: 7, h: 6,
        doorX: 72,
        signText: 'THE CROWN', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_crown', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_crown',
        groundUnder: 'cobble_warm', extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'molino_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 81, y: 84, w: 6, h: 4,
        doorX: 84,
        signText: 'MOLINO COFFEE', signBg: '#78350f', signFg: '#fef3c7',
        targetMap: 'molino_coffee', targetSpawnX: 6, targetSpawnY: 8, stampId: 'molino_coffee',
        groundUnder: 'cobble_warm', extraHeadroomPx: 54
    });
    // --- NORTH-SOUTH REGENT STREET: SASS & BACCO LOUNGE (Exact OSM spots!) ---
    placeBuilding({
        id: 'sass_ext',
        spriteKey: 'shop_boutique',
        x: 87, y: 50, w: 7, h: 5,
        doorX: 90,
        signText: 'SASS GIFTS', signBg: '#0f766e', signFg: '#fef9c3',
        targetMap: 'sass_boutique', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sass_boutique',
        extraHeadroomPx: 36
    });
    clearRect(86, 55, 95, 56, 'cobble_warm', true);
    placeBuilding({
        id: 'bacco_lounge_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 87, y: 60, w: 8, h: 5,
        doorX: 91,
        signText: 'BACCO LOUNGE', signBg: '#581c87', signFg: '#fef08a',
        targetMap: 'bacco_lounge', targetSpawnX: 7, targetSpawnY: 9, stampId: 'bacco_lounge',
        extraHeadroomPx: 46
    });
    clearRect(86, 65, 95, 66, 'cobble_warm', true);
    // Decorative Chestnut Field / Regent St Café
    placeBuilding({
        id: 'prezzo_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 87, y: 72, w: 7, h: 5,
        doorX: 90,
        signText: "NEV'S KITCHEN", signBg: '#991b1b', signFg: '#fef3c7',
        extraHeadroomPx: 38
    });
    clearRect(86, 77, 95, 78, 'cobble_warm', true);
    inspectables.push({
        x: 90, y: 76, title: "Nev's Kitchen (Regent Street)",
        lines: ['A beloved Regent Street independent dining spot just north of Market Place!']
    });
    // --- EAST-WEST HENRY STREET: RUGBY THEATRE & STELLA CRAFTS (Exact OSM spot!) ---
    placeBuilding({
        id: 'rugby_theatre_ext',
        spriteKey: 'shop_theatre',
        x: 103, y: 47, w: 10, h: 6,
        doorX: 108,
        signText: 'RUGBY THEATRE', signBg: '#881337', signFg: '#fde047',
        targetMap: 'rugby_theatre', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_theatre',
        extraHeadroomPx: 36
    });
    placeBuilding({
        id: 'stella_ext',
        spriteKey: 'shop_boutique',
        x: 115, y: 48, w: 6, h: 5,
        doorX: 118,
        signText: 'STELLA CRAFTS', signBg: '#0f766e', signFg: '#fef9c3',
        extraHeadroomPx: 30
    });
    inspectables.push({
        x: 118, y: 52, title: 'Stella Interiors & Crafts (Henry St)',
        lines: ['Handmade Warwickshire ceramics, textiles, and framed prints of Rugby Clock Tower!']
    });
    // --- EAST-WEST BANK STREET: WILD & FREE, CARVELLS & TERRACOTTA (Exact OSM spot!) ---
    placeBuilding({
        id: 'wild_and_free_ext',
        spriteKey: 'shop_boutique',
        x: 101, y: 63, w: 6, h: 5,
        doorX: 104,
        signText: 'WILD & FREE', signBg: '#15803d', signFg: '#fef9c3',
        targetMap: 'wild_and_free', targetSpawnX: 6, targetSpawnY: 8, stampId: 'wild_and_free',
        extraHeadroomPx: 32
    });
    placeBuilding({
        id: 'carvells_ext',
        spriteKey: 'shop_bookshop',
        x: 109, y: 63, w: 7, h: 5,
        doorX: 112,
        signText: 'CARVELLS', signBg: '#1d4ed8', signFg: '#ffffff',
        extraHeadroomPx: 32
    });
    inspectables.push({
        x: 112, y: 67, title: 'Carvells Electrical (Bank St)',
        lines: ['A classic Rugby Independent Quarter shopfront on Bank Street!']
    });
    placeBuilding({
        id: 'terracotta_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 118, y: 63, w: 6, h: 5,
        doorX: 121,
        signText: 'TERRACOTTA', signBg: '#9a3412', signFg: '#fef3c7',
        extraHeadroomPx: 38
    });
    inspectables.push({
        x: 121, y: 67, title: 'Terracotta Kitchen (Bank St)',
        lines: ['Cozy Bank Street independent eatery glowing with terracotta lanterns!']
    });
    // --- EAST-WEST CASTLE STREET: THE RUPERT BROOKE (Exact OSM spot: x=113, y=76!) ---
    placeBuilding({
        id: 'rupert_brooke_ext',
        spriteKey: 'shop_theatre',
        x: 113, y: 76, w: 8, h: 5,
        doorX: 117,
        signText: 'THE RUPERT BROOKE', signBg: '#1e3a8a', signFg: '#f8fafc',
        targetMap: 'rupert_brooke', targetSpawnX: 7, targetSpawnY: 9, stampId: 'rupert_brooke',
        extraHeadroomPx: 38
    });
    placeBuilding({
        id: 'gray_opticians_ext',
        spriteKey: 'shop_bookshop',
        x: 102, y: 76, w: 7, h: 5,
        doorX: 105,
        signText: 'GRAY OPTICIANS', signBg: '#1e293b', signFg: '#e2e8f0',
        extraHeadroomPx: 30
    });
    inspectables.push({
        x: 105, y: 80, title: 'Gray Opticians (Castle St / Regent St)',
        lines: ['Independent opticians right at the corner of Regent Street & Castle Street!']
    });
    // --- CHURCH STREET NORTH SIDE: CHURCHSIDE ARCADE & REVEL BAKERY ---
    placeBuilding({
        id: 'churchside_ext',
        spriteKey: 'shop_theatre',
        x: 102, y: 87, w: 12, h: 6,
        doorX: 108,
        signText: 'CHURCHSIDE ARCADE', signBg: '#92400e', signFg: '#fef3c7',
        extraHeadroomPx: 40
    });
    inspectables.push({
        x: 108, y: 92, title: 'Churchside Arcade (Church St)',
        lines: ['Overlooking St Andrew’s Parish Church and St Andrew’s Gardens!']
    });
    placeBuilding({
        id: 'revel_bakery_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 116, y: 87, w: 7, h: 6,
        doorX: 119,
        signText: 'REVEL BAKERY', signBg: '#b45309', signFg: '#fef9c3',
        extraHeadroomPx: 40
    });
    inspectables.push({
        x: 119, y: 92, title: 'The Revel Bakery (Church St)',
        lines: ['Warm crusty Warwickshire sourdough loaves cooling right across from St Andrew’s Gardens!']
    });
    // --- ST ANDREW'S PARISH CHURCH (Exact OSM spot: immediately SE of Market Place on Church St!) ---
    fillG(91, 98, 107, 113, 'grass', false, true);
    for (let x = 91; x <= 107; x++) {
        if (x >= 97 && x <= 100)
            continue; // North Lychgate & South Path
        putO(x, 98, 'fence_iron');
        putO(x, 113, 'fence_iron');
    }
    for (let y = 98; y <= 113; y++) {
        if (y >= 107 && y <= 110)
            continue; // West Gate to Little Church St & East Gate aligned with St Andrew's Gardens!
        putO(91, y, 'fence_iron');
        putO(107, y, 'fence_iron');
    }
    clearRect(97, 98, 100, 113, 'cobble', true);
    clearRect(91, 107, 107, 110, 'cobble', true);
    placeBuilding({
        id: 'st_andrews_ext',
        spriteKey: 'st_andrews_church',
        x: 92, y: 99, w: 13, h: 7,
        doorX: 98,
        signText: "ST ANDREW'S CHURCH", signBg: '#334155', signFg: '#fef08a',
        targetMap: 'st_andrews', targetSpawnX: 8, targetSpawnY: 12, stampId: 'st_andrews',
        groundUnder: 'grass', extraHeadroomPx: 165
    });
    for (const [gx, gy] of [[93, 110], [95, 111], [102, 110], [105, 111]])
        putO(gx, gy, 'gravestone');
    putO(105, 100, 'tree_oak');
    // --- ST ANDREW'S GARDENS (Exact OSM green park east of St Andrew's Church along Church St!) ---
    fillG(111, 99, 149, 121, 'grass', false, true);
    for (let x = 111; x <= 149; x++) {
        if (x >= 128 && x <= 131)
            continue; // North & South Garden Gates
        putO(x, 99, 'fence_iron');
        putO(x, 121, 'fence_iron');
    }
    for (let y = 99; y <= 121; y++) {
        if (y >= 107 && y <= 110)
            continue; // West & East Gates aligned with Churchyard & Church Walk!
        putO(111, y, 'fence_iron');
        putO(149, y, 'fence_iron');
    }
    clearRect(128, 99, 131, 121, 'cobble_warm', true);
    clearRect(111, 107, 149, 110, 'cobble_warm', true);
    for (let x = 115; x <= 145; x += 6) {
        if (ground[103][x] === 'grass')
            ground[103][x] = 'grass_flower';
        if (ground[116][x] === 'grass')
            ground[116][x] = 'grass_flower';
    }
    for (const [tx, ty] of [[114, 102], [122, 104], [137, 103], [145, 105], [116, 116], [142, 117]])
        putO(tx, ty, 'tree_oak');
    putO(126, 106, 'bench');
    putO(134, 112, 'bench');
    signs.push({ x: 126, y: 98, w: 8, text: "ST ANDREW'S GARDENS", bg: '#15803d', fg: '#fef9c3' });
    // --- LITTLE CHURCH STREET: THE MERCHANTS INN (Exact OSM spot: south of St Andrew's!) ---
    placeBuilding({
        id: 'merchants_inn_ext',
        spriteKey: 'shop_pub_tudor',
        x: 92, y: 118, w: 6, h: 6,
        doorX: 95,
        signText: 'MERCHANTS INN', signBg: '#7f1d1d', signFg: '#fef3c7',
        targetMap: 'merchants_inn', targetSpawnX: 7, targetSpawnY: 9, stampId: 'merchants_inn',
        extraHeadroomPx: 26
    });
    clearRect(91, 124, 98, 125, 'cobble', true);
    // --- HIGH STREET & SHEEP STREET SHOPS (Exact OSM locations!) ---
    placeBuilding({
        id: 'the_hideout_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 66, y: 94, w: 6, h: 5,
        doorX: 69,
        signText: 'THE HIDEOUT', signBg: '#166534', signFg: '#fef9c3',
        targetMap: 'the_hideout', targetSpawnX: 6, targetSpawnY: 8, stampId: 'the_hideout',
        extraHeadroomPx: 42
    });
    clearRect(63, 99, 73, 100, 'cobble_warm', true);
    placeBuilding({
        id: 'sheep_cobblers_ext',
        spriteKey: 'shop_bookshop',
        x: 66, y: 104, w: 6, h: 6,
        doorX: 69,
        signText: 'COBBLERS', signBg: '#9a3412', signFg: '#fef3c7',
        targetMap: 'sheep_cobblers', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sheep_cobblers',
        extraHeadroomPx: 20
    });
    clearRect(63, 110, 73, 111, 'cobble_warm', true);
    placeBuilding({
        id: 'the_bull_ext',
        spriteKey: 'shop_pub_tudor',
        x: 53, y: 112, w: 6, h: 6,
        doorX: 56,
        signText: 'THE BULL', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_bull', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_bull',
        extraHeadroomPx: 26
    });
    clearRect(52, 118, 59, 119, 'cobble_warm', true);
    placeBuilding({
        id: 'hunts_bookshop_ext',
        spriteKey: 'shop_bookshop',
        x: 79, y: 110, w: 6, h: 6,
        doorX: 82,
        signText: "HUNT'S BOOKSHOP", signBg: '#1e3a8a', signFg: '#fef08a',
        targetMap: 'hunts_bookshop', targetSpawnX: 7, targetSpawnY: 9, stampId: 'hunts_bookshop',
        extraHeadroomPx: 26
    });
    clearRect(77, 116, 86, 117, 'cobble_warm', true);
    placeBuilding({
        id: 'rare_finds_ext',
        spriteKey: 'shop_boutique',
        x: 79, y: 126, w: 6, h: 6,
        doorX: 82,
        signText: 'RARE FINDS', signBg: '#6b21a8', signFg: '#fef08a',
        targetMap: 'rare_finds', targetSpawnX: 6, targetSpawnY: 8, stampId: 'rare_finds',
        extraHeadroomPx: 22
    });
    clearRect(77, 132, 86, 133, 'cobble_warm', true);
    placeBuilding({
        id: 'cafe_vin_cinq_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 66, y: 132, w: 6, h: 6,
        doorX: 69,
        signText: 'CAFÉ VIN CINQ', signBg: '#991b1b', signFg: '#ffffff',
        targetMap: 'cafe_vin_cinq', targetSpawnX: 7, targetSpawnY: 9, stampId: 'cafe_vin_cinq',
        extraHeadroomPx: 32
    });
    clearRect(63, 138, 73, 139, 'cobble_warm', true);
    // Decorative Sheep St & High St Independents
    placeBuilding({
        id: 'plant_me_ext',
        spriteKey: 'shop_boutique',
        x: 53, y: 98, w: 6, h: 5,
        doorX: 56,
        signText: 'PLANT ME', signBg: '#166534', signFg: '#fef9c3',
        extraHeadroomPx: 28
    });
    clearRect(52, 103, 59, 104, 'cobble_warm', true);
    inspectables.push({
        x: 56, y: 102, title: 'Plant Me (Sheep St)',
        lines: ['Trailing vines and ceramic terrariums fill every shelf of this independent Sheep Street shop!']
    });
    placeBuilding({
        id: 'high_st_florist_ext',
        spriteKey: 'shop_boutique',
        x: 79, y: 99, w: 6, h: 5,
        doorX: 82,
        signText: 'AVON FLORIST', signBg: '#15803d', signFg: '#fef9c3',
        extraHeadroomPx: 28
    });
    clearRect(77, 104, 86, 105, 'cobble_warm', true);
    inspectables.push({
        x: 82, y: 103, title: 'Avon Valley Florist (High St)',
        lines: ['Buckets of bright Warwickshire sunflowers and lavender brighten upper High Street!']
    });
    // --- WEST CULTURAL QUARTER: ART GALLERY & WEBB ELLIS MUSEUM (Exact OSM positions east of Corporation St!) ---
    placeBuilding({
        id: 'art_gallery_ext',
        spriteKey: 'art_gallery_museum',
        x: 34, y: 102, w: 13, h: 8,
        doorX: 40,
        signText: 'ART GALLERY & MUSEUM', signBg: '#312e81', signFg: '#fef08a',
        targetMap: 'art_gallery', targetSpawnX: 9, targetSpawnY: 11, stampId: 'art_gallery',
        extraHeadroomPx: 42
    });
    putO(35, 111, 'planter');
    putO(45, 111, 'planter');
    putO(47, 111, 'phonebox');
    placeBuilding({
        id: 'webb_ellis_ext',
        spriteKey: 'shop_bookshop',
        x: 35, y: 127, w: 11, h: 6,
        doorX: 40,
        signText: 'WEBB ELLIS MUSEUM', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'webb_ellis_museum', targetSpawnX: 8, targetSpawnY: 10, stampId: 'webb_ellis_museum',
        extraHeadroomPx: 44
    });
    // --- LAWRENCE SHERIFF SCHOOL (Exact OSM landmark north of Hillmorton Rd, west of Whitehall Rd B5414!) ---
    fillG(164, 128, 188, 146, 'grass', false, true);
    placeBuilding({
        id: 'lawrence_sheriff_school_ext',
        spriteKey: 'rugby_school',
        x: 171, y: 132, w: 10, h: 5,
        doorX: 176,
        signText: 'LAWRENCE SHERIFF SCHOOL', signBg: '#334155', signFg: '#fde047',
        groundUnder: 'grass', extraHeadroomPx: 86
    });
    clearRect(174, 137, 178, 149, 'cobble', true);
    inspectables.push({
        x: 176, y: 136, title: 'Lawrence Sheriff School (Clifton Rd / Hillmorton Rd)',
        lines: ['Rugby’s historic grammar school on Clifton Road & Whitehall Road, founded in 1878!']
    });
    // =========================================================
    // 8. SOUTH OF LAWRENCE SHERIFF ST & HILLMORTON RD: STATUE, RUGBY SCHOOL, THE CLOSE & CALDECOTT'S PIECE!
    // =========================================================
    markReserved(34, 147, 92, h - 3);
    markReserved(140, 155, 186, h - 3);
    // William Webb Ellis Bronze Statue Plaza (Directly opposite Webb Ellis Museum across Lawrence Sheriff St!)
    clearRect(36, 147, 45, 154, 'cobble_warm', true);
    heroProps.push({ id: 'webb_ellis_statue', kind: 'webb_ellis_statue', x: 40, y: 149, w: 2, h: 2 });
    solid[150][40] = true;
    solid[150][41] = true;
    inspectables.push({
        x: 40, y: 150, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    }, {
        x: 41, y: 150, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    });
    // Rugby School Gatehouse (Founded 1567)
    clearRect(50, 147, 63, 156, 'cobble_warm', true);
    placeBuilding({
        id: 'rugby_school_ext',
        spriteKey: 'rugby_school',
        x: 52, y: 148, w: 10, h: 5,
        doorX: 57,
        signText: 'RUGBY SCHOOL • 1567', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_school', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_school',
        groundUnder: 'cobble_warm', extraHeadroomPx: 92
    });
    solid[152][56] = false;
    warps.push({
        x: 56, y: 152, targetMap: 'rugby_school', targetX: 8, targetY: 11, targetDir: 'up', label: 'RUGBY SCHOOL', stampId: 'rugby_school'
    });
    // THE CLOSE — Legendary Rugby Pitch (Exact OSM location: east of Dunchurch Rd, west of Barby Rd, south of Rugby School!)
    fillG(40, 158, 88, 178, 'pitch_grass', false, true);
    for (let x = 41; x <= 87; x++) {
        ground[158][x] = 'pitch_line_h';
        ground[178][x] = 'pitch_line_h';
    }
    for (let y = 158; y <= 178; y++) {
        ground[y][41] = 'pitch_line_v';
        ground[y][64] = 'pitch_line_v';
        ground[y][87] = 'pitch_line_v';
    }
    ground[168][64] = 'pitch_center';
    heroProps.push({ id: 'goal_west', kind: 'rugby_goalpost', x: 41, y: 166, w: 2, h: 3 });
    heroProps.push({ id: 'goal_east', kind: 'rugby_goalpost', x: 86, y: 166, w: 2, h: 3 });
    // CALDECOTT'S PIECE (Exact OSM green meadow east of Horton Crescent & south of Hillmorton Rd — 2nd Wild Critter Habitat!)
    fillG(142, 157, 184, 178, 'grass', false, true);
    fillG(146, 160, 178, 175, 'tall_grass', false, true);
    for (const [tx, ty] of [[144, 159], [181, 160], [145, 176], [181, 176], [36, 168], [90, 168]])
        putO(tx, ty, 'tree_oak');
    signs.push({ x: 158, y: 156, w: 8, text: "CALDECOTT'S PIECE", bg: '#15803d', fg: '#fef9c3' });
    // =========================================================
    // 9. 1887 JUBILEE CLOCK TOWER & OUTDOOR MARKET (Heart of Market Place!)
    // =========================================================
    heroProps.push({ id: 'jubilee_clock_tower', kind: 'clock_tower', x: 74, y: 87, w: 4, h: 5 });
    solid[90][75] = true;
    solid[90][76] = true;
    solid[91][75] = true;
    solid[91][76] = true;
    inspectables.push({
        x: 75, y: 91, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    }, {
        x: 76, y: 91, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    });
    putO(67, 88, 'stall_veg');
    putO(68, 88, 'stall_veg');
    putO(67, 91, 'stall_bakery');
    putO(68, 91, 'stall_bakery');
    putO(81, 90, 'stall_craft');
    putO(82, 90, 'stall_craft');
    putO(81, 93, 'stall_food');
    putO(82, 93, 'stall_food');
    // =========================================================
    // 10. PACK EVERY REAL RUGBY STREET WITH WARWICKSHIRE HOUSES!
    // (Exact OSM residential grids: Railway Terrace, Bath St, Murray Rd,
    // Albert St, Regent St, Oliver St, Westway, Lawford Rd, Dunchurch Rd,
    // Moultrie Rd, Elsee Rd, Horton Crescent, Sheep St, High St!)
    // =========================================================
    // --- A. NORTH-WEST: NEWBOLD ROAD & OLIVER STREET ---
    for (const hx of [4, 10, 16]) {
        tryPlaceHouse(hx, 20, 'house_victorian_terrace', 'grass', 'OLIVER STREET');
        tryPlaceHouse(hx, 32, hx === 16 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'OLIVER STREET');
    }
    for (const hy of [4, 12, 18]) {
        tryPlaceHouse(19, hy, hy === 12 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'NEWBOLD ROAD');
        tryPlaceHouse(33, hy, hy === 4 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'NEWBOLD ROAD');
        tryPlaceHouse(7, hy, 'house_edwardian_cottage', 'grass', 'NEWBOLD ROAD');
    }
    // --- B. NORTH-EAST: PARK RD / HOLBROOK AVE / ALBERT SQ / RAILWAY TERRACE / BATH ST / MURRAY RD! ---
    // North of Regent Place (East of Caldecott Park — Park Rd, Kew Rd, Holbrook Ave!)
    for (const hy of [5, 13, 22]) {
        for (const hx of [112, 119, 126, 133, 140, 146]) {
            const k = (hx + hy) % 3 === 0 ? 'house_edwardian_cottage' : 'house_victorian_terrace';
            tryPlaceHouse(hx, hy, k, 'grass', 'HOLBROOK AVENUE');
        }
    }
    // Iconic East Rugby Victorian Grid: Railway Terrace <-> Bath St <-> Murray Rd (Spring, Arnold, Charlotte, William Sts!)
    for (const hy of [5, 13, 21, 36, 42, 52, 59, 70, 76, 86, 90, 100, 106]) {
        tryPlaceHouse(159, hy, hy % 2 === 0 ? 'house_victorian_terrace' : 'house_georgian_townhouse', 'grass', 'RAILWAY TERRACE');
        tryPlaceHouse(165, hy, 'house_victorian_terrace', 'grass', 'BATH STREET');
        tryPlaceHouse(176, hy, 'house_victorian_terrace', 'grass', 'BATH STREET');
        tryPlaceHouse(183, hy, hy % 3 === 0 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'MURRAY ROAD');
    }
    // East of Murray Road / Whitehall Rd / Earl St!
    for (const hy of [6, 14, 22, 32, 42, 52, 62, 72, 82, 92, 101, 120, 128, 138, 160, 168, 174]) {
        tryPlaceHouse(199, hy, hy % 3 === 0 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'MURRAY ROAD');
        tryPlaceHouse(210, hy, hy % 2 === 0 ? 'house_victorian_terrace' : 'house_edwardian_cottage', 'grass', 'GROSVENOR ROAD');
    }
    inspectables.push({
        x: 162, y: 17, title: 'No. 14 Railway Terrace (1852)',
        lines: ['Historic Victorian "Railway Villas" built right after Rugby Railway Station opened!']
    });
    // --- C. WEST OF CORPORATION ST (Westway, Bridget St, West Leyes, Plowman St, Lawford Rd, Dunchurch Rd!) ---
    for (const hy of [40, 48, 55, 66, 74, 82, 89, 100, 108, 115, 126, 133]) {
        tryPlaceHouse(18, hy, hy % 3 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'grass', 'CORPORATION STREET');
        tryPlaceHouse(7, hy, hy % 2 === 0 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'grass', 'WESTWAY');
    }
    for (const hx of [4, 10, 16]) {
        tryPlaceHouse(hx, 148, hx === 10 ? 'house_georgian_townhouse' : 'house_edwardian_cottage', 'grass', 'LAWFORD ROAD');
    }
    for (const hy of [157, 165, 173]) {
        tryPlaceHouse(7, hy, 'house_edwardian_cottage', 'grass', 'DUNCHURCH ROAD');
        tryPlaceHouse(18, hy, 'house_georgian_townhouse', 'grass', 'DUNCHURCH ROAD');
    }
    // --- D. INDEPENDENT QUARTER TERRACES (Regent St, Albert St, Henry St, Bank St, Castle St, Gas St!) ---
    // North of Henry St (between Regent Place & Henry St)
    for (const hx of [76, 82, 88, 101, 108, 115, 129, 136, 143]) {
        tryPlaceHouse(hx, 38, hx % 2 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'REGENT PLACE');
    }
    // Between North St & Regent St (Chestnut Field!)
    for (const hy of [48, 57, 66]) {
        tryPlaceHouse(70, hy, hy === 57 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'NORTH STREET');
        tryPlaceHouse(78, hy, hy === 48 ? 'house_victorian_terrace' : 'house_georgian_townhouse', 'pavement', 'CHESTNUT FIELD');
    }
    // East of Albert St (between Albert St & Railway Terrace!)
    for (const hy of [46, 58, 66, 74, 86]) {
        tryPlaceHouse(129, hy, hy % 2 === 0 ? 'house_victorian_terrace' : 'house_georgian_townhouse', 'pavement', 'ALBERT STREET');
        tryPlaceHouse(136, hy, 'house_victorian_terrace', 'pavement', 'ALBERT STREET');
        tryPlaceHouse(144, hy, hy % 3 === 0 ? 'house_edwardian_cottage' : 'house_victorian_terrace', 'pavement', 'RAILWAY TERRACE');
    }
    // Between Henry St & Bank St
    for (const hx of [101, 108, 116]) {
        tryPlaceHouse(hx, 57, hx === 108 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'HENRY STREET');
    }
    // --- E. SOUTHEAST RESIDENTIAL STREETS (Elsee Rd, Moultrie Rd, Church Walk, Hillmorton Rd, Horton Crescent!) ---
    // South of Elsee Rd (between Church Walk & Moultrie Rd!)
    for (const hy of [128, 136, 143]) {
        for (const hx of [112, 119, 126, 133, 140, 147]) {
            const k = (hx + hy) % 3 === 0 ? 'house_georgian_townhouse' : (hx + hy) % 2 === 0 ? 'house_edwardian_cottage' : 'house_victorian_terrace';
            tryPlaceHouse(hx, hy, k, 'pavement', 'ELSEE ROAD');
        }
    }
    // Along Moultrie Rd & Clifton Rd (between Railway Terrace & Lawrence Sheriff School!)
    for (const hx of [160, 167, 174, 181]) {
        tryPlaceHouse(hx, 118, hx % 2 === 0 ? 'house_victorian_terrace' : 'house_georgian_townhouse', 'grass', 'CLIFTON ROAD');
    }
    tryPlaceHouse(159, 130, 'house_edwardian_cottage', 'grass', 'MOULTRIE ROAD');
    tryPlaceHouse(159, 139, 'house_victorian_terrace', 'grass', 'MOULTRIE ROAD');
    // Horton Crescent (South of Hillmorton Rd, between Barby Rd & Caldecott's Piece!)
    for (const hy of [157, 165, 173]) {
        for (const hx of [99, 107, 115, 123, 131]) {
            const k = (hx + hy) % 2 === 0 ? 'house_georgian_townhouse' : 'house_edwardian_cottage';
            tryPlaceHouse(hx, hy, k, 'grass', 'HORTON CRESCENT');
        }
    }
    // --- F. HISTORIC TOWN-CENTRE INFILL (Sheep St, High St, Little Church St, Chapel St, Cultural Quarter!) ---
    // North of Rugby Central (Evreux Way / Corporation St)
    for (const hx of [38, 45, 52]) {
        tryPlaceHouse(hx, 38, hx === 45 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'EVREUX WAY');
        tryPlaceHouse(hx, 45, 'house_victorian_terrace', 'pavement', 'CORPORATION STREET');
    }
    // Chapel Street north & south
    for (const hx of [36, 43, 50, 57]) {
        tryPlaceHouse(hx, 78, hx % 2 === 0 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'CHAPEL STREET');
    }
    for (const hx of [36, 43, 53]) {
        tryPlaceHouse(hx, 89, hx === 43 ? 'house_georgian_townhouse' : 'house_victorian_terrace', 'pavement', 'CHAPEL STREET');
    }
    // Sheep St, High St, Little Church St infill townhouses
    tryPlaceHouse(53, 122, 'house_georgian_townhouse', 'pavement', 'SHEEP STREET');
    tryPlaceHouse(53, 132, 'house_victorian_terrace', 'pavement', 'SHEEP STREET');
    tryPlaceHouse(66, 114, 'house_georgian_townhouse', 'pavement', 'SHEEP STREET');
    tryPlaceHouse(66, 122, 'house_victorian_terrace', 'pavement', 'HIGH STREET');
    tryPlaceHouse(79, 119, 'house_georgian_townhouse', 'pavement', 'HIGH STREET');
    tryPlaceHouse(79, 135, 'house_georgian_townhouse', 'pavement', 'HIGH STREET');
    tryPlaceHouse(92, 128, 'house_georgian_townhouse', 'pavement', 'LITTLE CHURCH ST');
    tryPlaceHouse(92, 136, 'house_edwardian_cottage', 'pavement', 'LITTLE CHURCH ST');
    tryPlaceHouse(100, 118, 'house_georgian_townhouse', 'pavement', 'CHURCH WALK');
    tryPlaceHouse(100, 128, 'house_victorian_terrace', 'pavement', 'CHURCH WALK');
    tryPlaceHouse(100, 136, 'house_edwardian_cottage', 'pavement', 'CHURCH WALK');
    // Little Elborow St / St Matthew's St infill
    tryPlaceHouse(35, 116, 'house_victorian_terrace', 'pavement', 'LITTLE ELBOROW ST');
    tryPlaceHouse(42, 116, 'house_georgian_townhouse', 'pavement', 'LITTLE ELBOROW ST');
    tryPlaceHouse(35, 136, 'house_victorian_terrace', 'pavement', 'LAWRENCE SHERIFF ST');
    tryPlaceHouse(42, 136, 'house_georgian_townhouse', 'pavement', 'LAWRENCE SHERIFF ST');
    inspectables.push({
        x: 68, y: 118, title: 'No. 42 Sheep Street (Georgian Townhouse)',
        lines: ['A Grade II listed Warwickshire Georgian townhouse with classic sash windows right on Sheep Street!']
    });
    // =========================================================
    // 11. VICTORIAN STREET FURNITURE (Zero props inside roundabouts!)
    // =========================================================
    const lampSpots = [
        [72, 86], [79, 86], [72, 96], [79, 96],
        [63, 46], [67, 56], [63, 68], [67, 74],
        [96, 44], [98, 60], [96, 76], [98, 88],
        [110, 93], [126, 93], [142, 93],
        [74, 106], [76, 120], [74, 134],
        [60, 96], [62, 112], [60, 128],
        [40, 86], [52, 86], [110, 55], [132, 55],
        [110, 70], [110, 83], [126, 50], [126, 76],
        [153, 40], [153, 72], [157, 104],
        [172, 112], [192, 132], [124, 150], [162, 150],
        [48, 142], [72, 142], [26, 52], [26, 88], [26, 124]
    ];
    for (const [lx, ly] of lampSpots) {
        const insideRb = roundabouts.some((rb) => Math.hypot(lx - rb.cx, ly - rb.cy) <= rb.outerRadius + 0.8);
        if (!insideRb && !solid[ly][lx] && !overlay[ly][lx])
            putO(lx, ly, 'lamp_post');
    }
    putO(65, 85, 'postbox');
    putO(99, 84, 'postbox');
    putO(157, 93, 'postbox');
    putO(71, 97, 'bench');
    putO(80, 97, 'bench');
    putO(74, 85, 'planter');
    putO(77, 85, 'planter');
    // Blue Heritage Plaque: Sir Norman Lockyer (Sheep Street!)
    putO(59, 108, 'plaque_post');
    inspectables.push({
        x: 59, y: 108, title: 'Blue Plaque: Sir Norman Lockyer',
        lines: [
            'Born on Sheep Street, Rugby in 1836! Sir Norman Lockyer co-discovered HELIUM in the Sun’s spectrum and founded the journal Nature!'
        ],
        plaqueId: 'norman_lockyer'
    });
    // =========================================================
    // 12. LIVELY RUGBY TOWNSFOLK, RESIDENTS & TRADERS (NPCs)
    // =========================================================
    npcs.push({
        id: 'market_veg_trader',
        name: 'FARMER GEORGE',
        role: 'Market Stallholder',
        sprite: 'trader',
        x: 67, y: 87, dir: 'down',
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
        x: 67, y: 90, dir: 'down',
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
        x: 73, y: 93, dir: 'right',
        dialogue: [
            'Welcome to OpenStreetMap-faithful RUGBY TOWN CENTRE (CV21), Warwickshire! Right behind you stands our 1887 Jubilee Clock Tower!',
            'North Street leads up to Caldecott Park, Regent Street runs north-south through the Independent Quarter, and Church Street heads east past St Andrew’s Church & Gardens!',
            'Hold SHIFT to jog (or grab Turbo Brogues at Sheep St Cobblers!), and press M anytime to open the Town Map!'
        ]
    }, {
        id: 'high_st_stroller',
        name: 'JACK',
        sprite: 'townsperson_b',
        x: 75, y: 118, dir: 'left',
        wanderRadius: 2,
        dialogue: [
            'This is High Street! Hunt’s Bookshop and Rare Finds are on the east side, Café Vin Cinq right near the south end!',
            'Keep walking south and you’ll reach Lawrence Sheriff Street, Rugby School, and The Close!'
        ]
    }, {
        id: 'sheep_st_local',
        name: 'CHARLOTTE',
        sprite: 'walker',
        x: 61, y: 112, dir: 'right',
        wanderRadius: 2,
        dialogue: [
            'Sheep Street runs parallel just west of High Street — home to The Bull, Sheep Street Cobblers, The Hideout, and Sir Norman Lockyer’s blue plaque!'
        ]
    }, {
        id: 'regent_st_shopper',
        name: 'HARRY',
        sprite: 'artist',
        x: 97, y: 63, dir: 'left',
        wanderRadius: 2,
        dialogue: [
            'You’re on Regent Street — running north-south right up toward Regent Place and Caldecott Park!',
            'Bank Street, Henry Street (Rugby Theatre!), and Castle Street (The Rupert Brooke!) branch east off Regent Street toward Albert Street!'
        ]
    }, {
        id: 'church_st_walker',
        name: 'MARGARET',
        sprite: 'townsperson_a',
        x: 102, y: 96, dir: 'down',
        dialogue: [
            'Right here is St Andrew’s Parish Church, with lush St Andrew’s Gardens stretching east along Church Street!',
            'Follow Church Street east to Railway Terrace and Clifton Road, right out to the Clifton Road / Whitehall Road roundabout!'
        ]
    }, {
        id: 'school_student',
        name: 'THEO',
        sprite: 'student',
        x: 64, y: 168, dir: 'left',
        wanderRadius: 3,
        dialogue: [
            'You’re standing on THE CLOSE — the exact field where William Webb Ellis picked up the ball and ran in 1823!',
            'East across Barby Road are Horton Crescent and Caldecott’s Piece, and north is Rugby School Gatehouse!'
        ]
    }, {
        id: 'park_ranger',
        name: 'RANGER BEN',
        sprite: 'walker',
        x: 66, y: 24, dir: 'down',
        dialogue: [
            'Welcome to Caldecott Park! Walk through the tall grass meadows to encounter wild Warwickshire critters!',
            'South of the park are Evreux Way, North Street, and Regent Place!'
        ]
    }, {
        id: 'museum_fan',
        name: 'NINA',
        sprite: 'student',
        x: 42, y: 112, dir: 'up',
        dialogue: [
            'North is Rugby Art Gallery & Museum on Little Elborow St (free critter healing inside!).',
            'South on St Matthew’s St is the Webb Ellis Rugby Football Museum — directly across from the bronze statue!'
        ]
    }, {
        id: 'gyratory_cyclist',
        name: 'CALLUM',
        sprite: 'walker',
        x: 34, y: 141, dir: 'left',
        dialogue: [
            'Ahead is the Warwick Street / Lawford Road / Dunchurch Road (A426) Gyratory Roundabout!',
            'Follow Corporation Street north from here and you’ll reach the Evreux Way / Newbold Road Roundabout!'
        ]
    }, {
        id: 'railway_terrace_resident',
        name: 'EVELYN',
        sprite: 'townsperson_a',
        x: 157, y: 50, dir: 'left',
        dialogue: [
            'Good morning from Railway Terrace! Between here, Bath Street, and Murray Road sit Rugby’s classic Victorian red-brick terraces!',
            'Head south down Railway Terrace and turn east onto Clifton Road to reach the Whitehall Road (B5414) roundabout!'
        ]
    });
    // =========================================================
    // 13. REAL OPENSTREETMAP AREA & STREET ZONES!
    // =========================================================
    const zones = [
        { name: 'CALDECOTT PARK', subtitle: 'Tall Grass, Duck Pond & Bandstand', x: 46, y: 2, w: 63, h: 29, music: 'park' },
        { name: 'NEWBOLD ROAD', subtitle: 'A426 North • Residential Terraces', x: 3, y: 2, w: 42, h: 20, music: 'overworld' },
        { name: 'NW ROUNDABOUT', subtitle: 'Corporation St • Evreux Way • A426', x: 21, y: 21, w: 14, h: 14, music: 'overworld' },
        { name: 'SW GYRATORY', subtitle: 'Warwick St • Lawford Rd • Dunchurch Rd', x: 21, y: 137, w: 14, h: 15, music: 'overworld' },
        { name: 'CLIFTON RD ROUNDABOUT', subtitle: 'Clifton Rd • Murray Rd • Whitehall Rd', x: 187, y: 107, w: 14, h: 14, music: 'overworld' },
        { name: 'HILLMORTON ROUNDABOUT', subtitle: 'Hillmorton Rd A428 • Whitehall B5414', x: 187, y: 145, w: 14, h: 14, music: 'overworld' },
        { name: 'OLIVER STREET', subtitle: 'West Rugby Victorian Terraces', x: 3, y: 22, w: 18, h: 16, music: 'overworld' },
        { name: 'EVREUX WAY', subtitle: 'NW Roundabout → North Street', x: 35, y: 31, w: 29, h: 6, music: 'overworld' },
        { name: 'REGENT PLACE', subtitle: 'South of Caldecott Park', x: 65, y: 31, w: 88, h: 5, music: 'overworld' },
        { name: 'CORPORATION STREET', subtitle: 'Western Ring Road (A426/A428)', x: 4, y: 39, w: 28, h: 98, music: 'overworld' },
        { name: 'RAILWAY TERRACE & BATH ST', subtitle: '1850s Victorian Terraces → Station', x: 153, y: 2, w: 38, h: 109, music: 'overworld' },
        { name: 'MURRAY ROAD', subtitle: 'East Rugby Victorian Quarter', x: 191, y: 2, w: 28, h: 104, music: 'overworld' },
        { name: 'WHITEHALL ROAD (B5414)', subtitle: 'Lawrence Sheriff School & Terraces', x: 164, y: 121, w: 54, h: 25, music: 'overworld' },
        { name: 'CLIFTON ROAD', subtitle: 'Railway Terrace → Whitehall Roundabout', x: 154, y: 111, w: 33, h: 9, music: 'overworld' },
        { name: 'RUGBY CENTRAL', subtitle: 'Market Mall Shopping Centre', x: 34, y: 49, w: 29, h: 28, music: 'overworld' },
        { name: 'NORTH STREET', subtitle: 'The Courthouse • Towards Market Place', x: 63, y: 36, w: 16, h: 47, music: 'overworld' },
        { name: 'REGENT STREET', subtitle: 'Independent Quarter (North–South)', x: 86, y: 37, w: 14, h: 55, music: 'overworld' },
        { name: 'HENRY STREET', subtitle: 'Rugby Theatre Quarter', x: 100, y: 46, w: 25, h: 11, music: 'overworld' },
        { name: 'BANK STREET', subtitle: 'Independent Quarter', x: 100, y: 61, w: 25, h: 11, music: 'overworld' },
        { name: 'CASTLE STREET', subtitle: 'The Rupert Brooke', x: 100, y: 74, w: 38, h: 11, music: 'overworld' },
        { name: 'ALBERT STREET', subtitle: 'Victorian Terraces & Shops', x: 124, y: 36, w: 28, h: 56, music: 'overworld' },
        { name: 'MARKET PLACE', subtitle: '1887 Jubilee Clock Tower', x: 64, y: 83, w: 25, h: 16, music: 'overworld' },
        { name: 'CHAPEL STREET', subtitle: 'Market Place → Corporation St', x: 31, y: 78, w: 33, h: 14, music: 'overworld' },
        { name: 'CHURCH STREET', subtitle: "St Andrew's Church & Gardens", x: 89, y: 86, w: 64, h: 12, music: 'overworld' },
        { name: "ST ANDREW'S GARDENS", subtitle: 'Church Street Parish Park', x: 91, y: 98, w: 59, h: 24, music: 'park' },
        { name: 'ELSEE RD & MOULTRIE RD', subtitle: 'South-East Residential Streets', x: 108, y: 122, w: 54, h: 27, music: 'overworld' },
        { name: 'LITTLE CHURCH STREET', subtitle: 'The Merchants Inn', x: 88, y: 98, w: 19, h: 44, music: 'overworld' },
        { name: 'HIGH STREET', subtitle: 'Historic Pedestrian Shopping Spine', x: 73, y: 99, w: 14, h: 43, music: 'overworld' },
        { name: 'SHEEP STREET & DRURY LANE', subtitle: 'Historic Shops & Georgian Homes', x: 50, y: 93, w: 22, h: 49, music: 'overworld' },
        { name: 'LITTLE ELBOROW & ST MATTHEW ST', subtitle: 'Art Gallery & Webb Ellis Museum', x: 31, y: 100, w: 19, h: 42, music: 'overworld' },
        { name: 'LAWRENCE SHERIFF ST', subtitle: 'Rugby School & Statue Plaza', x: 34, y: 142, w: 62, h: 6, music: 'overworld' },
        { name: 'HILLMORTON ROAD (A428)', subtitle: 'South Arterial → Whitehall Roundabout', x: 95, y: 149, w: 92, h: 6, music: 'overworld' },
        { name: 'RUGBY SCHOOL & THE CLOSE', subtitle: 'Birthplace of Rugby (1823)', x: 34, y: 148, w: 58, h: 33, music: 'park' },
        { name: 'HORTON CRESCENT', subtitle: 'Georgian & Edwardian Residences', x: 95, y: 155, w: 44, h: 26, music: 'overworld' },
        { name: "CALDECOTT'S PIECE", subtitle: 'Wildflower Meadow & Critters', x: 140, y: 155, w: 46, h: 26, music: 'park' }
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
