export const OVERWORLD_W = 96;
export const OVERWORLD_H = 84;
export const OVERWORLD_DOORS = {
    hunts_bookshop: { overworldX: 41, overworldY: 55 },
    cafe_vin_cinq: { overworldX: 52, overworldY: 53 },
    rare_finds: { overworldX: 52, overworldY: 61 },
    the_bull: { overworldX: 26, overworldY: 50 },
    sheep_cobblers: { overworldX: 36, overworldY: 51 },
    the_hideout: { overworldX: 36, overworldY: 62 },
    the_crown: { overworldX: 43, overworldY: 36 },
    molino_coffee: { overworldX: 59, overworldY: 40 },
    rugby_central: { overworldX: 33, overworldY: 36 },
    bacco_lounge: { overworldX: 64, overworldY: 32 },
    rupert_brooke: { overworldX: 74, overworldY: 32 },
    sass_boutique: { overworldX: 83, overworldY: 32 },
    wild_and_free: { overworldX: 61, overworldY: 25 },
    rugby_theatre: { overworldX: 82, overworldY: 26 },
    st_andrews: { overworldX: 75, overworldY: 56 },
    merchants_inn: { overworldX: 58, overworldY: 58 },
    art_gallery: { overworldX: 16, overworldY: 53 },
    webb_ellis_museum: { overworldX: 16, overworldY: 64 },
    rugby_school: { overworldX: 37, overworldY: 74 },
    the_courthouse: { overworldX: 54, overworldY: 25 }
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
    // 1. OUTER TOWN PERIMETER TREES
    // =========================================================
    for (let x = 0; x < w; x++) {
        putO(x, 0, 'tree_oak');
        putO(x, 1, 'tree_oak');
        putO(x, h - 1, 'tree_oak');
    }
    for (let y = 0; y < h; y++) {
        putO(0, y, 'tree_oak');
        putO(1, y, 'tree_oak');
        putO(2, y, 'tree_oak');
        putO(w - 1, y, 'tree_oak');
        putO(w - 2, y, 'tree_oak');
        putO(w - 3, y, 'tree_oak');
    }
    // Base urban town centre paving cleanly up to the perimeter trees (y=20..70, x=3..92)
    fillG(3, 20, 92, 70, 'pavement', false);
    // =========================================================
    // 2. CALDECOTT PARK (North of Evreux Way — y=2..16)
    // =========================================================
    fillG(3, 2, 92, 16, 'grass', false);
    // Decorative wildflowers
    for (let x = 10; x <= 86; x += 5) {
        if (ground[4][x] === 'grass')
            ground[4][x] = 'grass_flower';
        if (ground[13][x] === 'grass')
            ground[13][x] = 'grass_flower';
    }
    // Ornate Iron Fence along southern edge of Caldecott Park with wide central gate
    for (let x = 6; x <= 90; x++) {
        if (x >= 48 && x <= 53)
            continue; // Main Southern Park Gate!
        if (x >= 23 && x <= 25)
            continue; // West Park Gate!
        putO(x, 15, 'fence_iron');
    }
    // Park footpaths
    clearRect(49, 10, 52, 16, 'cobble_warm');
    clearRect(24, 11, 25, 16, 'cobble_warm');
    clearRect(24, 11, 74, 12, 'cobble_warm');
    clearRect(46, 5, 55, 11, 'cobble_warm');
    // Duck Pond (west side of park)
    fillG(28, 4, 38, 9, 'water', true);
    // Victorian Bandstand (centre of Caldecott Park)
    heroProps.push({ id: 'caldecott_bandstand', kind: 'park_bandstand', x: 48, y: 5, w: 5, h: 4 });
    for (let y = 6; y <= 8; y++)
        for (let x = 49; x <= 51; x++)
            solid[y][x] = true;
    // TALL GRASS PATCHES (Wild Warwickshire Critters!)
    fillG(10, 4, 21, 12, 'tall_grass', false);
    fillG(60, 4, 79, 9, 'tall_grass', false);
    // Park Oak Trees & Benches
    for (const [tx, ty] of [[6, 3], [7, 8], [41, 4], [43, 8], [57, 4], [83, 4], [86, 8], [84, 12], [12, 13]]) {
        putO(tx, ty, 'tree_oak');
    }
    putO(47, 13, 'bench');
    putO(54, 13, 'bench');
    putO(39, 10, 'bench');
    signs.push({ x: 48, y: 14, w: 6, text: 'CALDECOTT PARK', bg: '#15803d', fg: '#fef9c3' });
    // =========================================================
    // 3. EVREUX WAY / CORPORATION STREET (y=17..19)
    // =========================================================
    fillG(3, 17, 92, 19, 'asphalt', false);
    for (let x = 4; x <= 91; x++) {
        ground[18][x] = 'asphalt_dash_h';
    }
    // Zebra Crossings
    for (let y = 17; y <= 19; y++) {
        ground[y][49] = 'zebra_h';
        ground[y][50] = 'zebra_h';
        ground[y][51] = 'zebra_h';
        ground[y][24] = 'zebra_h';
        ground[y][25] = 'zebra_h';
    }
    fillG(3, 16, 92, 16, 'pavement', false);
    fillG(3, 20, 92, 20, 'pavement', false);
    // =========================================================
    // 4. CORE STREETS NETWORK (GPS-Accurate Rugby Town Centre!)
    // =========================================================
    // North Street (connecting Evreux Way south to Market Place!)
    clearRect(48, 20, 52, 37, 'asphalt');
    for (let y = 21; y <= 35; y++)
        ground[y][50] = 'asphalt_dash_v';
    clearRect(47, 20, 47, 37, 'pavement');
    clearRect(53, 20, 53, 37, 'pavement');
    // Bank Street (east from North Street: Independent Quarter!)
    clearRect(53, 26, 75, 27, 'cobble');
    // Henry Street (running north-south on East side of Independent Quarter!)
    clearRect(75, 20, 78, 36, 'cobble');
    clearRect(78, 27, 88, 28, 'cobble');
    // Regent Street (wide lively shopping street east of Clock Tower!)
    clearRect(53, 33, 90, 36, 'cobble_warm');
    // MARKET PLACE & CLOCK TOWER PLAZA (The Heart of Rugby!)
    clearRect(38, 37, 62, 47, 'cobble_warm');
    // Chapel Street (west from Market Place!)
    clearRect(8, 38, 38, 42, 'cobble');
    // Church Street (east from Market Place past St Andrew's Church!)
    clearRect(62, 43, 91, 46, 'asphalt');
    for (let x = 64; x <= 90; x++)
        ground[44][x] = 'asphalt_dash_h';
    clearRect(62, 42, 91, 42, 'pavement');
    clearRect(62, 47, 91, 47, 'pavement');
    // Little Church Street (south from Church St past Merchants Inn & St Andrew's!)
    clearRect(62, 47, 65, 66, 'cobble');
    // High Street (historic pedestrianized spine south from Market Place!)
    clearRect(45, 47, 49, 66, 'cobble_warm');
    // Sheep Street (historic street southwest of Market Place, parallel to High St!)
    clearRect(29, 42, 33, 66, 'cobble_warm');
    // Drury Passage (cozy cobbled cut-through connecting Sheep St <-> High St!)
    clearRect(33, 56, 45, 57, 'cobble');
    // Little Elborow Street & Art Gallery Forecourt (west of Sheep St!)
    clearRect(8, 54, 29, 57, 'pavement');
    clearRect(7, 42, 9, 66, 'cobble');
    // St Matthew's Street (south of Art Gallery, opposite Rugby School!)
    clearRect(8, 57, 29, 59, 'cobble');
    clearRect(8, 65, 29, 66, 'pavement');
    // Lawrence Sheriff Street (grand southern avenue along Rugby School!)
    clearRect(7, 66, 72, 69, 'asphalt');
    for (let x = 9; x <= 70; x++)
        ground[67][x] = 'asphalt_dash_h';
    for (let y = 66; y <= 69; y++) {
        ground[y][29] = 'zebra_h';
        ground[y][30] = 'zebra_h';
        ground[y][46] = 'zebra_h';
        ground[y][47] = 'zebra_h';
    }
    clearRect(7, 70, 88, 70, 'pavement');
    // =========================================================
    // 5. PLACE ALL REAL RUGBY BUILDINGS & WALKABLE SHOPS!
    // =========================================================
    const placeBuilding = (b) => {
        const { x, y, w: bw, h: bh } = b;
        const baseGround = b.groundUnder ?? 'pavement';
        for (let by = y; by < y + bh; by++) {
            for (let bx = x; bx < x + bw; bx++) {
                overlay[by][bx] = null;
                solid[by][bx] = true;
                // Clean ground underneath transparent illustrated PNG buildings (zero blocky tile corners!)
                ground[by][bx] = baseGround;
            }
        }
        // Doorway tile stays walkable to trigger warp seamlessly!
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
    // --- RUGBY CENTRAL SHOPPING CENTRE (Northwest of Clock Tower!) ---
    placeBuilding({
        id: 'rugby_central_ext',
        spriteKey: 'rugby_central',
        x: 16, y: 22, w: 24, h: 15,
        roof: 'roof_slate', wall: 'mall_glass', windowTile: 'mall_glass',
        doorTile: 'door_glass', doorX: 33,
        signText: 'RUGBY CENTRAL MALL', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_central', targetSpawnX: 16, targetSpawnY: 19, stampId: 'rugby_central',
        extraHeadroomPx: 12
    });
    // Double glass door spanning illustrated entrance bay (tiles 32, 33, 34!)
    solid[36][32] = false;
    solid[36][34] = false;
    warps.push({
        x: 32, y: 36, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central'
    });
    warps.push({
        x: 34, y: 36, targetMap: 'rugby_central', targetX: 16, targetY: 19, targetDir: 'up', label: 'RUGBY CENTRAL', stampId: 'rugby_central'
    });
    // --- MARKET PLACE FRAMING BUILDINGS ---
    placeBuilding({
        id: 'the_crown_ext',
        spriteKey: 'shop_pub_tudor',
        x: 40, y: 31, w: 7, h: 6,
        roof: 'roof_terra', wall: 'brick_tudor', windowTile: 'window_pub', awning: 'awning_red',
        doorTile: 'door_pub', doorX: 43,
        signText: 'THE CROWN', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_crown', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_crown',
        groundUnder: 'cobble_warm', extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'molino_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 56, y: 37, w: 6, h: 4,
        roof: 'roof_gold', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 59,
        signText: 'MOLINO COFFEE', signBg: '#78350f', signFg: '#fef3c7',
        targetMap: 'molino_coffee', targetSpawnX: 6, targetSpawnY: 8, stampId: 'molino_coffee',
        groundUnder: 'cobble_warm', extraHeadroomPx: 54
    });
    // --- NORTH STREET & BANK STREET ---
    placeBuilding({
        id: 'courthouse_ext',
        spriteKey: 'shop_pub_tudor',
        x: 53, y: 21, w: 5, h: 5,
        roof: 'roof_slate', wall: 'brick_red', windowTile: 'window_pub',
        doorTile: 'door_pub', doorX: 54,
        signText: 'THE COURTHOUSE', signBg: '#1e293b', signFg: '#fde047',
        targetMap: 'the_courthouse', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_courthouse',
        extraHeadroomPx: 28
    });
    placeBuilding({
        id: 'wild_and_free_ext',
        spriteKey: 'shop_boutique',
        x: 59, y: 21, w: 6, h: 5,
        roof: 'roof_green', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_green',
        doorTile: 'door_wood', doorX: 61,
        signText: 'WILD & FREE', signBg: '#15803d', signFg: '#fef9c3',
        targetMap: 'wild_and_free', targetSpawnX: 6, targetSpawnY: 8, stampId: 'wild_and_free',
        extraHeadroomPx: 32
    });
    // Decorative Bank St independent shop (Carvells Electrical)
    placeBuilding({
        id: 'carvells_ext',
        spriteKey: 'shop_bookshop',
        x: 66, y: 21, w: 7, h: 5,
        roof: 'roof_blue', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 69,
        signText: 'CARVELLS', signBg: '#1d4ed8', signFg: '#ffffff',
        extraHeadroomPx: 32
    });
    solid[25][69] = true;
    inspectables.push({
        x: 69, y: 25, title: 'Carvells Electrical (Bank St)',
        lines: ['A classic Rugby Independent Quarter shopfront! Window display full of vintage radios & appliances.']
    });
    // --- HENRY STREET: RUGBY THEATRE ---
    placeBuilding({
        id: 'rugby_theatre_ext',
        spriteKey: 'shop_theatre',
        x: 79, y: 21, w: 9, h: 6,
        roof: 'roof_purple', wall: 'brick_red', windowTile: 'window_modern', awning: 'awning_red',
        doorTile: 'door_glass', doorX: 82,
        signText: 'RUGBY THEATRE', signBg: '#881337', signFg: '#fde047',
        targetMap: 'rugby_theatre', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_theatre',
        extraHeadroomPx: 36
    });
    // --- REGENT STREET (INDEPENDENT QUARTER) ---
    placeBuilding({
        id: 'bacco_lounge_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 60, y: 28, w: 8, h: 5,
        roof: 'roof_purple', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_purple',
        doorTile: 'door_wood', doorX: 64,
        signText: 'BACCO LOUNGE', signBg: '#581c87', signFg: '#fef08a',
        targetMap: 'bacco_lounge', targetSpawnX: 7, targetSpawnY: 9, stampId: 'bacco_lounge',
        extraHeadroomPx: 46
    });
    placeBuilding({
        id: 'rupert_brooke_ext',
        spriteKey: 'shop_theatre',
        x: 70, y: 28, w: 8, h: 5,
        roof: 'roof_slate', wall: 'brick_red', windowTile: 'window_pub', awning: 'awning_blue',
        doorTile: 'door_pub', doorX: 74,
        signText: 'THE RUPERT BROOKE', signBg: '#1e3a8a', signFg: '#f8fafc',
        targetMap: 'rupert_brooke', targetSpawnX: 7, targetSpawnY: 9, stampId: 'rupert_brooke',
        extraHeadroomPx: 38
    });
    placeBuilding({
        id: 'sass_ext',
        spriteKey: 'shop_boutique',
        x: 80, y: 28, w: 7, h: 5,
        roof: 'roof_gold', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_teal',
        doorTile: 'door_wood', doorX: 83,
        signText: 'SASS GIFTS', signBg: '#0f766e', signFg: '#fef9c3',
        targetMap: 'sass_boutique', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sass_boutique',
        extraHeadroomPx: 36
    });
    // --- CHURCHSIDE ARCADE (North of Church Street) ---
    placeBuilding({
        id: 'churchside_ext',
        spriteKey: 'shop_theatre',
        x: 66, y: 37, w: 12, h: 5,
        roof: 'roof_terra', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 72,
        signText: 'CHURCHSIDE ARCADE', signBg: '#92400e', signFg: '#fef3c7',
        extraHeadroomPx: 40
    });
    solid[41][72] = true;
    inspectables.push({
        x: 72, y: 41, title: 'Churchside Arcade (The Revel Bakery & La Casa Loco)',
        lines: ['Smells like freshly baked Warwickshire sourdough and spicy tacos drifting onto Church Street!']
    });
    // --- ST ANDREW'S PARISH CHURCH & CHURCHYARD (East-Southeast of Clock Tower!) ---
    fillG(67, 48, 86, 65, 'grass', false);
    for (let x = 67; x <= 86; x++) {
        if (x >= 74 && x <= 76)
            continue; // Churchyard North Lychgate!
        putO(x, 48, 'fence_iron');
        putO(x, 65, 'fence_iron');
    }
    for (let y = 48; y <= 65; y++) {
        if (y >= 56 && y <= 58)
            continue; // West gate to Little Church St!
        putO(67, y, 'fence_iron');
        putO(86, y, 'fence_iron');
    }
    clearRect(74, 48, 76, 61, 'cobble');
    clearRect(66, 57, 76, 58, 'cobble');
    placeBuilding({
        id: 'st_andrews_ext',
        spriteKey: 'st_andrews_church',
        x: 70, y: 50, w: 12, h: 7,
        roof: 'roof_slate', wall: 'brick_stone', windowTile: 'window_gothic',
        doorTile: 'door_arch', doorX: 75,
        signText: "ST ANDREW'S CHURCH", signBg: '#334155', signFg: '#fef08a',
        targetMap: 'st_andrews', targetSpawnX: 8, targetSpawnY: 12, stampId: 'st_andrews',
        groundUnder: 'grass', extraHeadroomPx: 165
    });
    for (const [gx, gy] of [[69, 51], [69, 54], [70, 61], [72, 62], [79, 61], [82, 62], [83, 53], [84, 58]]) {
        putO(gx, gy, 'gravestone');
    }
    putO(84, 50, 'tree_oak');
    putO(84, 62, 'tree_oak');
    putO(69, 62, 'tree_oak');
    // --- THE MERCHANTS INN (Little Church Street) ---
    placeBuilding({
        id: 'merchants_inn_ext',
        spriteKey: 'shop_pub_tudor',
        x: 55, y: 53, w: 6, h: 6,
        roof: 'roof_terra', wall: 'brick_tudor', windowTile: 'window_pub', awning: 'awning_red',
        doorTile: 'door_pub', doorX: 58,
        signText: 'MERCHANTS INN', signBg: '#7f1d1d', signFg: '#fef3c7',
        targetMap: 'merchants_inn', targetSpawnX: 7, targetSpawnY: 9, stampId: 'merchants_inn',
        extraHeadroomPx: 26
    });
    clearRect(55, 59, 62, 60, 'cobble');
    // --- HIGH STREET SHOPS (South from Market Place!) ---
    placeBuilding({
        id: 'hunts_bookshop_ext',
        spriteKey: 'shop_bookshop',
        x: 39, y: 50, w: 6, h: 6,
        roof: 'roof_blue', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 41,
        signText: "HUNT'S BOOKSHOP", signBg: '#1e3a8a', signFg: '#fef08a',
        targetMap: 'hunts_bookshop', targetSpawnX: 7, targetSpawnY: 9, stampId: 'hunts_bookshop',
        extraHeadroomPx: 26
    });
    placeBuilding({
        id: 'cafe_vin_cinq_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 50, y: 48, w: 5, h: 6,
        roof: 'roof_slate', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_red',
        doorTile: 'door_wood', doorX: 52,
        signText: 'CAFÉ VIN CINQ', signBg: '#991b1b', signFg: '#ffffff',
        targetMap: 'cafe_vin_cinq', targetSpawnX: 7, targetSpawnY: 9, stampId: 'cafe_vin_cinq',
        extraHeadroomPx: 32
    });
    clearRect(50, 54, 54, 55, 'cobble_warm');
    placeBuilding({
        id: 'rare_finds_ext',
        spriteKey: 'shop_boutique',
        x: 50, y: 56, w: 5, h: 6,
        roof: 'roof_purple', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_purple',
        doorTile: 'door_wood', doorX: 52,
        signText: 'RARE FINDS', signBg: '#6b21a8', signFg: '#fef08a',
        targetMap: 'rare_finds', targetSpawnX: 6, targetSpawnY: 8, stampId: 'rare_finds',
        extraHeadroomPx: 22
    });
    clearRect(50, 62, 54, 63, 'cobble_warm');
    putO(55, 50, 'planter');
    putO(57, 50, 'bench');
    putO(59, 50, 'planter');
    // --- SHEEP STREET SHOPS (Southwest of Market Place!) ---
    placeBuilding({
        id: 'the_bull_ext',
        spriteKey: 'shop_pub_tudor',
        x: 23, y: 45, w: 6, h: 6,
        roof: 'roof_terra', wall: 'brick_tudor', windowTile: 'window_pub', awning: 'awning_red',
        doorTile: 'door_pub', doorX: 26,
        signText: 'THE BULL', signBg: '#7f1d1d', signFg: '#fde047',
        targetMap: 'the_bull', targetSpawnX: 7, targetSpawnY: 9, stampId: 'the_bull',
        extraHeadroomPx: 26
    });
    clearRect(23, 51, 29, 52, 'cobble_warm');
    placeBuilding({
        id: 'sheep_cobblers_ext',
        spriteKey: 'shop_bookshop',
        x: 34, y: 46, w: 5, h: 6,
        roof: 'roof_gold', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_gold',
        doorTile: 'door_wood', doorX: 36,
        signText: 'COBBLERS', signBg: '#9a3412', signFg: '#fef3c7',
        targetMap: 'sheep_cobblers', targetSpawnX: 6, targetSpawnY: 8, stampId: 'sheep_cobblers',
        extraHeadroomPx: 20
    });
    clearRect(33, 52, 38, 53, 'cobble_warm');
    placeBuilding({
        id: 'the_hideout_ext',
        spriteKey: 'shop_cafe_bistro',
        x: 34, y: 58, w: 5, h: 5,
        roof: 'roof_green', wall: 'brick_cream', windowTile: 'window_shop', awning: 'awning_green',
        doorTile: 'door_wood', doorX: 36,
        signText: 'THE HIDEOUT', signBg: '#166534', signFg: '#fef9c3',
        targetMap: 'the_hideout', targetSpawnX: 6, targetSpawnY: 8, stampId: 'the_hideout',
        extraHeadroomPx: 42
    });
    clearRect(33, 63, 38, 64, 'cobble_warm');
    // --- LITTLE ELBOROW ST: RUGBY ART GALLERY, MUSEUM & VISITOR CENTRE ---
    placeBuilding({
        id: 'art_gallery_ext',
        spriteKey: 'art_gallery_museum',
        x: 10, y: 46, w: 12, h: 8,
        roof: 'roof_glass', wall: 'brick_red', windowTile: 'window_modern',
        doorTile: 'door_glass', doorX: 16,
        signText: 'ART GALLERY & MUSEUM', signBg: '#312e81', signFg: '#fef08a',
        targetMap: 'art_gallery', targetSpawnX: 9, targetSpawnY: 11, stampId: 'art_gallery',
        extraHeadroomPx: 42
    });
    putO(12, 55, 'planter');
    putO(20, 55, 'planter');
    putO(21, 56, 'phonebox');
    // --- ST MATTHEW'S ST: WEBB ELLIS RUGBY FOOTBALL MUSEUM ---
    placeBuilding({
        id: 'webb_ellis_ext',
        spriteKey: 'shop_bookshop',
        x: 11, y: 59, w: 10, h: 6,
        roof: 'roof_terra', wall: 'brick_red', windowTile: 'window_shop', awning: 'awning_blue',
        doorTile: 'door_wood', doorX: 16,
        signText: 'WEBB ELLIS MUSEUM', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'webb_ellis_museum', targetSpawnX: 8, targetSpawnY: 10, stampId: 'webb_ellis_museum',
        extraHeadroomPx: 44
    });
    // =========================================================
    // 6. LAWRENCE SHERIFF ST, WEBB ELLIS STATUE, RUGBY SCHOOL & THE CLOSE
    // =========================================================
    fillG(3, 71, 91, 82, 'grass', false);
    clearRect(22, 70, 30, 75, 'cobble_warm');
    heroProps.push({ id: 'webb_ellis_statue', kind: 'webb_ellis_statue', x: 25, y: 71, w: 2, h: 2 });
    solid[72][25] = true;
    solid[72][26] = true;
    inspectables.push({
        x: 25, y: 72, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    });
    inspectables.push({
        x: 26, y: 72, title: 'William Webb Ellis Statue (1823)',
        lines: [
            'A gleaming bronze statue of William Webb Ellis sprinting with the ball in his arms!',
            '"With a fine disregard for the rules of football, first took the ball in his arms and ran with it — A.D. 1823."'
        ],
        plaqueId: 'webb_ellis'
    });
    // Rugby School Gatehouse (Founded 1567)
    clearRect(31, 70, 43, 76, 'cobble_warm');
    placeBuilding({
        id: 'rugby_school_ext',
        spriteKey: 'rugby_school',
        x: 32, y: 70, w: 10, h: 5,
        roof: 'roof_slate', wall: 'brick_red', windowTile: 'window_gothic',
        doorTile: 'door_arch', doorX: 37,
        signText: 'RUGBY SCHOOL • 1567', signBg: '#1e3a8a', signFg: '#fde047',
        targetMap: 'rugby_school', targetSpawnX: 8, targetSpawnY: 11, stampId: 'rugby_school',
        groundUnder: 'cobble_warm', extraHeadroomPx: 92
    });
    // Wide double arched gatehouse doorway (tiles 36 and 37!)
    solid[74][36] = false;
    warps.push({
        x: 36, y: 74, targetMap: 'rugby_school', targetX: 8, targetY: 11, targetDir: 'up', label: 'RUGBY SCHOOL', stampId: 'rugby_school'
    });
    // THE CLOSE — Legendary Rugby Pitch! (x=45..78, y=72..80)
    fillG(45, 72, 78, 80, 'pitch_grass', false);
    for (let x = 46; x <= 77; x++) {
        ground[72][x] = 'pitch_line_h';
        ground[80][x] = 'pitch_line_h';
    }
    for (let y = 72; y <= 80; y++) {
        ground[y][46] = 'pitch_line_v';
        ground[y][61] = 'pitch_line_v';
        ground[y][77] = 'pitch_line_v';
    }
    ground[76][61] = 'pitch_center';
    // Crisp White H-Shaped Rugby Goalposts!
    heroProps.push({ id: 'goal_west', kind: 'rugby_goalpost', x: 46, y: 74, w: 2, h: 3 });
    heroProps.push({ id: 'goal_east', kind: 'rugby_goalpost', x: 76, y: 74, w: 2, h: 3 });
    // Tall grass border along eastern Close woods (second critter habitat!)
    fillG(80, 71, 88, 79, 'tall_grass', false);
    for (const [tx, ty] of [[12, 74], [15, 77], [19, 73], [24, 78], [32, 79], [40, 79], [90, 73], [90, 78]]) {
        putO(tx, ty, 'tree_oak');
    }
    // =========================================================
    // 7. HERO LANDMARK: 1887 JUBILEE CLOCK TOWER & OUTDOOR MARKET!
    // =========================================================
    heroProps.push({ id: 'jubilee_clock_tower', kind: 'clock_tower', x: 48, y: 39, w: 4, h: 5 });
    solid[42][49] = true;
    solid[42][50] = true;
    solid[43][49] = true;
    solid[43][50] = true;
    inspectables.push({
        x: 49, y: 43, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    });
    inspectables.push({
        x: 50, y: 43, title: '1887 Jubilee Clock Tower',
        lines: [
            'Erected in 1887 to celebrate Queen Victoria’s Golden Jubilee right in the heart of Market Place!',
            'Its four clock faces keep real-world time for everyone strolling through Rugby town centre.'
        ],
        plaqueId: 'clock_tower'
    });
    // Friday/Saturday Outdoor Market Stalls in Market Place!
    putO(42, 41, 'stall_veg');
    putO(43, 41, 'stall_veg');
    putO(42, 44, 'stall_bakery');
    putO(43, 44, 'stall_bakery');
    putO(54, 42, 'stall_craft');
    putO(55, 42, 'stall_craft');
    putO(54, 45, 'stall_food');
    putO(55, 45, 'stall_food');
    // Street Furniture: Ornate Victorian Lamp Posts (with flower baskets!), Red UK Postboxes, Benches, Stone Planters & Town Trees!
    for (const [lx, ly] of [
        [47, 38], [52, 38], [47, 46], [52, 46],
        [45, 50], [49, 55], [45, 62],
        [29, 44], [33, 54], [29, 63],
        [58, 33], [69, 33], [79, 33], [87, 33],
        [65, 42], [73, 42], [82, 42],
        [24, 65], [38, 65], [56, 65],
        [47, 25], [53, 29], [20, 38], [28, 38]
    ]) {
        putO(lx, ly, 'lamp_post');
    }
    putO(39, 38, 'postbox');
    putO(54, 36, 'postbox');
    putO(44, 46, 'bench');
    putO(53, 46, 'bench');
    putO(48, 37, 'planter');
    putO(51, 37, 'planter');
    // Charming Town-Centre Pocket Gardens & Street Dressing (turns bare grey paving pockets into lush Rugby civic spaces!)
    // East Regent St / Churchside pocket plaza (x=80..90, y=38..41)
    fillG(81, 38, 89, 41, 'grass', false);
    ground[39][83] = 'grass_flower';
    ground[40][87] = 'grass_flower';
    putO(82, 39, 'tree_oak');
    putO(88, 39, 'tree_oak');
    putO(85, 40, 'bench');
    putO(80, 39, 'planter');
    putO(90, 39, 'planter');
    // West Market Mall / Chapel St leafy boulevard pocket (x=10..14, y=24..36)
    fillG(6, 22, 13, 35, 'grass', false);
    ground[25][9] = 'grass_flower';
    ground[31][11] = 'grass_flower';
    putO(8, 24, 'tree_oak');
    putO(11, 29, 'tree_oak');
    putO(8, 33, 'tree_oak');
    putO(14, 37, 'planter');
    putO(18, 37, 'bench');
    putO(22, 37, 'planter');
    // Evreux Way leafy boulevard planters along north edge of Rugby Central & Bank St
    for (const [px, py] of [[18, 20], [28, 20], [38, 20], [44, 20], [58, 20], [68, 20], [88, 20]]) {
        putO(px, py, 'planter');
    }
    // High Street & Little Church Street pocket greenery (between Rare Finds & Lawrence Sheriff St)
    putO(56, 62, 'planter');
    putO(58, 62, 'bench');
    putO(60, 62, 'planter');
    putO(42, 62, 'planter');
    putO(42, 64, 'bench');
    putO(24, 56, 'planter');
    putO(26, 56, 'bench');
    // Blue Heritage Plaque: Sir Norman Lockyer (Sheep Street!)
    putO(28, 54, 'plaque_post');
    inspectables.push({
        x: 28, y: 54, title: 'Blue Plaque: Sir Norman Lockyer',
        lines: [
            'Born on Sheep Street, Rugby in 1836! Sir Norman Lockyer co-discovered HELIUM in the Sun’s spectrum and founded the journal Nature!'
        ],
        plaqueId: 'norman_lockyer'
    });
    // =========================================================
    // 8. LIVELY RUGBY TOWNSFOLK & MARKET TRADERS (NPCs)
    // =========================================================
    npcs.push({
        id: 'market_veg_trader',
        name: 'FARMER GEORGE',
        role: 'Market Stallholder',
        sprite: 'trader',
        x: 42, y: 40, dir: 'down',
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
        x: 42, y: 43, dir: 'down',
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
        x: 48, y: 45, dir: 'right',
        dialogue: [
            'Welcome to RUGBY TOWN CENTRE (CV21), Warwickshire! Right behind you stands our famous 1887 Jubilee Clock Tower!',
            'You can walk right into 20 real local shops, cafés, pubs, Rugby Central Mall, St Andrew’s Church, and the museums!',
            'Press M anytime to open your Town Map, or visit Rugby Art Gallery & Museum on Little Elborow St to heal your critters!'
        ]
    }, {
        id: 'high_st_stroller',
        name: 'JACK',
        sprite: 'townsperson_b',
        x: 47, y: 53, dir: 'left',
        wanderRadius: 2,
        dialogue: [
            'This is High Street! Hunt’s Bookshop is on the west side, Café Vin Cinq and Rare Finds on the east.',
            'Head straight south and you’ll hit Lawrence Sheriff Street and Rugby School!'
        ]
    }, {
        id: 'sheep_st_local',
        name: 'CHARLOTTE',
        sprite: 'walker',
        x: 31, y: 53, dir: 'right',
        wanderRadius: 2,
        dialogue: [
            'Sheep Street is packed with character — The Bull pub, The Hideout café, and Sheep Street Cobblers!',
            'Don’t miss the blue plaque for Sir Norman Lockyer — he discovered Helium right from this street!'
        ]
    }, {
        id: 'regent_st_shopper',
        name: 'HARRY',
        sprite: 'artist',
        x: 68, y: 34, dir: 'up',
        wanderRadius: 2,
        dialogue: [
            'Welcome to the Independent Quarter — Regent Street, Bank Street, and Henry Street!',
            'Bacco Lounge, The Rupert Brooke, Sass, Wild & Free, and Rugby Theatre are all right here!'
        ]
    }, {
        id: 'church_st_walker',
        name: 'MARGARET',
        sprite: 'townsperson_a',
        x: 72, y: 47, dir: 'down',
        dialogue: [
            'St Andrew’s Parish Church has stood in the heart of Rugby for centuries. Step inside to admire the stained glass!',
            'And just down Little Church Street is The Merchants Inn — proper Warwickshire real ale!'
        ]
    }, {
        id: 'school_student',
        name: 'THEO',
        sprite: 'student',
        x: 56, y: 76, dir: 'left',
        wanderRadius: 3,
        dialogue: [
            'You’re standing on THE CLOSE — the exact field where William Webb Ellis picked up the ball and ran in 1823!',
            'Step inside Rugby School Hall if you want to challenge Coach Ellis to a friendly match!'
        ]
    }, {
        id: 'park_ranger',
        name: 'RANGER BEN',
        sprite: 'walker',
        x: 53, y: 12, dir: 'down',
        dialogue: [
            'Welcome to Caldecott Park! Walk through the tall grass patches if you want to meet wild Warwickshire critters!',
            'Need Critter Balls or Tonics? Pop across Evreux Way into Rugby Central’s Superdrug or the Webb Ellis Museum!'
        ]
    }, {
        id: 'museum_fan',
        name: 'NINA',
        sprite: 'student',
        x: 19, y: 58, dir: 'up',
        dialogue: [
            'North is the Rugby Art Gallery & Museum (with Roman Tripontium finds & free critter healing!).',
            'South is the Webb Ellis Rugby Football Museum — the original 1842 Gilbert ball workshop!'
        ]
    });
    // =========================================================
    // 9. STREET NAME ZONES (For Classic GBA Slide-In Area Banners!)
    // =========================================================
    const zones = [
        { name: 'CALDECOTT PARK', subtitle: 'Tall Grass & Victorian Bandstand', x: 3, y: 2, w: 90, h: 14, music: 'park' },
        { name: 'EVREUX WAY', subtitle: 'Ring Road Crossing', x: 3, y: 16, w: 90, h: 5, music: 'overworld' },
        { name: 'RUGBY CENTRAL', subtitle: 'Market Mall Entrance', x: 15, y: 21, w: 26, h: 16, music: 'overworld' },
        { name: 'NORTH STREET', subtitle: 'CV21 • Towards Market Place', x: 46, y: 21, w: 12, h: 16, music: 'overworld' },
        { name: 'BANK STREET', subtitle: 'Independent Quarter', x: 58, y: 21, w: 17, h: 7, music: 'overworld' },
        { name: 'HENRY STREET', subtitle: 'Rugby Theatre Quarter', x: 75, y: 21, w: 15, h: 8, music: 'overworld' },
        { name: 'REGENT STREET', subtitle: 'Independent Quarter', x: 53, y: 28, w: 38, h: 9, music: 'overworld' },
        { name: 'MARKET PLACE', subtitle: '1887 Jubilee Clock Tower', x: 38, y: 37, w: 25, h: 11, music: 'overworld' },
        { name: 'CHAPEL STREET', subtitle: 'West Town Centre', x: 7, y: 38, w: 31, h: 6, music: 'overworld' },
        { name: 'CHURCH STREET', subtitle: "St Andrew's Parish Church", x: 63, y: 38, w: 28, h: 11, music: 'overworld' },
        { name: "ST ANDREW'S CHURCHYARD", subtitle: 'Church Street', x: 66, y: 49, w: 22, h: 17, music: 'park' },
        { name: 'LITTLE CHURCH STREET', subtitle: 'The Merchants Inn', x: 55, y: 49, w: 11, h: 17, music: 'overworld' },
        { name: 'HIGH STREET', subtitle: 'Historic Shopping Spine', x: 39, y: 48, w: 16, h: 18, music: 'overworld' },
        { name: 'SHEEP STREET', subtitle: 'Historic Independent Quarter', x: 23, y: 44, w: 16, h: 22, music: 'overworld' },
        { name: 'LITTLE ELBOROW ST', subtitle: 'Art Gallery, Museum & Library', x: 7, y: 44, w: 16, h: 13, music: 'overworld' },
        { name: "ST MATTHEW'S STREET", subtitle: 'Webb Ellis Rugby Museum', x: 7, y: 57, w: 16, h: 9, music: 'overworld' },
        { name: 'LAWRENCE SHERIFF ST', subtitle: 'Rugby School & Statue Plaza', x: 7, y: 66, w: 66, h: 5, music: 'overworld' },
        { name: 'RUGBY SCHOOL & THE CLOSE', subtitle: 'Birthplace of Rugby (1823)', x: 20, y: 71, w: 70, h: 12, music: 'park' }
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
        zones
    };
}
