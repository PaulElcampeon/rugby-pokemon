function createRoom(id, name, subtitle, w, h, floor, wall, music, exitTo, stampId) {
    const ground = Array.from({ length: h }, () => Array.from({ length: w }, () => floor));
    const overlay = Array.from({ length: h }, () => Array.from({ length: w }, () => null));
    const solid = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
    for (let x = 0; x < w; x++) {
        ground[0][x] = wall;
        ground[1][x] = wall;
        solid[0][x] = true;
        solid[1][x] = true;
        ground[h - 1][x] = 'void';
        solid[h - 1][x] = true;
    }
    for (let y = 0; y < h; y++) {
        ground[y][0] = wall;
        ground[y][w - 1] = wall;
        solid[y][0] = true;
        solid[y][w - 1] = true;
    }
    const exitX = Math.floor(w / 2);
    const exitY = h - 2;
    ground[exitY][exitX] = 'mat_exit';
    solid[exitY][exitX] = false;
    return {
        id,
        name,
        subtitle,
        width: w,
        height: h,
        music,
        isOutdoor: false,
        ground,
        overlay,
        solid,
        warps: [
            { x: exitX, y: exitY, targetMap: 'overworld', targetX: exitTo.overworldX, targetY: exitTo.overworldY + 1, targetDir: 'down', label: 'Exit to Rugby Town' }
        ],
        npcs: [],
        inspectables: [],
        signs: [],
        heroProps: [],
        stampId
    };
}
function putProp(map, x, y, tile, isSolid = true) {
    if (y < 0 || y >= map.height || x < 0 || x >= map.width)
        return;
    map.overlay[y][x] = tile;
    if (isSolid)
        map.solid[y][x] = true;
}
function fillGround(map, x0, y0, x1, y1, tile) {
    for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
            if (y >= 0 && y < map.height && x >= 0 && x < map.width) {
                map.ground[y][x] = tile;
            }
        }
    }
}
function rowProps(map, x0, x1, y, tile, isSolid = true) {
    for (let x = x0; x <= x1; x++)
        putProp(map, x, y, tile, isSolid);
}
function addInspect(map, x, y, title, lines, plaqueId) {
    map.inspectables.push({ x, y, title, lines, plaqueId });
}
function addNpc(map, npc) {
    map.npcs.push(npc);
}
function addHero(map, prop) {
    map.heroProps.push(prop);
}
export function buildAllInteriors(exits) {
    const maps = {};
    // 1. HUNT'S BOOKSHOP (9 High Street)
    {
        const m = createRoom('hunts_bookshop', "HUNT'S BOOKSHOP", '9 High Street • Est. 1993', 14, 12, 'floor_wood', 'wall_int_wood', 'shop', exits.hunts_bookshop, 'hunts_bookshop');
        fillGround(m, 5, 5, 8, 8, 'rug_red');
        rowProps(m, 2, 5, 2, 'shelf_books');
        rowProps(m, 8, 11, 2, 'shelf_books');
        rowProps(m, 2, 4, 5, 'shelf_books');
        rowProps(m, 2, 4, 7, 'shelf_books');
        rowProps(m, 9, 11, 7, 'shelf_books');
        rowProps(m, 8, 11, 4, 'counter_wood');
        putProp(m, 6, 6, 'table_wood');
        addInspect(m, 3, 2, 'Warwickshire Local History Shelf', [
            'Rows of maps of Rugby, Ordnance Survey guides, and books on the 1887 Clock Tower.',
            'A handwritten note reads: "Ask downstairs for sheet music & rare editions!"'
        ]);
        addInspect(m, 6, 6, 'Map & Sheet Music Table', [
            'An antique street map of CV21 shows Market Place, High Street, Sheep Street, and The Close.'
        ]);
        addNpc(m, {
            id: 'hunts_owner',
            name: 'MR. HUNT',
            role: 'Bookseller',
            sprite: 'bookseller',
            x: 10,
            y: 3,
            dir: 'down',
            dialogue: [
                "Welcome to Hunt's Bookshop at 9 High Street! We've been family-run since 1993.",
                'Whether you need a Warwickshire history guide or a fresh sketchbook, have a browse!'
            ],
            shopId: 'hunts',
            shopName: "HUNT'S BOOKSHOP",
            shopItems: [
                { itemId: 'hunts_guidebook', price: 14 },
                { itemId: 'poetry_book', price: 10 },
                { itemId: 'works_sketchbook', price: 7 }
            ]
        });
        addNpc(m, {
            id: 'hunts_reader',
            name: 'CLARA',
            sprite: 'student',
            x: 5,
            y: 8,
            dir: 'left',
            dialogue: [
                "Hunt's is my favourite shop on High Street! You can always find rare local books here.",
                'Have you seen the William Webb Ellis statue down at the end of High Street yet?'
            ]
        });
        maps[m.id] = m;
    }
    // 2. CAFÉ VIN CINQ (High Street)
    {
        const m = createRoom('cafe_vin_cinq', 'CAFÉ VIN CINQ', 'High Street Bistro', 14, 12, 'floor_cafe', 'wall_int_cream', 'shop', exits.cafe_vin_cinq, 'cafe_vin_cinq');
        rowProps(m, 2, 6, 4, 'counter_cafe');
        rowProps(m, 2, 5, 2, 'shelf_bottles');
        putProp(m, 9, 3, 'table_cafe');
        putProp(m, 11, 3, 'table_cafe');
        putProp(m, 9, 6, 'table_cafe');
        putProp(m, 11, 6, 'table_cafe');
        putProp(m, 3, 7, 'table_cafe');
        putProp(m, 2, 8, 'shelf_plants');
        putProp(m, 12, 2, 'painting_wall');
        addInspect(m, 3, 2, 'Bistro Chalkboard Menu', [
            'CAFÉ VIN CINQ — Fresh Espresso, Croissants & Warwickshire Fine Dining.',
            'Warm light spills onto High Street through the historic sash windows.'
        ]);
        addNpc(m, {
            id: 'vincinq_barista',
            name: 'SOPHIE',
            role: 'Barista',
            sprite: 'barista',
            x: 4,
            y: 3,
            dir: 'down',
            dialogue: [
                'Bonjour! Welcome to Café Vin Cinq on High Street.',
                'Nothing revives a tired Rugby explorer like a fresh double espresso!'
            ],
            shopId: 'vincinq',
            shopName: 'CAFÉ VIN CINQ',
            shopItems: [
                { itemId: 'espresso', price: 4 },
                { itemId: 'revel_sourdough', price: 4 },
                { itemId: 'hideout_cake', price: 5 }
            ]
        });
        addNpc(m, {
            id: 'vincinq_guest',
            name: 'OLIVER',
            sprite: 'townsperson_b',
            x: 10,
            y: 7,
            dir: 'up',
            dialogue: ['The pastries here are top-notch. Perfect stop before walking over to Rugby School!']
        });
        maps[m.id] = m;
    }
    // 3. RARE FINDS GIFT SHOP (High Street)
    {
        const m = createRoom('rare_finds', 'RARE FINDS GIFTS', 'High Street Independent', 12, 11, 'floor_wood', 'wall_int_blue', 'shop', exits.rare_finds, 'rare_finds');
        rowProps(m, 2, 4, 2, 'shelf_goods');
        rowProps(m, 7, 9, 2, 'shelf_goods');
        rowProps(m, 2, 4, 6, 'counter_glass');
        rowProps(m, 7, 9, 4, 'counter_wood');
        putProp(m, 2, 4, 'shelf_plants');
        addInspect(m, 3, 6, 'Curio Display Cabinet', [
            'Gleaming enamel pins of the 1887 Clock Tower, vintage postcards, and quirky local gifts!'
        ]);
        addNpc(m, {
            id: 'rare_finds_clerk',
            name: 'HANNAH',
            role: 'Shopkeeper',
            sprite: 'shopkeeper',
            x: 8,
            y: 3,
            dir: 'down',
            dialogue: [
                'Hello! Welcome to Rare Finds Gift Shop!',
                'We stock quirky Rugby keepsakes, enamel pins, and thoughtful cards you will not find anywhere else.'
            ],
            shopId: 'rare_finds',
            shopName: 'RARE FINDS',
            shopItems: [
                { itemId: 'rare_pin', price: 8 },
                { itemId: 'sass_candle', price: 12 },
                { itemId: 'rugby_ball', price: 15 }
            ]
        });
        maps[m.id] = m;
    }
    // 4. THE BULL RUGBY (28 Sheep Street)
    {
        const m = createRoom('the_bull', 'THE BULL RUGBY', '28 Sheep Street • Traditional Pub', 15, 12, 'floor_carpet_red', 'wall_int_wood', 'pub', exits.the_bull, 'the_bull');
        rowProps(m, 3, 10, 4, 'counter_bar');
        rowProps(m, 3, 10, 2, 'shelf_bottles');
        putProp(m, 2, 7, 'table_wood');
        putProp(m, 4, 7, 'table_wood');
        putProp(m, 10, 7, 'table_wood');
        putProp(m, 12, 7, 'table_wood');
        putProp(m, 12, 3, 'painting_wall');
        addInspect(m, 12, 3, 'Pub Dartboard & Rugby Pennants', [
            'Framed Rugby Lions and Warwickshire RFC scarves hang proudly beside a well-used brass dartboard.'
        ]);
        addNpc(m, {
            id: 'bull_landlord',
            name: 'GAZ',
            role: 'Landlord',
            sprite: 'landlord',
            x: 7,
            y: 3,
            dir: 'down',
            dialogue: [
                "Evening! Welcome to The Bull at 28 Sheep Street — heart of Rugby's match-day crowd!",
                'Fancy a warm steak pie or a craft ginger brew for the road?'
            ],
            shopId: 'the_bull',
            shopName: 'THE BULL BAR',
            shopItems: [
                { itemId: 'pub_pie', price: 10 },
                { itemId: 'ginger_beer', price: 5 }
            ]
        });
        addNpc(m, {
            id: 'bull_regular',
            name: 'DAVE',
            sprite: 'walker',
            x: 3,
            y: 8,
            dir: 'up',
            dialogue: [
                'Nothing beats match day in Rugby town centre!',
                'Tip from a local: visit Sheep Street Cobblers across the road if you want faster shoes!'
            ]
        });
        maps[m.id] = m;
    }
    // 5. SHEEP STREET COBBLERS (Sheep Street) — GIVES TURBO BROGUES (Running Shoes)!
    {
        const m = createRoom('sheep_cobblers', 'SHEEP ST COBBLERS', 'Shoe Repair & Key Cutting', 12, 11, 'floor_wood', 'wall_int_brick', 'shop', exits.sheep_cobblers, 'sheep_cobblers');
        rowProps(m, 3, 8, 4, 'counter_wood');
        rowProps(m, 2, 4, 2, 'shelf_goods');
        rowProps(m, 7, 9, 2, 'shelf_goods');
        putProp(m, 2, 7, 'table_wood');
        putProp(m, 9, 7, 'table_wood');
        addInspect(m, 3, 2, 'Key-Cutting & Leather Bench', [
            'Rows of brass keys, polished brogues, and hand-stitched Warwickshire leather soles.'
        ]);
        addNpc(m, {
            id: 'cobbler_master',
            name: 'ARTHUR',
            role: 'Master Cobbler',
            sprite: 'cobbler',
            x: 6,
            y: 3,
            dir: 'down',
            givesTurboShoes: true,
            dialogue: [
                'Welcome to Sheep Street Cobblers! Keeping Rugby walking smoothly for generations.',
                'Tell you what — I just finished a pair of custom COBBLER TURBO BROGUES. Hold SHIFT to sprint around town!'
            ]
        });
        maps[m.id] = m;
    }
    // 6. THE HIDEOUT CAFÉ (Sheep Street)
    {
        const m = createRoom('the_hideout', 'THE HIDEOUT CAFÉ', 'Sheep Street Independent', 12, 11, 'floor_wood', 'wall_int_green', 'shop', exits.the_hideout, 'the_hideout');
        rowProps(m, 2, 6, 4, 'counter_cafe');
        putProp(m, 2, 2, 'shelf_plants');
        putProp(m, 3, 2, 'shelf_plants');
        putProp(m, 9, 2, 'shelf_plants');
        putProp(m, 8, 6, 'table_cafe');
        putProp(m, 9, 6, 'table_cafe');
        putProp(m, 3, 7, 'table_cafe');
        addNpc(m, {
            id: 'hideout_barista',
            name: 'MAYA',
            role: 'Barista',
            sprite: 'barista',
            x: 4,
            y: 3,
            dir: 'down',
            dialogue: [
                'Welcome to The Hideout on Sheep Street! Cozy corner, fresh cakes, and leafy plants.',
                'Would you like a slice of our famous Victoria Sponge?'
            ],
            shopId: 'hideout',
            shopName: 'THE HIDEOUT',
            shopItems: [
                { itemId: 'hideout_cake', price: 5 },
                { itemId: 'molino_latte', price: 4 },
                { itemId: 'market_berries', price: 4 }
            ]
        });
        maps[m.id] = m;
    }
    // 7. THE CROWN PUB (Market Place)
    {
        const m = createRoom('the_crown', 'THE CROWN PUB', 'Market Place • Facing Clock Tower', 14, 12, 'floor_carpet_red', 'wall_int_wood', 'pub', exits.the_crown, 'the_crown');
        rowProps(m, 2, 8, 4, 'counter_bar');
        rowProps(m, 2, 8, 2, 'shelf_bottles');
        putProp(m, 10, 4, 'table_wood');
        putProp(m, 11, 7, 'table_wood');
        putProp(m, 3, 7, 'table_wood');
        addNpc(m, {
            id: 'crown_landlord',
            name: 'BRENDA',
            role: 'Landlady',
            sprite: 'landlord',
            x: 5,
            y: 3,
            dir: 'down',
            dialogue: [
                'Welcome to The Crown right on Market Place! Best view of the 1887 Clock Tower in town.',
                'Market traders always pop in here after packing up their stalls!'
            ],
            shopId: 'the_crown',
            shopName: 'THE CROWN',
            shopItems: [
                { itemId: 'ginger_beer', price: 5 },
                { itemId: 'pub_pie', price: 10 }
            ]
        });
        addNpc(m, {
            id: 'crown_trader',
            name: 'PETE',
            sprite: 'trader',
            x: 4,
            y: 8,
            dir: 'up',
            dialogue: ['Friday and Saturday markets around the Clock Tower are the heartbeat of Rugby!']
        });
        maps[m.id] = m;
    }
    // 8. MOLINO COFFEE (Market Place)
    {
        const m = createRoom('molino_coffee', 'MOLINO COFFEE', 'Market Place Espresso Bar', 12, 11, 'floor_cafe', 'wall_int_brick', 'shop', exits.molino_coffee, 'molino_coffee');
        rowProps(m, 5, 9, 4, 'counter_cafe');
        rowProps(m, 6, 9, 2, 'shelf_goods');
        putProp(m, 2, 4, 'table_cafe');
        putProp(m, 2, 7, 'table_cafe');
        putProp(m, 3, 2, 'shelf_plants');
        addNpc(m, {
            id: 'molino_barista',
            name: 'LUCA',
            role: 'Barista',
            sprite: 'barista',
            x: 7,
            y: 3,
            dir: 'down',
            dialogue: [
                'Ciao! Welcome to Molino Coffee on Market Place!',
                'Grab a flat white and watch the world go by around the Clock Tower!'
            ],
            shopId: 'molino',
            shopName: 'MOLINO COFFEE',
            shopItems: [
                { itemId: 'molino_latte', price: 4 },
                { itemId: 'espresso', price: 4 },
                { itemId: 'revel_sourdough', price: 4 }
            ]
        });
        maps[m.id] = m;
    }
    // 9. RUGBY CENTRAL SHOPPING CENTRE (HUGE WALKABLE INDOOR MALL!)
    {
        const m = createRoom('rugby_central', 'RUGBY CENTRAL MALL', 'Indoor Shopping Centre (formerly Clock Towers)', 32, 22, 'floor_mall', 'wall_int_cream', 'mall', exits.rugby_central, 'rugby_central');
        // Skylight glass centrepiece & mall fountain
        addHero(m, { id: 'mall_sky', kind: 'mall_skylight', x: 12, y: 8, w: 8, h: 6 });
        putProp(m, 15, 11, 'fountain');
        putProp(m, 16, 11, 'fountain');
        putProp(m, 11, 10, 'bench');
        putProp(m, 20, 10, 'bench');
        putProp(m, 11, 13, 'planter');
        putProp(m, 20, 13, 'planter');
        // Mall Bay Dividers (North Row: CeX, Superdrug, The Works)
        for (let y = 2; y <= 6; y++) {
            putProp(m, 10, y, 'wall_int_blue');
            putProp(m, 21, y, 'wall_int_blue');
        }
        // South-West Bay: Grape Tree; South-East Bay: Cafe Coco
        for (let y = 14; y <= 19; y++) {
            putProp(m, 10, y, 'wall_int_green');
            putProp(m, 21, y, 'wall_int_brick');
        }
        // --- BAY 1 (NW): CeX (Retro Games & Tech!) ---
        fillGround(m, 2, 2, 9, 6, 'floor_carpet_blue');
        rowProps(m, 2, 9, 2, 'shelf_games');
        rowProps(m, 3, 7, 5, 'counter_glass');
        m.signs.push({ x: 3, y: 1, w: 5, text: 'CeX GAMES', bg: '#dc2626', fg: '#ffffff' });
        addInspect(m, 3, 2, 'CeX Retro Game Wall', [
            'Shelves stacked with Game Boy Advance cartridges, DS classics, and PlayStation hits!',
            'A gleaming copy of "Pokémon Rugby Edition" sits behind the glass!'
        ]);
        addNpc(m, {
            id: 'cex_clerk',
            name: 'KAI',
            role: 'CeX Tech Specialist',
            sprite: 'shopkeeper',
            x: 5,
            y: 4,
            dir: 'down',
            dialogue: [
                'Welcome to CeX inside Rugby Central! Buy, sell, or trade retro games & tech.',
                'We just got a rare mint GBA Rugby cartridge traded in today!'
            ],
            shopId: 'cex',
            shopName: 'CeX RUGBY CENTRAL',
            shopItems: [
                { itemId: 'cex_cartridge', price: 28 },
                { itemId: 'rugby_ball', price: 15 }
            ]
        });
        // --- BAY 2 (North Centre): SUPERDRUG (The Town's Poké-Mart!) ---
        fillGround(m, 11, 2, 20, 6, 'floor_tile');
        rowProps(m, 12, 19, 2, 'shelf_goods');
        rowProps(m, 13, 18, 5, 'counter_glass');
        m.signs.push({ x: 13, y: 1, w: 6, text: 'SUPERDRUG', bg: '#db2777', fg: '#ffffff' });
        addNpc(m, {
            id: 'superdrug_clerk',
            name: 'PRIYA',
            role: 'Superdrug Pharmacist',
            sprite: 'shopkeeper',
            x: 15,
            y: 4,
            dir: 'down',
            dialogue: [
                'Welcome to Superdrug in Rugby Central! Everything for health, tonics, and park expeditions!',
                'Stock up on Tonics and Critter Balls before exploring Caldecott Park!'
            ],
            shopId: 'superdrug',
            shopName: 'SUPERDRUG MART',
            shopItems: [
                { itemId: 'potion', price: 12 },
                { itemId: 'super_potion', price: 25 },
                { itemId: 'rugby_ball', price: 15 }
            ]
        });
        // --- BAY 3 (NE): THE WORKS (Books, Arts & Crafts!) ---
        fillGround(m, 22, 2, 30, 6, 'floor_wood');
        rowProps(m, 23, 29, 2, 'shelf_books');
        rowProps(m, 24, 28, 5, 'counter_wood');
        m.signs.push({ x: 23, y: 1, w: 6, text: 'THE WORKS', bg: '#2563eb', fg: '#fef08a' });
        addNpc(m, {
            id: 'works_clerk',
            name: 'EMMA',
            role: 'The Works Clerk',
            sprite: 'bookseller',
            x: 26,
            y: 4,
            dir: 'down',
            dialogue: [
                'Welcome to The Works! Art supplies, sketchbooks, stationery, and great reads at bargain prices!'
            ],
            shopId: 'the_works',
            shopName: 'THE WORKS',
            shopItems: [
                { itemId: 'works_sketchbook', price: 7 },
                { itemId: 'hunts_guidebook', price: 14 }
            ]
        });
        // --- BAY 4 (SW): GRAPE TREE (Health Foods & Berries!) ---
        fillGround(m, 2, 14, 9, 19, 'floor_wood');
        rowProps(m, 2, 8, 19, 'shelf_goods');
        rowProps(m, 3, 7, 16, 'counter_wood');
        m.signs.push({ x: 2, y: 14, w: 6, text: 'GRAPE TREE', bg: '#15803d', fg: '#fef9c3' });
        addNpc(m, {
            id: 'grapetree_clerk',
            name: 'SAM',
            role: 'Health Food Clerk',
            sprite: 'trader',
            x: 5,
            y: 17,
            dir: 'up',
            dialogue: ['Welcome to Grape Tree! Natural nuts, dried fruit, and energy berry mixes!'],
            shopId: 'grape_tree',
            shopName: 'GRAPE TREE',
            shopItems: [
                { itemId: 'grape_trailmix', price: 6 },
                { itemId: 'wild_honey', price: 9 }
            ]
        });
        // --- BAY 5 (SE): CAFE COCO (Mall Coffee & Treats!) ---
        fillGround(m, 22, 14, 30, 19, 'floor_cafe');
        rowProps(m, 24, 28, 16, 'counter_cafe');
        putProp(m, 23, 18, 'table_cafe');
        putProp(m, 28, 18, 'table_cafe');
        m.signs.push({ x: 23, y: 14, w: 6, text: 'CAFE COCO', bg: '#78350f', fg: '#fef3c7' });
        addNpc(m, {
            id: 'coco_barista',
            name: 'ZARA',
            role: 'Barista',
            sprite: 'barista',
            x: 26,
            y: 17,
            dir: 'up',
            dialogue: ['Welcome to Cafe Coco! Take a break from shopping in Rugby Central with an iced mocha!'],
            shopId: 'cafe_coco',
            shopName: 'CAFE COCO',
            shopItems: [
                { itemId: 'coco_boba', price: 5 },
                { itemId: 'revel_sourdough', price: 4 }
            ]
        });
        // Wandering mall shopper
        addNpc(m, {
            id: 'mall_shopper',
            name: 'TOM',
            sprite: 'townsperson_a',
            x: 13,
            y: 13,
            dir: 'right',
            wanderRadius: 2,
            dialogue: [
                'Locals still call this place the Clock Towers Shopping Centre sometimes — now it is Rugby Central!',
                'You can shop at CeX, Superdrug, The Works, Grape Tree, and Cafe Coco all under one roof!'
            ]
        });
        maps[m.id] = m;
    }
    // 10. BACCO LOUNGE (16-18 Regent Street)
    {
        const m = createRoom('bacco_lounge', 'BACCO LOUNGE', '16-18 Regent Street • Café-Bar', 15, 12, 'floor_wood', 'wall_int_velvet', 'pub', exits.bacco_lounge, 'bacco_lounge');
        rowProps(m, 2, 7, 4, 'counter_bar');
        rowProps(m, 2, 6, 2, 'shelf_bottles');
        putProp(m, 9, 2, 'painting_wall');
        putProp(m, 11, 2, 'painting_wall');
        putProp(m, 13, 2, 'painting_wall');
        putProp(m, 10, 5, 'table_cafe');
        putProp(m, 12, 5, 'table_cafe');
        putProp(m, 10, 8, 'table_cafe');
        putProp(m, 3, 7, 'table_cafe');
        putProp(m, 2, 8, 'shelf_plants');
        addInspect(m, 11, 2, 'Eclectic Portrait Wall', [
            'Dozens of gilded Victorian frames, quirky lampshades, and warm Regent Street energy!'
        ]);
        addNpc(m, {
            id: 'bacco_host',
            name: 'MARCO',
            role: 'Lounge Host',
            sprite: 'barista',
            x: 5,
            y: 3,
            dir: 'down',
            dialogue: [
                'Welcome to Bacco Lounge at 16–18 Regent Street!',
                'Settle into a velvet booth for tapas, brunch, or coffee right in the Independent Quarter!'
            ],
            shopId: 'bacco',
            shopName: 'BACCO LOUNGE',
            shopItems: [
                { itemId: 'bacco_tapas', price: 11 },
                { itemId: 'espresso', price: 4 },
                { itemId: 'ginger_beer', price: 5 }
            ]
        });
        maps[m.id] = m;
    }
    // 11. THE RUPERT BROOKE (Regent Street)
    {
        const m = createRoom('rupert_brooke', 'THE RUPERT BROOKE', 'Regent Street • Poet’s Pub', 14, 12, 'floor_carpet_blue', 'wall_int_wood', 'pub', exits.rupert_brooke, 'rupert_brooke');
        rowProps(m, 3, 9, 4, 'counter_bar');
        rowProps(m, 3, 6, 2, 'shelf_bottles');
        rowProps(m, 7, 10, 2, 'shelf_books');
        putProp(m, 2, 7, 'table_wood');
        putProp(m, 10, 7, 'table_wood');
        putProp(m, 11, 5, 'table_wood');
        addInspect(m, 8, 2, 'Rupert Brooke Poetry Alcove', [
            'Named after Rugby-born poet Rupert Brooke (1887–1915), who grew up at Rugby School.',
            '"If I should think of England, think of this corner of Regent Street!"'
        ], 'rupert_brooke');
        addNpc(m, {
            id: 'brooke_landlord',
            name: 'EDWARD',
            role: 'Publican',
            sprite: 'landlord',
            x: 6,
            y: 3,
            dir: 'down',
            dialogue: [
                'Welcome to The Rupert Brooke on Regent Street!',
                'Inspect our poetry bookshelf to collect the Rupert Brooke Heritage Plaque!'
            ],
            shopId: 'rupert_brooke',
            shopName: 'THE RUPERT BROOKE',
            shopItems: [
                { itemId: 'poetry_book', price: 10 },
                { itemId: 'pub_pie', price: 10 },
                { itemId: 'ginger_beer', price: 5 }
            ]
        });
        maps[m.id] = m;
    }
    // 12. SASS LIFESTYLE BOUTIQUE (Regent Street)
    {
        const m = createRoom('sass_boutique', 'SASS LIFESTYLE', 'Regent Street • Independent Quarter', 12, 11, 'floor_tile', 'wall_int_cream', 'shop', exits.sass_boutique, 'sass_boutique');
        rowProps(m, 2, 4, 2, 'shelf_goods');
        rowProps(m, 7, 9, 2, 'shelf_plants');
        rowProps(m, 6, 9, 5, 'counter_glass');
        putProp(m, 2, 6, 'table_cafe');
        putProp(m, 3, 6, 'shelf_goods');
        addNpc(m, {
            id: 'sass_owner',
            name: 'CHLOE',
            role: 'Boutique Owner',
            sprite: 'artist',
            x: 8,
            y: 4,
            dir: 'down',
            dialogue: [
                'Welcome to Sass on Regent Street — proud heart of Rugby’s Independent Quarter!',
                'Everything here is hand-picked: scented candles, ceramics, and local gifts.'
            ],
            shopId: 'sass',
            shopName: 'SASS BOUTIQUE',
            shopItems: [
                { itemId: 'sass_candle', price: 12 },
                { itemId: 'rare_pin', price: 8 }
            ]
        });
        maps[m.id] = m;
    }
    // 13. WILD & FREE ORGANIC (6 Bank Street)
    {
        const m = createRoom('wild_and_free', 'WILD & FREE', '6 Bank Street • Organic & Zero-Waste', 12, 11, 'floor_wood', 'wall_int_green', 'shop', exits.wild_and_free, 'wild_and_free');
        rowProps(m, 2, 5, 2, 'shelf_plants');
        rowProps(m, 6, 9, 2, 'shelf_goods');
        rowProps(m, 2, 4, 6, 'shelf_goods');
        rowProps(m, 7, 9, 5, 'counter_wood');
        addInspect(m, 3, 6, 'Zero-Waste Gravity Dispensers', [
            'Glass jars filled with organic oats, Warwickshire wildflower honey, herbs, and spices!'
        ]);
        addNpc(m, {
            id: 'wildfree_owner',
            name: 'FREYA',
            role: 'Wholefoods Grocer',
            sprite: 'shopkeeper',
            x: 8,
            y: 4,
            dir: 'down',
            dialogue: [
                'Welcome to Wild & Free at 6 Bank Street!',
                'Our organic Herbal Elixirs and Avon Valley Honey will keep your critters fighting fit!'
            ],
            shopId: 'wild_and_free',
            shopName: 'WILD & FREE',
            shopItems: [
                { itemId: 'wild_honey', price: 9 },
                { itemId: 'super_potion', price: 25 },
                { itemId: 'grape_trailmix', price: 6 }
            ]
        });
        maps[m.id] = m;
    }
    // 14. RUGBY THEATRE (Henry Street)
    {
        const m = createRoom('rugby_theatre', 'RUGBY THEATRE', 'Henry Street • Community Playhouse', 16, 14, 'floor_theatre', 'wall_int_velvet', 'museum', exits.rugby_theatre, 'rugby_theatre');
        // Raised stage at top
        fillGround(m, 2, 2, 13, 4, 'stage_wood');
        addHero(m, { id: 'stage_curtain', kind: 'theatre_curtain', x: 2, y: 2, w: 12, h: 3 });
        // Plush auditorium rows
        for (const rowY of [6, 8]) {
            for (let x = 3; x <= 6; x++)
                putProp(m, x, rowY, 'chair_red');
            for (let x = 9; x <= 12; x++)
                putProp(m, x, rowY, 'chair_red');
        }
        // Box Office in bottom-left foyer
        rowProps(m, 2, 5, 10, 'counter_wood');
        addNpc(m, {
            id: 'theatre_boxoffice',
            name: 'ELEANOR',
            role: 'Box Office',
            sprite: 'artist',
            x: 3,
            y: 11,
            dir: 'right',
            dialogue: [
                'Welcome to Rugby Theatre on Henry Street! One of the finest community theatres in Warwickshire!',
                'Tonight’s production is a musical comedy about the invention of Rugby! Fancy a programme?'
            ],
            shopId: 'theatre',
            shopName: 'BOX OFFICE',
            shopItems: [
                { itemId: 'theatre_programme', price: 12 }
            ]
        });
        addNpc(m, {
            id: 'theatre_actor',
            name: 'SEBASTIAN',
            sprite: 'townsperson_b',
            x: 8,
            y: 4,
            dir: 'down',
            dialogue: [
                '"To scrum, or not to scrum — that is the question!"',
                'Just rehearsing on the Rugby Theatre stage! Break a leg!'
            ]
        });
        maps[m.id] = m;
    }
    // 15. ST ANDREW'S PARISH CHURCH (Church Street)
    {
        const m = createRoom('st_andrews', "ST ANDREW'S CHURCH", 'Church Street • Historic Parish Church', 16, 15, 'floor_stone', 'wall_int_stone', 'museum', exits.st_andrews, 'st_andrews');
        fillGround(m, 7, 3, 8, 12, 'rug_red');
        putProp(m, 3, 1, 'stained_glass');
        putProp(m, 6, 1, 'stained_glass');
        putProp(m, 9, 1, 'stained_glass');
        putProp(m, 12, 1, 'stained_glass');
        addHero(m, { id: 'church_organ', kind: 'church_organ', x: 6, y: 2, w: 4, h: 2 });
        for (const y of [6, 8, 10]) {
            rowProps(m, 2, 5, y, 'pew_wood');
            rowProps(m, 10, 13, y, 'pew_wood');
        }
        addInspect(m, 6, 1, 'Butterfield Stained Glass', [
            'Sunlight streams through Victorian stained glass designed during William Butterfield’s grand restoration.',
            'St Andrew’s spire has watched over Rugby town centre for centuries.'
        ], 'st_andrews');
        addNpc(m, {
            id: 'st_andrews_vicar',
            name: 'REV. ALISTAIR',
            role: 'Parish Vicar',
            sprite: 'vicar',
            x: 8,
            y: 5,
            dir: 'down',
            healer: true,
            dialogue: [
                'Peace be with you, traveller! Welcome to St Andrew’s Parish Church on Church Street.',
                'Rest a moment in the quiet nave — let me restore your team’s spirit and health!'
            ]
        });
        maps[m.id] = m;
    }
    // 16. THE MERCHANTS INN (Little Church Street)
    {
        const m = createRoom('merchants_inn', 'THE MERCHANTS INN', 'Little Church St • CAMRA Real Ale Pub', 14, 12, 'floor_wood', 'wall_int_brick', 'pub', exits.merchants_inn, 'merchants_inn');
        rowProps(m, 2, 7, 4, 'counter_bar');
        rowProps(m, 2, 7, 2, 'shelf_bottles');
        putProp(m, 10, 3, 'table_wood');
        putProp(m, 11, 6, 'table_wood');
        putProp(m, 3, 7, 'table_wood');
        putProp(m, 10, 8, 'table_wood');
        addNpc(m, {
            id: 'merchants_keeper',
            name: 'CRAIG',
            role: 'Cellar Master',
            sprite: 'landlord',
            x: 5,
            y: 3,
            dir: 'down',
            dialogue: [
                'Welcome to The Merchants Inn on Little Church Street! Multi-award winning CAMRA real ale pub!',
                'Try our fiery Merchants Ginger Brew — popular with visitors walking over from St Andrew’s Church!'
            ],
            shopId: 'merchants',
            shopName: 'MERCHANTS INN',
            shopItems: [
                { itemId: 'ginger_beer', price: 5 },
                { itemId: 'pub_pie', price: 10 },
                { itemId: 'revel_sourdough', price: 4 }
            ]
        });
        maps[m.id] = m;
    }
    // 17. RUGBY ART GALLERY, MUSEUM & VISITOR CENTRE (Little Elborow Street) — POKÉMON CENTRE HEALER!
    {
        const m = createRoom('art_gallery', 'RUGBY ART GALLERY & MUSEUM', 'Little Elborow St • Library & Visitor Centre', 18, 14, 'floor_gallery', 'wall_int_cream', 'museum', exits.art_gallery, 'art_gallery');
        // Art Gallery wall paintings (The Rugby Collection!)
        putProp(m, 3, 1, 'painting_wall');
        putProp(m, 6, 1, 'painting_wall');
        putProp(m, 11, 1, 'painting_wall');
        putProp(m, 14, 1, 'painting_wall');
        // Roman Tripontium artifact display plinths
        putProp(m, 4, 5, 'plinth_case');
        putProp(m, 6, 5, 'plinth_case');
        putProp(m, 4, 8, 'plinth_case');
        // Library bookshelves on east wing
        rowProps(m, 13, 16, 4, 'shelf_books');
        rowProps(m, 13, 16, 7, 'shelf_books');
        // Visitor Centre Reception / Healing Counter in centre!
        rowProps(m, 7, 11, 5, 'counter_glass');
        fillGround(m, 8, 6, 10, 9, 'rug_gold');
        addInspect(m, 3, 1, 'The Rugby Collection (L.S. Lowry)', [
            'A celebrated modern British art masterpiece from the nationally renowned Rugby Collection!'
        ]);
        addInspect(m, 4, 5, 'Roman Tripontium Excavations', [
            'Pottery, bronze brooches, and coins excavated from the nearby Roman settlement of Tripontium along Watling Street!'
        ], 'tripontium');
        addInspect(m, 14, 4, 'Rugby Town Library', [
            'Free town library shelves packed with Warwickshire archives, novels, and study tables.'
        ]);
        addNpc(m, {
            id: 'visitor_centre_nurse',
            name: 'CLAIRE',
            role: 'Visitor Centre Guide',
            sprite: 'curator',
            x: 9,
            y: 4,
            dir: 'down',
            healer: true,
            dialogue: [
                'Welcome to the Rugby Art Gallery, Museum, Library & Visitor Centre on Little Elborow Street!',
                'Need a breather? I’ll restore your critters to full HP right away, just like a Pokémon Centre!',
                'Be sure to inspect the Roman Tripontium glass case and check out our gallery prints!'
            ],
            shopId: 'gallery_shop',
            shopName: 'MUSEUM SHOP',
            shopItems: [
                { itemId: 'lowry_print', price: 15 },
                { itemId: 'rare_pin', price: 8 },
                { itemId: 'rugby_ball', price: 15 }
            ]
        });
        addNpc(m, {
            id: 'gallery_visitor',
            name: 'PROF. PATEL',
            sprite: 'artist',
            x: 5,
            y: 6,
            dir: 'up',
            dialogue: ['Incredible Roman Tripontium artifacts right here in Rugby! And admission is free!']
        });
        maps[m.id] = m;
    }
    // 18. WEBB ELLIS RUGBY FOOTBALL MUSEUM (5-6 St Matthew's Street)
    {
        const m = createRoom('webb_ellis_museum', 'WEBB ELLIS MUSEUM', "5-6 St Matthew's St • Est. 1842 Gilbert Workshop", 16, 13, 'floor_wood', 'wall_int_wood', 'museum', exits.webb_ellis_museum, 'webb_ellis_museum');
        fillGround(m, 6, 6, 9, 9, 'rug_red');
        addHero(m, { id: 'gilbert_bench', kind: 'gilbert_workbench', x: 3, y: 3, w: 3, h: 2 });
        putProp(m, 10, 3, 'plinth_case');
        putProp(m, 12, 3, 'plinth_case');
        putProp(m, 3, 7, 'plinth_case');
        putProp(m, 12, 7, 'plinth_case');
        rowProps(m, 6, 9, 5, 'counter_wood');
        putProp(m, 7, 1, 'painting_wall');
        putProp(m, 9, 1, 'painting_wall');
        addInspect(m, 10, 3, '1842 Gilbert Leather Rugby Ball', [
            'Hand-stitched right in this very building by William & James Gilbert — shoemakers who invented the iconic leather rugby ball!'
        ]);
        addInspect(m, 12, 3, 'International Test Jerseys', [
            'Historic jerseys from England, All Blacks, Wales, Ireland, Scotland, and Rugby School!’'
        ]);
        addNpc(m, {
            id: 'gilbert_curator',
            name: 'WILLIAM',
            role: 'Master Ballmaker',
            sprite: 'curator',
            x: 7,
            y: 4,
            dir: 'down',
            dialogue: [
                'Welcome to the Webb Ellis Rugby Football Museum on St Matthew’s Street — right opposite Rugby School!',
                'Since 1842, authentic Gilbert rugby balls were crafted inside these very walls.',
                'Looking for Master Leather Critter Balls? You will not find better ones in all of Warwickshire!'
            ],
            shopId: 'webb_ellis',
            shopName: 'GILBERT WORKSHOP',
            shopItems: [
                { itemId: 'rugby_ball', price: 15 },
                { itemId: 'super_rugby_ball', price: 35 },
                { itemId: 'hunts_guidebook', price: 14 }
            ]
        });
        maps[m.id] = m;
    }
    // 19. RUGBY SCHOOL GATEHOUSE HALL (Lawrence Sheriff Street) — GYM LEADER COACH ELLIS!
    {
        const m = createRoom('rugby_school', 'RUGBY SCHOOL HALL', 'Lawrence Sheriff St • Founded 1567', 16, 14, 'floor_wood', 'wall_int_stone', 'museum', exits.rugby_school, 'rugby_school');
        fillGround(m, 6, 3, 9, 11, 'rug_red');
        putProp(m, 3, 1, 'stained_glass');
        putProp(m, 12, 1, 'stained_glass');
        putProp(m, 3, 5, 'plinth_case');
        putProp(m, 12, 5, 'plinth_case');
        putProp(m, 3, 8, 'plinth_case');
        putProp(m, 12, 8, 'plinth_case');
        addInspect(m, 3, 5, '1823 Commemorative Stone Replica', [
            '"THIS STONE COMMEMORATES THE EXPLOIT OF WILLIAM WEBB ELLIS WHO WITH A FINE DISREGARD FOR THE RULES OF FOOTBALL FIRST TOOK THE BALL IN HIS ARMS AND RAN WITH IT — A.D. 1823."'
        ]);
        addNpc(m, {
            id: 'coach_ellis',
            name: 'COACH ELLIS',
            role: 'Rugby Town Gym Captain',
            sprite: 'coach',
            x: 8,
            y: 4,
            dir: 'down',
            startsCoachBattle: true,
            dialogue: [
                'Welcome to Historic Rugby School, founded in 1567 and birthplace of Rugby Football!',
                'Out back lies The Close, where William Webb Ellis made his famous run in 1823.',
                'Care for a friendly Rugby Town Gym Sparring Match against my ace WEBBKIT?'
            ]
        });
        maps[m.id] = m;
    }
    // 20. THE COURTHOUSE PUB (23 North Street)
    {
        const m = createRoom('the_courthouse', 'THE COURTHOUSE', '23 North Street • Historic Inn', 14, 12, 'floor_carpet_red', 'wall_int_wood', 'pub', exits.the_courthouse, 'the_courthouse');
        rowProps(m, 3, 9, 4, 'counter_bar');
        rowProps(m, 3, 9, 2, 'shelf_bottles');
        putProp(m, 2, 7, 'table_wood');
        putProp(m, 11, 7, 'table_wood');
        putProp(m, 11, 4, 'table_wood');
        addNpc(m, {
            id: 'courthouse_host',
            name: 'MARTIN',
            role: 'Landlord',
            sprite: 'landlord',
            x: 6,
            y: 3,
            dir: 'down',
            dialogue: [
                'Welcome to The Courthouse at 23 North Street!',
                'Just across Evreux Way to the north is Caldecott Park — watch out for wild critters in the tall grass!'
            ],
            shopId: 'courthouse',
            shopName: 'THE COURTHOUSE',
            shopItems: [
                { itemId: 'pub_pie', price: 10 },
                { itemId: 'ginger_beer', price: 5 }
            ]
        });
        maps[m.id] = m;
    }
    return maps;
}
