import { SoundEngine } from '../audio/soundEngine.js';
import { CRITTER_SPECIES, WILD_PARK_POOL } from '../data/critters.js';
import { buildAllInteriors } from '../data/interiors.js';
import { ITEMS, TOWN_STAMPS } from '../data/items.js';
import { buildOverworld, OVERWORLD_DOORS } from '../data/overworld.js';
import { PixelArtAtlas, TILE_SIZE } from '../graphics/pixelArt.js';
import { SpriteLibrary } from '../graphics/spriteLibrary.js';
import { drawBelishaBeacon, drawBritishRoundabout, drawCurvedCrosswalks, drawOrnateStreetProp, drawOutdoorGroundTile, drawSmoothVectorRoads, drawTerrainTransitions } from '../graphics/terrainBlender.js';
// Hi-Bit GBA / Nintendo DS HeartGold resolution: 768x512 (24x16 tiles of 32x32px!)
export const VIEW_W = 768;
export const VIEW_H = 512;
const SAVE_KEY = 'pokemon_rugby_town_v5_osm_vectors';
const COUNTER_TILES = new Set([
    'counter_wood',
    'counter_bar',
    'counter_cafe',
    'counter_glass',
    'stall_veg',
    'stall_bakery',
    'stall_craft',
    'stall_food'
]);
const BUILDING_TILES = new Set([
    'brick_red',
    'brick_cream',
    'brick_stone',
    'brick_tudor',
    'mall_glass',
    'roof_slate',
    'roof_terra',
    'roof_blue',
    'roof_green',
    'roof_gold',
    'roof_purple',
    'roof_glass',
    'window_shop',
    'window_pub',
    'window_gothic',
    'window_modern',
    'awning_red',
    'awning_blue',
    'awning_green',
    'awning_gold',
    'awning_purple',
    'awning_teal',
    'door_wood',
    'door_glass',
    'door_arch',
    'door_pub'
]);
const ROOF_TILES = new Set([
    'roof_slate',
    'roof_terra',
    'roof_blue',
    'roof_green',
    'roof_gold',
    'roof_purple',
    'roof_glass'
]);
const WEATHER_ORDER = ['day', 'afternoon', 'dusk', 'drizzle'];
const WEATHER_LABELS = {
    day: 'DAY',
    afternoon: 'GOLDEN',
    dusk: 'DUSK',
    drizzle: 'DRIZZLE'
};
// Chimney smoke anchor coordinates on Rugby pubs & Victorian terraces (OSM-compiled coords)
const PUB_CHIMNEYS = [
    [92, 85], // The Crown
    [79, 124], // The Bull
    [109, 130], // Merchants Inn
    [138, 90], // Rupert Brooke
    [95, 52] // The Courthouse
];
export class RugbyGameEngine {
    canvas;
    ctx;
    atlas = new PixelArtAtlas();
    sprites = new SpriteLibrary();
    sound = new SoundEngine();
    maps = {};
    runtimeNpcs = {};
    currentMapId = 'overworld';
    // Player state (Market Place facing 1887 Jubilee Clock Tower at exact OSM coords!)
    playerX = 97;
    playerY = 101;
    fromX = 97;
    fromY = 101;
    playerPx = 97 * TILE_SIZE;
    playerPy = 101 * TILE_SIZE;
    playerDir = 'up';
    isMoving = false;
    moveProgress = 0;
    stepCount = 0;
    bumpCooldown = 0;
    // RPG Progression
    money = 150;
    inventory = {
        rugby_ball: 5,
        potion: 2,
        espresso: 1
    };
    stamps = new Set();
    plaques = new Set();
    party = [];
    seenSpecies = new Set(['scrumling']);
    caughtSpecies = new Set(['scrumling']);
    hasTurboShoes = false;
    defeatedCoach = false;
    // Atmosphere & UI
    weather = 'day';
    uiMode = 'title';
    titleCursor = 0;
    hasSave = false;
    // Transitions & Banners
    fadeAlpha = 0;
    fadeState = 'none';
    pendingWarp = null;
    bannerTitle = '';
    bannerSub = '';
    bannerTimer = 0;
    currentZoneName = 'MARKET PLACE';
    toastText = '';
    toastTimer = 0;
    // Dialogue
    dialogueSpeaker = '';
    dialoguePages = [];
    dialogueIndex = 0;
    dialogueChar = 0;
    dialogueOnDone = null;
    // Shop
    shopTitle = '';
    shopItems = [];
    shopCursor = 0;
    shopNotice = '';
    shopNoticeTimer = 0;
    // Menus
    menuCursor = 0;
    subCursor = 0;
    // Battle
    battle = null;
    // Ambient Life Particles
    keys = new Set();
    lastTime = 0;
    animClock = 0;
    rainDrops = [];
    birds = [];
    butterflies = [];
    smokePuffs = [];
    smokeTimer = 0;
    onHudUpdate;
    constructor(canvas, onHudUpdate) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;
        this.onHudUpdate = onHudUpdate;
        const overworld = buildOverworld();
        const interiors = buildAllInteriors(OVERWORLD_DOORS);
        this.maps = { overworld, ...interiors };
        for (const [mapId, map] of Object.entries(this.maps)) {
            this.runtimeNpcs[mapId] = map.npcs.map((n) => ({
                ...n,
                homeX: n.x,
                homeY: n.y,
                px: n.x * TILE_SIZE,
                py: n.y * TILE_SIZE,
                moving: false,
                moveProgress: 0,
                fromX: n.x,
                fromY: n.y,
                wanderTimer: 1.5 + Math.random() * 2.5,
                stepFrame: 0
            }));
        }
        this.initDefaultParty();
        this.hasSave = Boolean(localStorage.getItem(SAVE_KEY));
        for (let i = 0; i < 95; i++) {
            this.rainDrops.push({
                x: Math.random() * VIEW_W,
                y: Math.random() * VIEW_H,
                speed: 260 + Math.random() * 140
            });
        }
        // Seed gentle Rugby town pigeons flying over Market Place, ring road & parks
        for (let i = 0; i < 10; i++) {
            this.birds.push({
                x: (32 + Math.random() * 112) * TILE_SIZE,
                y: (14 + Math.random() * 115) * TILE_SIZE,
                vx: (Math.random() < 0.5 ? 1 : -1) * (28 + Math.random() * 20),
                vy: -6 + Math.random() * 12,
                wingPhase: Math.random() * Math.PI * 2
            });
        }
        // Seed fluttering Warwickshire brimstone & common-blue butterflies over parks, churchyard & school lawns!
        const butterflyZones = [
            [88, 18], [98, 22], [108, 16], [92, 32], // Caldecott Park
            [109, 108], [116, 109], [128, 118], [138, 120], // St Andrew's Churchyard & Gardens
            [74, 152], [86, 154], [94, 159], [84, 174], // Webb Ellis Lawn & The Close
            [176, 198], [186, 206] // Caldecott's Piece
        ];
        const bfColors = ['#fde047', '#60a5fa', '#f9a8d4', '#fef08a'];
        butterflyZones.forEach(([tx, ty], idx) => {
            this.butterflies.push({
                homeX: tx * TILE_SIZE,
                homeY: ty * TILE_SIZE,
                phase: idx * 1.37,
                speed: 1.1 + (idx % 3) * 0.25,
                color: bfColors[idx % bfColors.length]
            });
        });
        this.bindInputs();
        this.pushHud();
        this.exposeDebugApi();
    }
    initDefaultParty() {
        const sp = CRITTER_SPECIES.scrumling;
        this.party = [
            {
                speciesId: 'scrumling',
                nickname: sp.name,
                level: 5,
                hp: sp.maxHp,
                maxHp: sp.maxHp,
                xp: 0
            }
        ];
    }
    start() {
        this.lastTime = performance.now();
        const tick = (now) => {
            const dt = Math.min(0.05, (now - this.lastTime) / 1000);
            this.lastTime = now;
            this.update(dt);
            this.render();
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }
    bindInputs() {
        window.addEventListener('keydown', (e) => {
            this.sound.unlock();
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
            const wasDown = this.keys.has(e.code);
            this.keys.add(e.code);
            if (!wasDown) {
                this.handleKeyPress(e.code);
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.code);
        });
        this.canvas.addEventListener('click', () => {
            this.sound.unlock();
            if (this.uiMode === 'title') {
                this.handleKeyPress('Enter');
            }
            else if (this.uiMode === 'dialogue') {
                this.handleKeyPress('KeyZ');
            }
        });
    }
    pressVirtualKey(code, down) {
        this.sound.unlock();
        if (down) {
            const wasDown = this.keys.has(code);
            this.keys.add(code);
            if (!wasDown)
                this.handleKeyPress(code);
        }
        else {
            this.keys.delete(code);
        }
    }
    toggleMap() {
        this.sound.unlock();
        if (this.uiMode === 'title' || this.uiMode === 'battle')
            return;
        if (this.uiMode === 'map') {
            this.uiMode = 'play';
        }
        else {
            this.uiMode = 'map';
            this.subCursor = 0;
            this.sound.playSfx('select');
        }
    }
    toggleMenu() {
        this.sound.unlock();
        if (this.uiMode === 'title' || this.uiMode === 'battle')
            return;
        if (this.uiMode === 'play') {
            this.uiMode = 'menu';
            this.menuCursor = 0;
            this.sound.playSfx('select');
        }
        else if (this.uiMode !== 'dialogue') {
            this.uiMode = 'play';
            this.sound.playSfx('blip');
        }
    }
    cycleWeather() {
        this.sound.unlock();
        const idx = WEATHER_ORDER.indexOf(this.weather);
        this.weather = WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
        this.showToast(`ATMOSPHERE: ${WEATHER_LABELS[this.weather]}`);
        this.sound.playSfx('blip');
        this.pushHud();
    }
    toggleAudio() {
        const on = this.sound.toggle();
        this.pushHud();
        return on;
    }
    get currentMap() {
        return this.maps[this.currentMapId];
    }
    handleKeyPress(code) {
        const isConfirm = code === 'Space' || code === 'Enter' || code === 'KeyZ';
        const isCancel = code === 'Escape' || code === 'KeyX' || code === 'Backspace';
        const isUp = code === 'ArrowUp' || code === 'KeyW';
        const isDown = code === 'ArrowDown' || code === 'KeyS';
        const isLeft = code === 'ArrowLeft' || code === 'KeyA';
        const isRight = code === 'ArrowRight' || code === 'KeyD';
        if (this.fadeState !== 'none')
            return;
        if (this.uiMode === 'title') {
            if (this.hasSave && (isUp || isDown)) {
                this.titleCursor = this.titleCursor === 0 ? 1 : 0;
                this.sound.playSfx('blip');
            }
            else if (isConfirm) {
                this.sound.playSfx('select');
                if (this.hasSave && this.titleCursor === 0) {
                    this.loadGame();
                }
                else {
                    this.startNewGame();
                }
            }
            return;
        }
        if (this.uiMode === 'play') {
            if (isConfirm) {
                this.interact();
            }
            else if (code === 'KeyM') {
                this.toggleMap();
            }
            else if (isCancel) {
                this.toggleMenu();
            }
            return;
        }
        if (this.uiMode === 'dialogue') {
            if (isConfirm || isCancel) {
                const currentText = this.dialoguePages[this.dialogueIndex] || '';
                if (this.dialogueChar < currentText.length) {
                    this.dialogueChar = currentText.length;
                }
                else if (this.dialogueIndex < this.dialoguePages.length - 1) {
                    this.dialogueIndex++;
                    this.dialogueChar = 0;
                    this.sound.playSfx('blip');
                }
                else {
                    const cb = this.dialogueOnDone;
                    this.dialogueOnDone = null;
                    this.uiMode = 'play';
                    this.sound.playSfx('blip');
                    if (cb)
                        cb();
                }
            }
            return;
        }
        if (this.uiMode === 'shop') {
            if (isUp) {
                this.shopCursor = (this.shopCursor - 1 + this.shopItems.length) % this.shopItems.length;
                this.sound.playSfx('blip');
            }
            else if (isDown) {
                this.shopCursor = (this.shopCursor + 1) % this.shopItems.length;
                this.sound.playSfx('blip');
            }
            else if (isConfirm) {
                const listing = this.shopItems[this.shopCursor];
                if (listing) {
                    if (this.money >= listing.price) {
                        this.money -= listing.price;
                        this.inventory[listing.itemId] = (this.inventory[listing.itemId] || 0) + 1;
                        this.shopNotice = `Purchased ${ITEMS[listing.itemId].name}!`;
                        this.shopNoticeTimer = 2.0;
                        this.sound.playSfx('buy');
                        this.pushHud();
                        this.saveGame(true);
                    }
                    else {
                        this.shopNotice = 'Not enough £! Explore new shops or win park battles!';
                        this.shopNoticeTimer = 2.0;
                        this.sound.playSfx('bump');
                    }
                }
            }
            else if (isCancel) {
                this.uiMode = 'play';
                this.sound.playSfx('blip');
            }
            return;
        }
        if (this.uiMode === 'menu') {
            const options = 6;
            if (isUp) {
                this.menuCursor = (this.menuCursor - 1 + options) % options;
                this.sound.playSfx('blip');
            }
            else if (isDown) {
                this.menuCursor = (this.menuCursor + 1) % options;
                this.sound.playSfx('blip');
            }
            else if (isCancel) {
                this.uiMode = 'play';
                this.sound.playSfx('blip');
            }
            else if (isConfirm) {
                this.sound.playSfx('select');
                this.subCursor = 0;
                switch (this.menuCursor) {
                    case 0:
                        this.uiMode = 'map';
                        break;
                    case 1:
                        this.uiMode = 'passport';
                        break;
                    case 2:
                        this.uiMode = 'bag';
                        break;
                    case 3:
                        this.uiMode = 'dex';
                        break;
                    case 4:
                        this.cycleWeather();
                        break;
                    case 5:
                        this.saveGame(false);
                        this.uiMode = 'play';
                        break;
                }
            }
            return;
        }
        if (this.uiMode === 'map') {
            if (isUp) {
                this.subCursor = (this.subCursor - 1 + TOWN_STAMPS.length) % TOWN_STAMPS.length;
                this.sound.playSfx('blip');
            }
            else if (isDown) {
                this.subCursor = (this.subCursor + 1) % TOWN_STAMPS.length;
                this.sound.playSfx('blip');
            }
            else if (isConfirm) {
                const dest = TOWN_STAMPS[this.subCursor];
                const door = OVERWORLD_DOORS[dest.id];
                if (door) {
                    this.uiMode = 'play';
                    this.sound.playSfx('door');
                    this.beginWarp('overworld', door.overworldX, door.overworldY + 1, 'up');
                    this.showToast(`FAST TRAVEL: ${dest.name.toUpperCase()}`);
                }
            }
            else if (isCancel || code === 'KeyM') {
                this.uiMode = 'play';
                this.sound.playSfx('blip');
            }
            return;
        }
        if (this.uiMode === 'passport') {
            if (isUp) {
                this.subCursor = Math.max(0, this.subCursor - 1);
                this.sound.playSfx('blip');
            }
            else if (isDown) {
                this.subCursor = Math.min(TOWN_STAMPS.length - 1, this.subCursor + 1);
                this.sound.playSfx('blip');
            }
            else if (isCancel) {
                this.uiMode = 'menu';
                this.sound.playSfx('blip');
            }
            return;
        }
        if (this.uiMode === 'bag') {
            const owned = this.getOwnedItems();
            if (isUp && owned.length > 0) {
                this.subCursor = (this.subCursor - 1 + owned.length) % owned.length;
                this.sound.playSfx('blip');
            }
            else if (isDown && owned.length > 0) {
                this.subCursor = (this.subCursor + 1) % owned.length;
                this.sound.playSfx('blip');
            }
            else if (isConfirm && owned.length > 0) {
                const [itemId] = owned[this.subCursor];
                const item = ITEMS[itemId];
                if (item.healAmount && this.party.length > 0) {
                    const lead = this.party[0];
                    if (lead.hp < lead.maxHp) {
                        lead.hp = Math.min(lead.maxHp, lead.hp + item.healAmount);
                        this.consumeItem(itemId);
                        this.sound.playSfx('heal');
                        this.showToast(`${lead.nickname} healed +${item.healAmount} HP!`);
                    }
                    else {
                        this.showToast(`${lead.nickname} is already at full HP!`);
                        this.sound.playSfx('bump');
                    }
                }
                else {
                    this.showToast(`${item.name} — authentic Rugby keepsake!`);
                    this.sound.playSfx('blip');
                }
            }
            else if (isCancel) {
                this.uiMode = 'menu';
                this.sound.playSfx('blip');
            }
            return;
        }
        if (this.uiMode === 'dex') {
            const all = Object.values(CRITTER_SPECIES);
            if (isUp) {
                this.subCursor = (this.subCursor - 1 + all.length) % all.length;
                this.sound.playSfx('blip');
            }
            else if (isDown) {
                this.subCursor = (this.subCursor + 1) % all.length;
                this.sound.playSfx('blip');
            }
            else if (isCancel) {
                this.uiMode = 'menu';
                this.sound.playSfx('blip');
            }
            return;
        }
        if (this.uiMode === 'battle' && this.battle) {
            this.handleBattleInput(isUp, isDown, isLeft, isRight, isConfirm, isCancel);
        }
    }
    startNewGame() {
        this.currentMapId = 'overworld';
        this.playerX = 97;
        this.playerY = 101;
        this.fromX = 97;
        this.fromY = 101;
        this.playerPx = this.playerX * TILE_SIZE;
        this.playerPy = this.playerY * TILE_SIZE;
        this.playerDir = 'up';
        this.money = 150;
        this.inventory = { rugby_ball: 5, potion: 2, espresso: 1 };
        this.stamps.clear();
        this.plaques.clear();
        this.seenSpecies = new Set(['scrumling']);
        this.caughtSpecies = new Set(['scrumling']);
        this.hasTurboShoes = false;
        this.defeatedCoach = false;
        this.initDefaultParty();
        this.uiMode = 'play';
        this.sound.setTheme('overworld');
        this.showBanner('MARKET PLACE', '1887 Jubilee Clock Tower • Rugby CV21');
        this.openDialogue('WELCOME TO RUGBY TOWN', [
            'Welcome to Rugby Town Centre, Warwickshire — Pokémon Edition!',
            'You are standing right in Market Place beneath the iconic 1887 Jubilee Clock Tower.',
            'Walk down High Street, Sheep Street, Regent Street, Church Street, Rugby Central Mall, Caldecott Park, and Rugby School — and step inside 20 real local shops!'
        ]);
        this.pushHud();
    }
    saveGame(silent = false) {
        const data = {
            mapId: this.currentMapId,
            x: this.playerX,
            y: this.playerY,
            dir: this.playerDir,
            money: this.money,
            inventory: this.inventory,
            stamps: [...this.stamps],
            plaques: [...this.plaques],
            party: this.party,
            seenSpecies: [...this.seenSpecies],
            caughtSpecies: [...this.caughtSpecies],
            hasTurboShoes: this.hasTurboShoes,
            defeatedCoach: this.defeatedCoach,
            weather: this.weather
        };
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(data));
            this.hasSave = true;
            if (!silent) {
                this.sound.playSfx('stamp');
                this.showToast('SAVED RUGBY TOWN PROGRESS!');
            }
        }
        catch {
            // ignore storage quota
        }
    }
    loadGame() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) {
                this.startNewGame();
                return;
            }
            const d = JSON.parse(raw);
            this.currentMapId = this.maps[d.mapId] ? d.mapId : 'overworld';
            this.playerX = d.x;
            this.playerY = d.y;
            this.fromX = d.x;
            this.fromY = d.y;
            this.playerPx = d.x * TILE_SIZE;
            this.playerPy = d.y * TILE_SIZE;
            this.playerDir = d.dir || 'down';
            this.money = d.money ?? 150;
            this.inventory = d.inventory || { rugby_ball: 5, potion: 2 };
            this.stamps = new Set(d.stamps || []);
            this.plaques = new Set(d.plaques || []);
            this.party = d.party && d.party.length ? d.party : [];
            if (this.party.length === 0)
                this.initDefaultParty();
            this.seenSpecies = new Set(d.seenSpecies || ['scrumling']);
            this.caughtSpecies = new Set(d.caughtSpecies || ['scrumling']);
            this.hasTurboShoes = Boolean(d.hasTurboShoes);
            this.defeatedCoach = Boolean(d.defeatedCoach);
            this.weather = d.weather || 'day';
            this.uiMode = 'play';
            this.sound.setTheme(this.currentMap.music);
            this.showBanner(this.currentMap.name, this.currentMap.subtitle);
            this.pushHud();
        }
        catch {
            this.startNewGame();
        }
    }
    getOwnedItems() {
        return Object.entries(this.inventory).filter(([id, qty]) => qty > 0 && Boolean(ITEMS[id]));
    }
    consumeItem(itemId) {
        if (!this.inventory[itemId])
            return;
        this.inventory[itemId] = Math.max(0, this.inventory[itemId] - 1);
        if (this.inventory[itemId] === 0)
            delete this.inventory[itemId];
    }
    update(dt) {
        this.animClock += dt;
        if (this.bannerTimer > 0)
            this.bannerTimer = Math.max(0, this.bannerTimer - dt);
        if (this.toastTimer > 0)
            this.toastTimer = Math.max(0, this.toastTimer - dt);
        if (this.shopNoticeTimer > 0)
            this.shopNoticeTimer = Math.max(0, this.shopNoticeTimer - dt);
        if (this.bumpCooldown > 0)
            this.bumpCooldown = Math.max(0, this.bumpCooldown - dt);
        // Ambient outdoor birds & chimney smoke
        if (this.currentMap.isOutdoor) {
            const owW = this.maps.overworld.width * TILE_SIZE;
            const owH = this.maps.overworld.height * TILE_SIZE;
            for (const b of this.birds) {
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.wingPhase += dt * 11;
                if (b.x < 64)
                    b.vx = Math.abs(b.vx);
                if (b.x > owW - 64)
                    b.vx = -Math.abs(b.vx);
                if (b.y < 64)
                    b.vy = Math.abs(b.vy);
                if (b.y > owH - 64)
                    b.vy = -Math.abs(b.vy);
            }
            this.smokeTimer -= dt;
            if (this.smokeTimer <= 0) {
                this.smokeTimer = 0.55;
                for (const [cx, cy] of PUB_CHIMNEYS) {
                    this.smokePuffs.push({
                        x: cx * TILE_SIZE + 16 + (Math.random() - 0.5) * 4,
                        y: cy * TILE_SIZE + 4,
                        age: 0,
                        maxAge: 2.2
                    });
                }
            }
            for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
                const s = this.smokePuffs[i];
                s.age += dt;
                s.y -= dt * 14;
                s.x += dt * 5;
                if (s.age >= s.maxAge)
                    this.smokePuffs.splice(i, 1);
            }
        }
        if (this.weather === 'drizzle') {
            for (const drop of this.rainDrops) {
                drop.y += drop.speed * dt;
                drop.x -= drop.speed * 0.25 * dt;
                if (drop.y > VIEW_H) {
                    drop.y = -12;
                    drop.x = Math.random() * (VIEW_W + 80);
                }
            }
        }
        if (this.fadeState === 'out') {
            this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * 4.2);
            if (this.fadeAlpha >= 1 && this.pendingWarp) {
                const w = this.pendingWarp;
                this.pendingWarp = null;
                this.currentMapId = w.mapId;
                this.playerX = w.x;
                this.playerY = w.y;
                this.fromX = w.x;
                this.fromY = w.y;
                this.playerPx = w.x * TILE_SIZE;
                this.playerPy = w.y * TILE_SIZE;
                this.playerDir = w.dir;
                this.isMoving = false;
                this.moveProgress = 0;
                const targetMap = this.currentMap;
                this.sound.setTheme(targetMap.music);
                if (targetMap.isOutdoor) {
                    this.updateZoneCheck(true);
                }
                else {
                    this.currentZoneName = targetMap.name;
                    this.showBanner(targetMap.name, targetMap.subtitle);
                }
                const stampToAward = w.stampId || targetMap.stampId;
                if (stampToAward && !this.stamps.has(stampToAward)) {
                    this.stamps.add(stampToAward);
                    this.money += 15;
                    this.sound.playSfx('stamp');
                    const info = TOWN_STAMPS.find((s) => s.id === stampToAward);
                    this.showToast(`STAMP ${this.stamps.size}/${TOWN_STAMPS.length}: ${info ? info.name : targetMap.name} (+£15)`);
                    this.saveGame(true);
                }
                this.pushHud();
                this.fadeState = 'in';
            }
            return;
        }
        else if (this.fadeState === 'in') {
            this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 4.2);
            if (this.fadeAlpha <= 0)
                this.fadeState = 'none';
            return;
        }
        if (this.uiMode === 'dialogue') {
            const currentText = this.dialoguePages[this.dialogueIndex] || '';
            if (this.dialogueChar < currentText.length) {
                this.dialogueChar = Math.min(currentText.length, this.dialogueChar + dt * 50);
            }
            return;
        }
        if (this.uiMode === 'battle' && this.battle) {
            if (this.battle.flashTimer > 0)
                this.battle.flashTimer = Math.max(0, this.battle.flashTimer - dt);
            if (this.battle.shakeEnemy > 0)
                this.battle.shakeEnemy = Math.max(0, this.battle.shakeEnemy - dt);
            if (this.battle.shakePlayer > 0)
                this.battle.shakePlayer = Math.max(0, this.battle.shakePlayer - dt);
            if (this.battle.sparkTimer > 0)
                this.battle.sparkTimer = Math.max(0, this.battle.sparkTimer - dt);
            return;
        }
        if (this.uiMode !== 'play')
            return;
        this.updateNpcs(dt);
        const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
        const speedTilesPerSec = running ? (this.hasTurboShoes ? 12.0 : 9.2) : 5.6;
        if (this.isMoving) {
            this.moveProgress += dt * speedTilesPerSec;
            if (this.moveProgress >= 1) {
                this.isMoving = false;
                this.moveProgress = 0;
                this.playerPx = this.playerX * TILE_SIZE;
                this.playerPy = this.playerY * TILE_SIZE;
                this.onStepComplete();
            }
            else {
                this.playerPx = (this.fromX + (this.playerX - this.fromX) * this.moveProgress) * TILE_SIZE;
                this.playerPy = (this.fromY + (this.playerY - this.fromY) * this.moveProgress) * TILE_SIZE;
            }
        }
        if (!this.isMoving && this.fadeState === 'none' && this.uiMode === 'play') {
            const dir = this.getHeldDirection();
            if (dir)
                this.tryMovePlayer(dir);
        }
    }
    getHeldDirection() {
        if (this.keys.has('ArrowUp') || this.keys.has('KeyW'))
            return 'up';
        if (this.keys.has('ArrowDown') || this.keys.has('KeyS'))
            return 'down';
        if (this.keys.has('ArrowLeft') || this.keys.has('KeyA'))
            return 'left';
        if (this.keys.has('ArrowRight') || this.keys.has('KeyD'))
            return 'right';
        return null;
    }
    dirOffset(dir) {
        if (dir === 'up')
            return [0, -1];
        if (dir === 'down')
            return [0, 1];
        if (dir === 'left')
            return [-1, 0];
        return [1, 0];
    }
    isTileBlocked(x, y) {
        const m = this.currentMap;
        if (x < 0 || y < 0 || x >= m.width || y >= m.height)
            return true;
        if (m.solid[y][x])
            return true;
        const npcs = this.runtimeNpcs[this.currentMapId] || [];
        for (const n of npcs) {
            if (n.x === x && n.y === y)
                return true;
        }
        return false;
    }
    tryMovePlayer(dir) {
        this.playerDir = dir;
        const [dx, dy] = this.dirOffset(dir);
        const nx = this.playerX + dx;
        const ny = this.playerY + dy;
        const warp = this.currentMap.warps.find((w) => w.x === nx && w.y === ny);
        if (warp) {
            this.fromX = this.playerX;
            this.fromY = this.playerY;
            this.playerX = nx;
            this.playerY = ny;
            this.isMoving = true;
            this.moveProgress = 0;
            this.stepCount++;
            return;
        }
        if (this.isTileBlocked(nx, ny)) {
            if (this.bumpCooldown <= 0) {
                this.sound.playSfx('bump');
                this.bumpCooldown = 0.35;
            }
            return;
        }
        this.fromX = this.playerX;
        this.fromY = this.playerY;
        this.playerX = nx;
        this.playerY = ny;
        this.isMoving = true;
        this.moveProgress = 0;
        this.stepCount++;
    }
    onStepComplete() {
        const warp = this.currentMap.warps.find((w) => w.x === this.playerX && w.y === this.playerY);
        if (warp) {
            this.sound.playSfx('door');
            this.beginWarp(warp.targetMap, warp.targetX, warp.targetY, warp.targetDir || 'down', warp.stampId);
            return;
        }
        if (this.currentMap.isOutdoor) {
            this.updateZoneCheck(false);
            const tile = this.currentMap.ground[this.playerY]?.[this.playerX];
            if (tile === 'tall_grass' && Math.random() < 0.11) {
                this.startWildBattle();
            }
        }
    }
    beginWarp(mapId, x, y, dir, stampId) {
        this.pendingWarp = { mapId, x, y, dir, stampId };
        this.fadeState = 'out';
    }
    updateZoneCheck(forceBanner) {
        const zones = this.currentMap.zones;
        if (!zones)
            return;
        const z = zones.find((r) => this.playerX >= r.x && this.playerX < r.x + r.w && this.playerY >= r.y && this.playerY < r.y + r.h);
        if (z && (z.name !== this.currentZoneName || forceBanner)) {
            this.currentZoneName = z.name;
            this.showBanner(z.name, z.subtitle || 'Rugby Town Centre');
            if (z.music)
                this.sound.setTheme(z.music);
            this.pushHud();
        }
    }
    updateNpcs(dt) {
        const npcs = this.runtimeNpcs[this.currentMapId] || [];
        for (const n of npcs) {
            if (n.moving) {
                n.moveProgress += dt * 2.4;
                if (n.moveProgress >= 1) {
                    n.moving = false;
                    n.moveProgress = 0;
                    n.px = n.x * TILE_SIZE;
                    n.py = n.y * TILE_SIZE;
                    n.stepFrame = 0;
                }
                else {
                    n.px = (n.fromX + (n.x - n.fromX) * n.moveProgress) * TILE_SIZE;
                    n.py = (n.fromY + (n.y - n.fromY) * n.moveProgress) * TILE_SIZE;
                    n.stepFrame = Math.floor(n.moveProgress * 4);
                }
            }
            else if (n.wanderRadius && n.wanderRadius > 0) {
                n.wanderTimer -= dt;
                if (n.wanderTimer <= 0) {
                    n.wanderTimer = 2.0 + Math.random() * 2.8;
                    const dirs = ['up', 'down', 'left', 'right'];
                    const dir = dirs[Math.floor(Math.random() * 4)];
                    const [dx, dy] = this.dirOffset(dir);
                    const nx = n.x + dx;
                    const ny = n.y + dy;
                    n.dir = dir;
                    const withinRadius = Math.abs(nx - n.homeX) <= n.wanderRadius && Math.abs(ny - n.homeY) <= n.wanderRadius;
                    const hitsPlayer = (nx === this.playerX && ny === this.playerY) || (nx === this.fromX && ny === this.fromY);
                    const isWarp = this.currentMap.warps.some((w) => w.x === nx && w.y === ny);
                    if (withinRadius && !hitsPlayer && !isWarp && !this.isTileBlocked(nx, ny)) {
                        n.fromX = n.x;
                        n.fromY = n.y;
                        n.x = nx;
                        n.y = ny;
                        n.moving = true;
                        n.moveProgress = 0;
                    }
                }
            }
        }
    }
    getInteractionTarget() {
        const [dx, dy] = this.dirOffset(this.playerDir);
        const tx = this.playerX + dx;
        const ty = this.playerY + dy;
        let npc = this.findNpcAt(tx, ty);
        if (!npc) {
            const ov = this.currentMap.overlay[ty]?.[tx];
            if (ov && COUNTER_TILES.has(ov)) {
                npc = this.findNpcAt(tx + dx, ty + dy);
            }
        }
        if (npc)
            return { kind: 'npc', npc };
        const insp = this.currentMap.inspectables.find((i) => i.x === tx && i.y === ty);
        if (insp)
            return { kind: 'inspect', title: insp.title, lines: insp.lines, plaqueId: insp.plaqueId };
        return null;
    }
    interact() {
        const target = this.getInteractionTarget();
        if (!target)
            return;
        if (target.kind === 'npc') {
            const npc = target.npc;
            const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
            npc.dir = opposite[this.playerDir];
            this.sound.playSfx('select');
            const onDone = () => {
                if (npc.healer)
                    this.healParty();
                if (npc.givesTurboShoes && !this.hasTurboShoes) {
                    this.hasTurboShoes = true;
                    this.inventory.turbo_brogues = 1;
                    this.sound.playSfx('stamp');
                    this.showToast('RECEIVED COBBLER TURBO BROGUES! (HOLD SHIFT)');
                    this.saveGame(true);
                }
                if (npc.shopItems && npc.shopItems.length > 0) {
                    this.openShop(npc.shopName || npc.name, npc.shopItems);
                }
                else if (npc.startsCoachBattle) {
                    this.startCoachBattle();
                }
            };
            this.openDialogue(npc.role ? `${npc.name} (${npc.role})` : npc.name, npc.dialogue, onDone);
            return;
        }
        this.sound.playSfx('select');
        const onDone = () => {
            if (target.plaqueId && !this.plaques.has(target.plaqueId)) {
                this.plaques.add(target.plaqueId);
                this.money += 20;
                this.sound.playSfx('stamp');
                this.showToast(`HERITAGE PLAQUE ${this.plaques.size}/6 DISCOVERED! (+£20)`);
                this.pushHud();
                this.saveGame(true);
            }
        };
        this.openDialogue(target.title, target.lines, onDone);
    }
    findNpcAt(x, y) {
        const npcs = this.runtimeNpcs[this.currentMapId] || [];
        return npcs.find((n) => n.x === x && n.y === y);
    }
    healParty() {
        for (const c of this.party)
            c.hp = c.maxHp;
        this.sound.playSfx('heal');
        this.showToast('YOUR CRITTERS WERE RESTORED TO FULL HP!');
    }
    openDialogue(speaker, pages, onDone) {
        this.uiMode = 'dialogue';
        this.dialogueSpeaker = speaker;
        this.dialoguePages = pages;
        this.dialogueIndex = 0;
        this.dialogueChar = 0;
        this.dialogueOnDone = onDone || null;
    }
    openShop(title, items) {
        this.uiMode = 'shop';
        this.shopTitle = title;
        this.shopItems = items;
        this.shopCursor = 0;
        this.shopNotice = '';
    }
    showBanner(title, sub) {
        this.bannerTitle = title;
        this.bannerSub = sub;
        this.bannerTimer = 3.2;
    }
    showToast(text) {
        this.toastText = text;
        this.toastTimer = 3.2;
    }
    // =========================================================
    // TURN-BASED GBA/DS BATTLE SYSTEM
    // =========================================================
    startWildBattle() {
        const poolId = WILD_PARK_POOL[Math.floor(Math.random() * WILD_PARK_POOL.length)];
        const sp = CRITTER_SPECIES[poolId];
        const lvl = 3 + Math.floor(Math.random() * 4);
        const maxHp = sp.maxHp + lvl * 2;
        this.seenSpecies.add(sp.id);
        this.battle = {
            isTrainer: false,
            enemy: { speciesId: sp.id, nickname: sp.name, level: lvl, hp: maxHp, maxHp, xp: 0 },
            phase: 'intro',
            cursor: 0,
            messages: [{ text: `A wild ${sp.name} (Lv.${lvl}) sprang from the tall grass!` }],
            msgIndex: 0,
            flashTimer: 0.45,
            shakeEnemy: 0,
            shakePlayer: 0,
            sparkTimer: 0,
            sparkTarget: 'enemy'
        };
        this.uiMode = 'battle';
        this.sound.setTheme('battle');
        this.sound.playSfx('select');
    }
    startCoachBattle() {
        const sp = CRITTER_SPECIES.webbkit;
        const maxHp = sp.maxHp + 14;
        this.seenSpecies.add(sp.id);
        this.battle = {
            isTrainer: true,
            trainerName: 'COACH ELLIS',
            enemy: { speciesId: sp.id, nickname: 'WEBBKIT', level: 7, hp: maxHp, maxHp, xp: 0 },
            phase: 'intro',
            cursor: 0,
            messages: [
                { text: 'COACH ELLIS challenges you to a Rugby School Sparring Match!' },
                { text: 'Coach Ellis sent out WEBBKIT (Lv.7)!' }
            ],
            msgIndex: 0,
            flashTimer: 0.45,
            shakeEnemy: 0,
            shakePlayer: 0,
            sparkTimer: 0,
            sparkTarget: 'enemy'
        };
        this.uiMode = 'battle';
        this.sound.setTheme('battle');
    }
    handleBattleInput(up, down, left, right, confirm, cancel) {
        const b = this.battle;
        if (!b)
            return;
        const lead = this.party[0];
        const leadSp = CRITTER_SPECIES[lead.speciesId];
        const enemySp = CRITTER_SPECIES[b.enemy.speciesId];
        if (b.phase === 'intro' || b.phase === 'message') {
            if (confirm || cancel) {
                if (b.msgIndex < b.messages.length - 1) {
                    b.msgIndex++;
                    const step = b.messages[b.msgIndex];
                    if (step?.onShow)
                        step.onShow();
                    this.sound.playSfx('blip');
                }
                else if (b.won !== undefined) {
                    this.endBattle();
                }
                else {
                    b.phase = 'command';
                    b.cursor = 0;
                    this.sound.playSfx('blip');
                }
            }
            return;
        }
        if (b.phase === 'command') {
            if (left || right) {
                b.cursor = b.cursor ^ 1;
                this.sound.playSfx('blip');
            }
            else if (up || down) {
                b.cursor = b.cursor ^ 2;
                this.sound.playSfx('blip');
            }
            else if (confirm) {
                this.sound.playSfx('select');
                if (b.cursor === 0) {
                    b.phase = 'fight';
                    b.cursor = 0;
                }
                else if (b.cursor === 1) {
                    if (b.isTrainer) {
                        this.queueBattleSteps([{ text: 'You cannot catch Coach Ellis’s prized WEBBKIT!' }]);
                    }
                    else {
                        this.throwCritterBall();
                    }
                }
                else if (b.cursor === 2) {
                    const healEntry = this.getOwnedItems().find(([id]) => Boolean(ITEMS[id].healAmount));
                    if (!healEntry) {
                        this.queueBattleSteps([{ text: 'No food or tonics left! Visit Superdrug or a Rugby café!' }]);
                    }
                    else {
                        const [itemId] = healEntry;
                        const item = ITEMS[itemId];
                        this.consumeItem(itemId);
                        const steps = [
                            {
                                text: `Used ${item.name}! ${lead.nickname} restored HP!`,
                                onShow: () => {
                                    lead.hp = Math.min(lead.maxHp, lead.hp + (item.healAmount || 20));
                                    this.sound.playSfx('heal');
                                }
                            }
                        ];
                        this.appendEnemyCounterStep(steps, enemySp, lead);
                        this.queueBattleSteps(steps);
                    }
                }
                else if (b.cursor === 3) {
                    if (b.isTrainer) {
                        this.queueBattleSteps([{ text: 'No retreating during a friendly Rugby School match!' }]);
                    }
                    else {
                        b.won = false;
                        this.queueBattleSteps([{ text: 'Got away safely back to the park path!' }]);
                    }
                }
            }
            return;
        }
        if (b.phase === 'fight') {
            if (up || down || left || right) {
                b.cursor = b.cursor === 0 ? 1 : 0;
                this.sound.playSfx('blip');
            }
            else if (cancel) {
                b.phase = 'command';
                b.cursor = 0;
            }
            else if (confirm) {
                const move = b.cursor === 0 ? leadSp.move1 : leadSp.move2;
                const dmg = Math.max(4, Math.round(move.power + lead.level * 1.4 - enemySp.defense * 0.35 + Math.random() * 4));
                const willFaint = b.enemy.hp - dmg <= 0;
                const steps = [
                    {
                        text: `${lead.nickname} used ${move.name}! (${dmg} dmg)`,
                        onShow: () => {
                            b.enemy.hp = Math.max(0, b.enemy.hp - dmg);
                            b.shakeEnemy = 0.32;
                            b.sparkTimer = 0.28;
                            b.sparkTarget = 'enemy';
                            this.sound.playSfx('hit');
                        }
                    }
                ];
                if (willFaint) {
                    const prize = b.isTrainer ? 100 : 25;
                    const xpGain = b.isTrainer ? 45 : 22;
                    const willLevelUp = lead.xp + xpGain >= 40;
                    steps.push({
                        text: b.isTrainer
                            ? `You defeated COACH ELLIS and earned £${prize}!`
                            : `Wild ${b.enemy.nickname} fainted! Found £${prize}!`,
                        onShow: () => {
                            this.money += prize;
                            lead.xp += xpGain;
                            if (b.isTrainer)
                                this.defeatedCoach = true;
                            b.won = true;
                            this.sound.playSfx('stamp');
                            this.pushHud();
                            this.saveGame(true);
                        }
                    });
                    if (willLevelUp) {
                        steps.push({
                            text: `${lead.nickname} grew to Lv.${lead.level + 1}!`,
                            onShow: () => {
                                lead.xp = Math.max(0, lead.xp - 40);
                                lead.level++;
                                lead.maxHp += 5;
                                lead.hp = lead.maxHp;
                                this.sound.playSfx('heal');
                                this.saveGame(true);
                            }
                        });
                    }
                }
                else {
                    this.appendEnemyCounterStep(steps, enemySp, lead);
                }
                this.queueBattleSteps(steps);
            }
        }
    }
    appendEnemyCounterStep(steps, enemySp, lead) {
        const b = this.battle;
        const emove = Math.random() < 0.5 ? enemySp.move1 : enemySp.move2;
        const edmg = Math.max(3, Math.round(emove.power * 0.75 + b.enemy.level - CRITTER_SPECIES[lead.speciesId].defense * 0.3));
        const willTire = lead.hp - edmg <= 0;
        steps.push({
            text: `${b.enemy.nickname} used ${emove.name}! (-${edmg} HP)`,
            onShow: () => {
                lead.hp = Math.max(0, lead.hp - edmg);
                b.shakePlayer = 0.32;
                b.sparkTimer = 0.28;
                b.sparkTarget = 'player';
                this.sound.playSfx('hit');
            }
        });
        if (willTire) {
            steps.push({
                text: `${lead.nickname} got tired! Rest at Rugby Visitor Centre or St Andrew’s!`,
                onShow: () => {
                    lead.hp = Math.ceil(lead.maxHp * 0.6);
                    b.won = false;
                }
            });
        }
    }
    throwCritterBall() {
        const b = this.battle;
        const hasSuper = (this.inventory.super_rugby_ball || 0) > 0;
        const hasStd = (this.inventory.rugby_ball || 0) > 0;
        if (!hasSuper && !hasStd) {
            this.queueBattleSteps([{ text: 'No Critter Balls! Buy Gilbert Balls at Webb Ellis Museum or Superdrug!' }]);
            return;
        }
        const ballId = hasSuper ? 'super_rugby_ball' : 'rugby_ball';
        const ball = ITEMS[ballId];
        this.consumeItem(ballId);
        const hpRatio = b.enemy.hp / b.enemy.maxHp;
        const chance = Math.min(0.95, (1.15 - hpRatio * 0.65) * (ball.catchBonus || 1));
        if (Math.random() < chance) {
            this.queueBattleSteps([
                { text: `Threw a ${ball.name}!` },
                {
                    text: `Gotcha! ${b.enemy.nickname} was caught and registered in your RugbyDex! (+£30)`,
                    onShow: () => {
                        this.caughtSpecies.add(b.enemy.speciesId);
                        if (this.party.length < 6)
                            this.party.push({ ...b.enemy });
                        this.money += 30;
                        b.won = true;
                        this.sound.playSfx('catch');
                        this.pushHud();
                        this.saveGame(true);
                    }
                }
            ]);
        }
        else {
            const steps = [{ text: `Threw a ${ball.name}... Oh no, ${b.enemy.nickname} broke free!` }];
            this.appendEnemyCounterStep(steps, CRITTER_SPECIES[b.enemy.speciesId], this.party[0]);
            this.queueBattleSteps(steps);
        }
    }
    queueBattleSteps(steps) {
        if (!this.battle)
            return;
        this.battle.messages = steps;
        this.battle.msgIndex = 0;
        this.battle.phase = 'message';
        if (steps[0]?.onShow)
            steps[0].onShow();
    }
    endBattle() {
        this.battle = null;
        this.uiMode = 'play';
        this.sound.setTheme(this.currentMap.music);
        this.pushHud();
    }
    pushHud() {
        if (!this.onHudUpdate)
            return;
        this.onHudUpdate({
            zone: this.currentMap.isOutdoor ? this.currentZoneName : this.currentMap.name,
            money: this.money,
            stamps: this.stamps.size,
            totalStamps: TOWN_STAMPS.length,
            weatherLabel: WEATHER_LABELS[this.weather],
            audioOn: this.sound.isEnabled()
        });
    }
    // =========================================================
    // HI-BIT 768x512 RENDERING PIPELINE!
    // =========================================================
    render() {
        const ctx = this.ctx;
        ctx.imageSmoothingEnabled = false;
        if (this.uiMode === 'title') {
            this.renderTitleScreen(ctx);
            return;
        }
        if (this.uiMode === 'battle' && this.battle) {
            this.renderBattle(ctx);
            return;
        }
        this.renderWorld(ctx);
        if (this.uiMode === 'dialogue') {
            this.renderDialogueBox(ctx);
        }
        else if (this.uiMode === 'shop') {
            this.renderShopUi(ctx);
        }
        else if (this.uiMode === 'menu') {
            this.renderPauseMenu(ctx);
        }
        else if (this.uiMode === 'map') {
            this.renderTownMap(ctx);
        }
        else if (this.uiMode === 'passport') {
            this.renderPassport(ctx);
        }
        else if (this.uiMode === 'bag') {
            this.renderBag(ctx);
        }
        else if (this.uiMode === 'dex') {
            this.renderDex(ctx);
        }
        if (this.bannerTimer > 0 && this.uiMode === 'play') {
            this.renderAreaBanner(ctx);
        }
        if (this.toastTimer > 0) {
            this.renderToast(ctx);
        }
        if (this.fadeAlpha > 0) {
            ctx.fillStyle = `rgba(8, 12, 22, ${this.fadeAlpha})`;
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
    }
    renderWorld(ctx) {
        const m = this.currentMap;
        const animFrame = Math.floor(this.animClock * 2.2);
        const isDusk = m.isOutdoor && this.weather === 'dusk';
        ctx.fillStyle = '#0c111e';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        const mapPxW = m.width * TILE_SIZE;
        const mapPxH = m.height * TILE_SIZE;
        let camX = Math.round(this.playerPx + TILE_SIZE / 2 - VIEW_W / 2);
        let camY = Math.round(this.playerPy + TILE_SIZE / 2 - VIEW_H / 2);
        if (mapPxW <= VIEW_W)
            camX = Math.round((mapPxW - VIEW_W) / 2);
        else
            camX = Math.max(0, Math.min(mapPxW - VIEW_W, camX));
        if (mapPxH <= VIEW_H)
            camY = Math.round((mapPxH - VIEW_H) / 2);
        else
            camY = Math.max(0, Math.min(mapPxH - VIEW_H, camY));
        const startCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 2);
        const endCol = Math.min(m.width - 1, Math.ceil((camX + VIEW_W) / TILE_SIZE) + 2);
        const startRow = Math.max(0, Math.floor(camY / TILE_SIZE) - 2);
        const endRow = Math.min(m.height - 1, Math.ceil((camY + VIEW_H) / TILE_SIZE) + 2);
        // 1. Ground Tiles (with seamless Nano Banana painterly textures + organic blending + UK kerbs!)
        const stallDrawn = new Set();
        const ORNATE_Y_SORTED = new Set(['lamp_post', 'bench', 'planter', 'postbox', 'phonebox']);
        for (let y = startRow; y <= endRow; y++) {
            for (let x = startCol; x <= endCol; x++) {
                const sx = x * TILE_SIZE - camX;
                const sy = y * TILE_SIZE - camY;
                const gt = m.ground[y][x];
                if (m.isOutdoor) {
                    const handled = drawOutdoorGroundTile(ctx, m, this.sprites, x, y, sx, sy, this.animClock);
                    if (!handled) {
                        ctx.drawImage(this.atlas.getTile(gt, animFrame, isDusk), sx, sy);
                    }
                    drawTerrainTransitions(ctx, m, this.sprites, x, y, sx, sy);
                }
                else {
                    ctx.drawImage(this.atlas.getTile(gt, animFrame, isDusk), sx, sy);
                    // Interior wall base shadow for warm depth!
                    if (y > 0 && m.ground[y - 1][x].startsWith('wall_int_') && !gt.startsWith('wall_int_') && gt !== 'void') {
                        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
                        ctx.fillRect(sx, sy, TILE_SIZE, 7);
                    }
                }
                // Non-Y-sorted overlay props (trees, stalls & ornate street furniture are Y-sorted below!)
                const ov = m.overlay[y][x];
                if (ov && ov !== 'tree_oak' && !ov.startsWith('stall_') && !(m.isOutdoor && ORNATE_Y_SORTED.has(ov))) {
                    const oTile = this.atlas.getTile(ov, animFrame, isDusk);
                    ctx.drawImage(oTile, sx, sy);
                }
            }
        }
        // 1a. Smooth Curved OpenStreetMap Road Network + Google-Maps-Verified Zebra Crossings!
        if (m.isOutdoor && m.vectorRoads) {
            drawSmoothVectorRoads(ctx, m, this.sprites, camX, camY, VIEW_W, VIEW_H);
        }
        if (m.isOutdoor && m.crosswalks) {
            drawCurvedCrosswalks(ctx, m.crosswalks, camX, camY, VIEW_W, VIEW_H, this.animClock);
        }
        // 1b. True Circular British Roundabouts (smooth tarmac ring, kerbs, UK clockwise arrows & floral islands!)
        if (m.isOutdoor && m.roundabouts) {
            for (const rb of m.roundabouts) {
                const rcx = rb.cx * TILE_SIZE - camX + TILE_SIZE / 2;
                const rcy = rb.cy * TILE_SIZE - camY + TILE_SIZE / 2;
                const padPx = (rb.outerRadius + 3) * TILE_SIZE;
                if (rcx + padPx < 0 || rcx - padPx > VIEW_W || rcy + padPx < 0 || rcy - padPx > VIEW_H)
                    continue;
                drawBritishRoundabout(ctx, rb, this.sprites, camX, camY);
            }
        }
        // Animated Caldecott Park duck pond: emerald lily pads, pink blooms, water shimmer & mallards!
        if (m.isOutdoor) {
            const pondCx = 85 * TILE_SIZE - camX;
            const pondCy = 22 * TILE_SIZE - camY;
            if (pondCx > -180 && pondCx < VIEW_W + 180 && pondCy > -120 && pondCy < VIEW_H + 120) {
                // Gentle animated sunlight shimmer rings on water
                ctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
                ctx.lineWidth = 1;
                for (let i = 0; i < 3; i++) {
                    const shimmerR = 10 + ((this.animClock * 9 + i * 16) % 28);
                    ctx.beginPath();
                    ctx.ellipse(pondCx - 28 + i * 32, pondCy + (i - 1) * 14, shimmerR, shimmerR * 0.35, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
                // Floating emerald lily pads & soft pink water-lily blooms
                const lilyPads = [
                    [-46, -12, 8, true], [-32, 16, 7, false], [26, -16, 8, true],
                    [48, 10, 7, false], [12, 22, 6, true], [-12, -20, 6, false]
                ];
                for (const [lx, ly, lr, hasBloom] of lilyPads) {
                    const px = pondCx + lx + Math.sin(this.animClock * 1.2 + lx) * 1.5;
                    const py = pondCy + ly + Math.cos(this.animClock * 1.0 + ly) * 1;
                    ctx.fillStyle = '#15803d';
                    ctx.beginPath();
                    ctx.arc(px, py, lr, 0.25, Math.PI * 2 - 0.25);
                    ctx.lineTo(px, py);
                    ctx.closePath();
                    ctx.fill();
                    ctx.fillStyle = '#22c55e';
                    ctx.beginPath();
                    ctx.arc(px - 1, py - 1, lr * 0.55, 0.3, Math.PI * 1.7);
                    ctx.fill();
                    if (hasBloom) {
                        ctx.fillStyle = '#f9a8d4';
                        ctx.beginPath();
                        ctx.arc(px, py - 1, 3.2, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = '#fef08a';
                        ctx.beginPath();
                        ctx.arc(px, py - 1, 1.3, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                // Swimming mallard ducks
                for (const [phase, radX, radY] of [[0, 64, 24], [2.8, 42, 18]]) {
                    const ang = this.animClock * 0.45 + phase;
                    const dx = pondCx + Math.cos(ang) * radX;
                    const dy = pondCy + Math.sin(ang) * radY;
                    const facingR = -Math.sin(ang) >= 0;
                    ctx.fillStyle = 'rgba(186, 230, 253, 0.5)';
                    ctx.beginPath();
                    ctx.ellipse(dx, dy + 4, 9, 3, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#92400e';
                    ctx.beginPath();
                    ctx.ellipse(dx, dy, 6, 4, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#15803d'; // emerald mallard head
                    ctx.beginPath();
                    ctx.arc(dx + (facingR ? 5 : -5), dy - 3, 3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#facc15'; // tiny yellow bill
                    ctx.fillRect(dx + (facingR ? 7 : -10), dy - 3.5, 3, 2);
                }
            }
        }
        // 2. Warm welcoming light spill & golden doorway beacon on enterable shops!
        if (m.isOutdoor) {
            const bob = Math.round(Math.sin(this.animClock * 4.5) * 2.5);
            for (const w of m.warps) {
                const sx = w.x * TILE_SIZE - camX;
                const sy = w.y * TILE_SIZE - camY;
                if (sx < -40 || sx > VIEW_W + 40 || sy < -40 || sy > VIEW_H + 40)
                    continue;
                // Soft warm doorway glow on pavement directly outside door
                const grad = ctx.createRadialGradient(sx + 16, sy + 32, 3, sx + 16, sy + 32, 22);
                grad.addColorStop(0, isDusk ? 'rgba(254, 224, 110, 0.45)' : 'rgba(254, 243, 199, 0.26)');
                grad.addColorStop(1, 'rgba(254, 243, 199, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(sx - 8, sy + 12, 48, 42);
                const visited = w.stampId ? this.stamps.has(w.stampId) : false;
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(sx + 11, sy + 24 + bob, 10, 5);
                ctx.fillStyle = visited ? '#4ade80' : '#facc15';
                ctx.fillRect(sx + 12, sy + 25 + bob, 8, 3);
                ctx.fillRect(sx + 14, sy + 28 + bob, 4, 2);
            }
        }
        // 3. St Andrew's Church rainbow stained-glass sunlight beams!
        if (m.id === 'st_andrews') {
            ctx.save();
            const beamColors = ['rgba(59,130,246,0.16)', 'rgba(239,68,68,0.15)', 'rgba(250,204,21,0.16)', 'rgba(34,197,94,0.15)'];
            [3, 6, 9, 12].forEach((tx, idx) => {
                const bx = tx * TILE_SIZE - camX + 6;
                const by = 2 * TILE_SIZE - camY;
                ctx.fillStyle = beamColors[idx % beamColors.length];
                ctx.beginPath();
                ctx.moveTo(bx, by);
                ctx.lineTo(bx + 22, by);
                ctx.lineTo(bx + 46, by + 130);
                ctx.lineTo(bx + 18, by + 130);
                ctx.closePath();
                ctx.fill();
            });
            ctx.restore();
        }
        // 4. Crisp Architectural Building Fascia Signs (Beveled Gold/Wood/Enamel Plaques!)
        for (const s of m.signs) {
            const sx = s.x * TILE_SIZE - camX;
            const sy = s.y * TILE_SIZE - camY;
            const sw = s.w * TILE_SIZE;
            if (sx + sw < -40 || sx > VIEW_W + 40 || sy < -40 || sy > VIEW_H + 40)
                continue;
            // Drop shadow
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.fillRect(sx + 4, sy + 5, sw - 6, 22);
            // Outer metallic/dark trim
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(sx + 2, sy + 2, sw - 4, 22);
            ctx.fillStyle = s.bg;
            ctx.fillRect(sx + 4, sy + 4, sw - 8, 18);
            // Subtle top highlight stripe
            ctx.fillStyle = 'rgba(255,255,255,0.16)';
            ctx.fillRect(sx + 4, sy + 4, sw - 8, 3);
            // Rivets
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fillRect(sx + 6, sy + 12, 2, 2);
            ctx.fillRect(sx + sw - 8, sy + 12, 2, 2);
            ctx.fillStyle = s.fg;
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(s.text, Math.round(sx + sw / 2), Math.round(sy + 14), sw - 18);
        }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        const drawables = [];
        const oakImg = this.sprites.get('tree_oak');
        const oakFallback = this.atlas.getOakTree();
        const stallImg = this.sprites.get('market_stall');
        // Illustrated Nano Banana Rugby Buildings!
        if (m.buildings) {
            for (const b of m.buildings) {
                const bx = b.x * TILE_SIZE - camX;
                const by = b.y * TILE_SIZE - camY;
                const bw = b.w * TILE_SIZE;
                const bh = b.h * TILE_SIZE;
                if (bx + bw < -120 || bx > VIEW_W + 120 || by + bh < -180 || by > VIEW_H + 120)
                    continue;
                drawables.push({
                    sortY: (b.y + b.h) * TILE_SIZE - 4,
                    draw: () => this.drawIllustratedBuilding(ctx, b, bx, by, bw, bh, isDusk)
                });
            }
        }
        // Centerpiece English Oak Trees inside landscaped Roundabout islands!
        if (m.isOutdoor && m.roundabouts) {
            for (const rb of m.roundabouts) {
                if (!rb.hasTrees)
                    continue;
                const cx = rb.cx * TILE_SIZE - camX + 16;
                const baseY = rb.cy * TILE_SIZE - camY + 20;
                if (cx < -90 || cx > VIEW_W + 90 || baseY < -90 || baseY > VIEW_H + 90)
                    continue;
                drawables.push({
                    sortY: rb.cy * TILE_SIZE + 20,
                    draw: () => {
                        ctx.fillStyle = 'rgba(12, 24, 18, 0.28)';
                        ctx.beginPath();
                        ctx.ellipse(cx + 3, baseY - 2, 30, 10, 0, 0, Math.PI * 2);
                        ctx.fill();
                        if (oakImg) {
                            ctx.drawImage(oakImg, Math.round(cx - 40), Math.round(baseY - 78), 80, 82);
                        }
                        else {
                            ctx.drawImage(oakFallback, Math.round(cx - 24), Math.round(baseY - 54));
                        }
                    }
                });
            }
        }
        // Lush English Oak Trees, Ornate UK Street Furniture & Illustrated Outdoor Market Stalls!
        for (let y = startRow; y <= endRow; y++) {
            for (let x = startCol; x <= endCol; x++) {
                // Flashing UK Belisha Beacons cleanly on pavement corners beside Zebra Crossings (never inside a road lane!)
                if (m.isOutdoor && m.ground[y][x] === 'zebra_h') {
                    const isLeftEdge = m.ground[y]?.[x - 1] !== 'zebra_h';
                    const isTopRow = m.ground[y - 1]?.[x] !== 'zebra_h';
                    const isBotRow = m.ground[y + 1]?.[x] !== 'zebra_h';
                    if (isLeftEdge && isTopRow && m.ground[y - 1]?.[x] !== 'asphalt') {
                        const bx = x * TILE_SIZE - camX - 10;
                        const by = (y - 1) * TILE_SIZE - camY + 4;
                        drawables.push({
                            sortY: y * TILE_SIZE,
                            draw: () => drawBelishaBeacon(ctx, bx, by, this.animClock)
                        });
                    }
                    if (isLeftEdge && isBotRow) {
                        const southTile = m.ground[y + 1]?.[x];
                        const southIsRoad = southTile === 'asphalt' || southTile === 'asphalt_dash_v';
                        const bx = southIsRoad ? (x - 1) * TILE_SIZE - camX - 10 : x * TILE_SIZE - camX - 10;
                        const by = (y + 1) * TILE_SIZE - camY + 2;
                        drawables.push({
                            sortY: (y + 2) * TILE_SIZE,
                            draw: () => drawBelishaBeacon(ctx, bx, by, this.animClock)
                        });
                    }
                }
                const ov = m.overlay[y][x];
                if (ov && m.isOutdoor && ORNATE_Y_SORTED.has(ov)) {
                    const sx = x * TILE_SIZE - camX;
                    const sy = y * TILE_SIZE - camY;
                    drawables.push({
                        sortY: (y + 1) * TILE_SIZE - 2,
                        draw: () => {
                            drawOrnateStreetProp(ctx, ov, sx, sy, isDusk, this.animClock);
                        }
                    });
                }
                else if (ov === 'tree_oak') {
                    const cx = x * TILE_SIZE - camX + 16;
                    const baseY = (y + 1) * TILE_SIZE - camY;
                    drawables.push({
                        sortY: (y + 1) * TILE_SIZE - 2,
                        draw: () => {
                            // Soft ground shadow beneath lush oak canopy
                            ctx.fillStyle = 'rgba(12, 24, 18, 0.26)';
                            ctx.beginPath();
                            ctx.ellipse(cx + 3, baseY - 2, 28, 9, 0, 0, Math.PI * 2);
                            ctx.fill();
                            if (oakImg) {
                                ctx.drawImage(oakImg, Math.round(cx - 38), Math.round(baseY - 76), 76, 78);
                            }
                            else {
                                ctx.drawImage(oakFallback, Math.round(cx - 24), Math.round(baseY - 54));
                            }
                        }
                    });
                }
                else if (ov && ov.startsWith('stall_')) {
                    // Pair adjacent horizontal stall tiles (e.g. x=42,43) into one lush illustrated Market Stall!
                    const key = `${x},${y}`;
                    if (stallDrawn.has(key))
                        continue;
                    const isPair = m.overlay[y]?.[x + 1] === ov;
                    stallDrawn.add(key);
                    if (isPair)
                        stallDrawn.add(`${x + 1},${y}`);
                    const sx = x * TILE_SIZE - camX;
                    const sy = y * TILE_SIZE - camY;
                    const sw = isPair ? 76 : 42;
                    const sh = isPair ? 64 : 38;
                    drawables.push({
                        sortY: (y + 1) * TILE_SIZE,
                        draw: () => {
                            ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
                            ctx.beginPath();
                            ctx.ellipse(sx + (isPair ? 32 : 16), sy + 28, isPair ? 32 : 16, 8, 0, 0, Math.PI * 2);
                            ctx.fill();
                            if (stallImg) {
                                ctx.drawImage(stallImg, Math.round(sx - (isPair ? 6 : 5)), Math.round(sy - (isPair ? 28 : 8)), sw, sh);
                            }
                            else {
                                ctx.drawImage(this.atlas.getTile(ov, animFrame, isDusk), sx, sy);
                            }
                        }
                    });
                }
            }
        }
        // Illustrated Hero Landmarks (1887 Clock Tower, William Webb Ellis Bronze Statue, Caldecott Park Bandstand!)
        for (const prop of m.heroProps) {
            drawables.push({
                sortY: (prop.y + prop.h) * TILE_SIZE,
                draw: () => {
                    const sx = prop.x * TILE_SIZE - camX;
                    const sy = prop.y * TILE_SIZE - camY;
                    const pw = prop.w * TILE_SIZE;
                    const ph = prop.h * TILE_SIZE;
                    if (prop.kind === 'clock_tower') {
                        const img = this.sprites.get('clock_tower');
                        if (img) {
                            // Dramatic directional cast shadow across Market Place cobbles!
                            ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
                            ctx.beginPath();
                            ctx.ellipse(sx + pw / 2 + 12, sy + ph - 10, 46, 15, 0, 0, Math.PI * 2);
                            ctx.fill();
                            const drawH = 228;
                            const drawW = Math.round((img.width / img.height) * drawH);
                            const dx = Math.round(sx + (pw - drawW) / 2);
                            const dy = Math.round(sy + ph - drawH - 6);
                            ctx.drawImage(img, dx, dy, drawW, drawH);
                            if (isDusk) {
                                // Warm golden illuminated clock face glow at Dusk!
                                const gx = sx + pw / 2;
                                const gy = dy + Math.round(drawH * 0.35);
                                const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, 38);
                                grad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
                                grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
                                ctx.fillStyle = grad;
                                ctx.fillRect(gx - 40, gy - 40, 80, 80);
                            }
                            return;
                        }
                    }
                    else if (prop.kind === 'webb_ellis_statue') {
                        const img = this.sprites.get('webb_ellis_statue');
                        if (img) {
                            ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
                            ctx.beginPath();
                            ctx.ellipse(sx + pw / 2 + 5, sy + ph - 4, 26, 8, 0, 0, Math.PI * 2);
                            ctx.fill();
                            const drawH = 98;
                            const drawW = Math.round((img.width / img.height) * drawH);
                            ctx.drawImage(img, Math.round(sx + (pw - drawW) / 2), Math.round(sy + ph - drawH), drawW, drawH);
                            return;
                        }
                    }
                    else if (prop.kind === 'park_bandstand') {
                        const img = this.sprites.get('bandstand');
                        if (img) {
                            ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
                            ctx.beginPath();
                            ctx.ellipse(sx + pw / 2 + 4, sy + ph - 8, 62, 18, 0, 0, Math.PI * 2);
                            ctx.fill();
                            const drawH = 166;
                            const drawW = Math.round((img.width / img.height) * drawH);
                            ctx.drawImage(img, Math.round(sx + (pw - drawW) / 2), Math.round(sy + ph - drawH), drawW, drawH);
                            return;
                        }
                    }
                    this.atlas.drawHeroProp(ctx, prop, sx, sy, isDusk);
                }
            });
        }
        const npcs = this.runtimeNpcs[this.currentMapId] || [];
        for (const n of npcs) {
            drawables.push({
                sortY: n.py + TILE_SIZE,
                draw: () => {
                    const sp = this.atlas.getCharSprite(n.sprite, n.dir, n.moving ? n.stepFrame : 0);
                    ctx.drawImage(sp, Math.round(n.px - camX - 2), Math.round(n.py - camY - 14));
                }
            });
        }
        const pFrame = this.isMoving ? (this.stepCount % 2 === 0 ? 1 : 3) : 0;
        drawables.push({
            sortY: this.playerPy + TILE_SIZE,
            draw: () => {
                const sp = this.atlas.getCharSprite('player', this.playerDir, pFrame);
                ctx.drawImage(sp, Math.round(this.playerPx - camX - 2), Math.round(this.playerPy - camY - 14));
            }
        });
        drawables.sort((a, b) => a.sortY - b.sortY);
        for (const d of drawables)
            d.draw();
        // 6. Floating Interact Prompt Pill when facing an NPC, shopkeeper, or plaque!
        if (this.uiMode === 'play' && !this.isMoving) {
            const target = this.getInteractionTarget();
            if (target) {
                const px = Math.round(this.playerPx - camX + 16);
                const py = Math.round(this.playerPy - camY - 22 + Math.sin(this.animClock * 5) * 2);
                const label = target.kind === 'npc' ? 'SPACE: TALK' : 'SPACE: INSPECT';
                const pw = label.length * 6.5 + 14;
                ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                ctx.beginPath();
                ctx.roundRect(px - pw / 2, py - 14, pw, 16, 4);
                ctx.fill();
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.fillStyle = '#fef08a';
                ctx.font = 'bold 9px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(label, px, py - 3);
                ctx.textAlign = 'left';
            }
        }
        // 7. Ambient Outdoor Life (Chimney smoke, drifting cloud shadows, pigeons!)
        if (m.isOutdoor) {
            // Chimney smoke puffs
            for (const s of this.smokePuffs) {
                const alpha = (1 - s.age / s.maxAge) * 0.38;
                const r = 4 + (s.age / s.maxAge) * 10;
                ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
                ctx.beginPath();
                ctx.arc(s.x - camX, s.y - camY, r, 0, Math.PI * 2);
                ctx.fill();
            }
            // Drifting soft cloud shadows on bright sunny / golden days
            if (this.weather === 'day' || this.weather === 'afternoon') {
                ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
                for (let i = 0; i < 4; i++) {
                    const cx = ((this.animClock * 18 + i * 320) % (VIEW_W + 260)) - 130;
                    const cy = 70 + i * 115;
                    ctx.beginPath();
                    ctx.ellipse(cx, cy, 110, 42, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            // Gentle fluttering town pigeons (soft dove-grey body + winged silhouette so they read crisply!)
            for (const b of this.birds) {
                const bx = b.x - camX;
                const by = b.y - camY;
                if (bx < -20 || bx > VIEW_W + 20 || by < -20 || by > VIEW_H + 20)
                    continue;
                const wing = Math.sin(b.wingPhase) * 4.5;
                ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
                ctx.beginPath();
                ctx.ellipse(bx, by + 22, 5, 2, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#64748b';
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(bx - 6, by + wing);
                ctx.quadraticCurveTo(bx - 2, by - 2, bx, by);
                ctx.quadraticCurveTo(bx + 2, by - 2, bx + 6, by + wing);
                ctx.stroke();
                ctx.fillStyle = '#e2e8f0';
                ctx.beginPath();
                ctx.ellipse(bx, by, 3, 1.8, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            // Fluttering Warwickshire park & garden butterflies (day & golden afternoon!)
            if (this.weather === 'day' || this.weather === 'afternoon') {
                for (const bf of this.butterflies) {
                    const t = this.animClock * bf.speed + bf.phase;
                    const bx = bf.homeX + Math.sin(t) * 46 - camX;
                    const by = bf.homeY + Math.sin(t * 2) * 20 - camY;
                    if (bx < -16 || bx > VIEW_W + 16 || by < -16 || by > VIEW_H + 16)
                        continue;
                    const flap = 1.5 + Math.abs(Math.sin(this.animClock * 14 + bf.phase)) * 3.5;
                    ctx.fillStyle = bf.color;
                    ctx.beginPath();
                    ctx.ellipse(bx - flap * 0.65, by - 1, flap, 2.4, -0.3, 0, Math.PI * 2);
                    ctx.ellipse(bx + flap * 0.65, by - 1, flap, 2.4, 0.3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#1e293b';
                    ctx.fillRect(bx - 0.6, by - 2, 1.2, 3.6);
                }
            }
            // Dynamic Atmosphere Lighting & Weather
            if (this.weather === 'day') {
                // Delicate warm top-left English morning sunlight wash + sunlit drifting breeze motes!
                const g = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
                g.addColorStop(0, 'rgba(255, 246, 208, 0.08)');
                g.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
                g.addColorStop(1, 'rgba(22, 36, 72, 0.05)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, VIEW_W, VIEW_H);
                ctx.fillStyle = 'rgba(254, 249, 195, 0.42)';
                for (let i = 0; i < 12; i++) {
                    const mx = ((this.animClock * (10 + (i % 4) * 4) + i * 97) % (VIEW_W + 40)) - 20;
                    const my = ((Math.sin(this.animClock * 0.8 + i * 1.9) * 24 + i * 47) % VIEW_H + VIEW_H) % VIEW_H;
                    ctx.beginPath();
                    ctx.arc(mx, my, 1.3 + (i % 2) * 0.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            else if (this.weather === 'afternoon') {
                const g = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
                g.addColorStop(0, 'rgba(255, 196, 102, 0.16)');
                g.addColorStop(1, 'rgba(234, 88, 12, 0.12)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, VIEW_W, VIEW_H);
            }
            else if (this.weather === 'dusk') {
                ctx.fillStyle = 'rgba(14, 24, 58, 0.44)';
                ctx.fillRect(0, 0, VIEW_W, VIEW_H);
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (let y = startRow; y <= endRow; y++) {
                    for (let x = startCol; x <= endCol; x++) {
                        const ov = m.overlay[y][x];
                        if (ov === 'lamp_post') {
                            const gx = x * TILE_SIZE - camX + 16;
                            const gy = y * TILE_SIZE - camY + 10;
                            const grad = ctx.createRadialGradient(gx, gy, 3, gx, gy, 66);
                            grad.addColorStop(0, 'rgba(254, 224, 110, 0.48)');
                            grad.addColorStop(1, 'rgba(254, 224, 110, 0)');
                            ctx.fillStyle = grad;
                            ctx.fillRect(gx - 66, gy - 66, 132, 132);
                        }
                    }
                }
                // Pulsing warm amber halos around every British Zebra Crossing Belisha Beacon at Dusk!
                if (m.crosswalks) {
                    const pulse = 0.72 + Math.sin(this.animClock * 5.2) * 0.28;
                    for (const cw of m.crosswalks) {
                        const cx = cw.x * TILE_SIZE - camX;
                        const cy = cw.y * TILE_SIZE - camY;
                        if (cx < -120 || cx > VIEW_W + 120 || cy < -120 || cy > VIEW_H + 120)
                            continue;
                        const nx = -Math.sin(cw.angle);
                        const ny = Math.cos(cw.angle);
                        const beaconDist = (cw.widthTiles * 0.5 + 0.65) * TILE_SIZE;
                        for (const side of [-1, 1]) {
                            const bx = cx + nx * beaconDist * side;
                            const by = cy + ny * beaconDist * side - 26;
                            const grad = ctx.createRadialGradient(bx, by, 2, bx, by, 44);
                            grad.addColorStop(0, `rgba(251, 191, 36, ${(0.52 * pulse).toFixed(2)})`);
                            grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
                            ctx.fillStyle = grad;
                            ctx.fillRect(bx - 44, by - 44, 88, 88);
                        }
                    }
                }
                // Warm amber glow pools & glowing cozy house windows across shops & Warwickshire terraces at Dusk!
                if (m.buildings) {
                    for (const b of m.buildings) {
                        const gx = (b.x + b.w / 2) * TILE_SIZE - camX;
                        const gy = (b.y + b.h) * TILE_SIZE - camY - 16;
                        if (gx < -140 || gx > VIEW_W + 140 || gy < -100 || gy > VIEW_H + 100)
                            continue;
                        const rad = Math.min(130, b.w * 15);
                        const grad = ctx.createRadialGradient(gx, gy, 8, gx, gy, rad);
                        grad.addColorStop(0, b.hideSign ? 'rgba(254, 215, 110, 0.22)' : 'rgba(254, 215, 110, 0.34)');
                        grad.addColorStop(1, 'rgba(254, 215, 110, 0)');
                        ctx.fillStyle = grad;
                        ctx.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
                        if (b.hideSign) {
                            // Cozy lit cottage/terrace window glints on residential facades
                            const wx1 = gx - b.w * 7;
                            const wx2 = gx + b.w * 7;
                            const wy = gy - 26;
                            ctx.fillStyle = 'rgba(254, 240, 138, 0.36)';
                            ctx.fillRect(wx1 - 5, wy, 10, 12);
                            ctx.fillRect(wx2 - 5, wy, 10, 12);
                        }
                    }
                }
                ctx.restore();
            }
            else if (this.weather === 'drizzle') {
                ctx.fillStyle = 'rgba(24, 44, 78, 0.18)';
                ctx.fillRect(0, 0, VIEW_W, VIEW_H);
                ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                for (const r of this.rainDrops) {
                    ctx.moveTo(r.x, r.y);
                    ctx.lineTo(r.x - 5, r.y + 14);
                }
                ctx.stroke();
            }
        }
        else {
            // Cozy cinematic warm interior vignette
            const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 160, VIEW_W / 2, VIEW_H / 2, 460);
            vig.addColorStop(0, 'rgba(254, 243, 199, 0.04)');
            vig.addColorStop(1, 'rgba(6, 10, 20, 0.48)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
    }
    renderTitleScreen(ctx) {
        // Live Golden-Hour Panorama of Rugby Market Place & 1887 Clock Tower!
        const prevPx = this.playerPx;
        const prevPy = this.playerPy;
        const prevWeather = this.weather;
        this.weather = 'afternoon';
        this.playerPx = 99 * TILE_SIZE + Math.sin(this.animClock * 0.35) * 90;
        this.playerPy = 95 * TILE_SIZE;
        this.renderWorld(ctx);
        this.playerPx = prevPx;
        this.playerPy = prevPy;
        this.weather = prevWeather;
        // Rich cinematic vignette
        const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
        grad.addColorStop(0, 'rgba(12, 18, 36, 0.52)');
        grad.addColorStop(0.5, 'rgba(12, 18, 36, 0.44)');
        grad.addColorStop(1, 'rgba(8, 12, 24, 0.78)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        // Classic Pokémon Emblem Crest!
        this.drawGbaBox(ctx, 84, 38, VIEW_W - 168, 174, '#172c66', '#facc15');
        // Subtle inner blue sheen
        ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
        ctx.fillRect(92, 46, VIEW_W - 184, 62);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 36px monospace';
        ctx.fillText('POKEMON: RUGBY TOWN', VIEW_W / 2 + 3, 107);
        ctx.fillStyle = '#fde047';
        ctx.fillText('POKEMON: RUGBY TOWN', VIEW_W / 2, 104);
        // Warwickshire Ribbon
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(VIEW_W / 2 - 185, 122, 370, 28);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.strokeRect(VIEW_W / 2 - 185, 122, 370, 28);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('WARWICKSHIRE TOWN CENTRE • CV21', VIEW_W / 2, 141);
        ctx.fillStyle = '#bfdbfe';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('20 Walkable Real Shops  •  1887 Clock Tower  •  Rugby School', VIEW_W / 2, 186);
        // Bouncing Mascot Scrumling Preview!
        const bounce = Math.round(Math.abs(Math.sin(this.animClock * 4)) * 8);
        const mascot = this.atlas.getCritterSprite(CRITTER_SPECIES.scrumling);
        ctx.drawImage(mascot, 152, 248 - bounce, 96, 96);
        // Start / Continue Menu Box
        this.drawGbaBox(ctx, 276, 254, 326, this.hasSave ? 106 : 78, '#f8fafc', '#1e3a8a');
        ctx.font = 'bold 17px monospace';
        if (this.hasSave) {
            ctx.fillStyle = this.titleCursor === 0 ? '#dc2626' : '#1e293b';
            ctx.fillText(`${this.titleCursor === 0 ? '▶ ' : '  '}CONTINUE WALK`, 439, 294);
            ctx.fillStyle = this.titleCursor === 1 ? '#dc2626' : '#1e293b';
            ctx.fillText(`${this.titleCursor === 1 ? '▶ ' : '  '}NEW ADVENTURE`, 439, 334);
        }
        else {
            ctx.fillStyle = '#dc2626';
            const blink = Math.floor(this.animClock * 2.5) % 2 === 0;
            ctx.fillText(blink ? '▶ PRESS START / ENTER' : '  PRESS START / ENTER', 439, 300);
        }
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('Market Place • High St • Sheep St • Regent St • Church St • Caldecott Park', VIEW_W / 2, 466);
        ctx.textAlign = 'left';
    }
    renderDialogueBox(ctx) {
        this.drawGbaBox(ctx, 24, VIEW_H - 134, VIEW_W - 48, 114, '#fdfcf7', '#1e3a8a');
        // Speaker pill with gold border
        const badgeW = Math.min(420, this.dialogueSpeaker.length * 10 + 36);
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath();
        ctx.roundRect(38, VIEW_H - 152, badgeW, 26, 5);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(this.dialogueSpeaker, 50, VIEW_H - 134);
        const full = this.dialoguePages[this.dialogueIndex] || '';
        const shown = full.slice(0, Math.floor(this.dialogueChar));
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 16px monospace';
        this.drawWrappedText(ctx, shown, 44, VIEW_H - 96, VIEW_W - 96, 24);
        if (this.dialogueChar >= full.length && Math.floor(this.animClock * 4) % 2 === 0) {
            ctx.fillStyle = '#dc2626';
            ctx.fillText('▼', VIEW_W - 56, VIEW_H - 34);
        }
    }
    renderShopUi(ctx) {
        // Wallet badge top-left
        this.drawGbaBox(ctx, 20, 20, 236, 70, '#fdfcf7', '#1e3a8a');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(this.shopTitle.slice(0, 18), 36, 48);
        ctx.fillStyle = '#15803d';
        ctx.fillText(`WALLET: £${this.money}`, 36, 74);
        // Item list right panel
        this.drawGbaBox(ctx, 276, 20, VIEW_W - 296, 310, '#fdfcf7', '#1e3a8a');
        ctx.font = 'bold 16px monospace';
        this.shopItems.forEach((listing, i) => {
            const item = ITEMS[listing.itemId];
            const y = 62 + i * 44;
            if (i === this.shopCursor) {
                ctx.fillStyle = '#dbeafe';
                ctx.fillRect(292, y - 22, VIEW_W - 328, 36);
                ctx.fillStyle = '#dc2626';
                ctx.fillText('▶', 298, y);
            }
            // Colored pixel item icon swatch
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(320, y - 14, 16, 16);
            ctx.fillStyle = item.iconColor;
            ctx.fillRect(322, y - 12, 12, 12);
            ctx.fillStyle = '#0f172a';
            ctx.fillText(item.name, 346, y);
            ctx.fillStyle = '#15803d';
            ctx.textAlign = 'right';
            ctx.fillText(`£${listing.price}`, VIEW_W - 42, y);
            ctx.textAlign = 'left';
        });
        // Bottom description box
        const selected = this.shopItems[this.shopCursor];
        this.drawGbaBox(ctx, 20, VIEW_H - 146, VIEW_W - 40, 124, '#fdfcf7', '#1e3a8a');
        if (this.shopNoticeTimer > 0) {
            ctx.fillStyle = '#15803d';
            ctx.font = 'bold 17px monospace';
            ctx.fillText(this.shopNotice, 42, VIEW_H - 96);
        }
        else if (selected) {
            const item = ITEMS[selected.itemId];
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 15px monospace';
            this.drawWrappedText(ctx, item.description, 42, VIEW_H - 108, VIEW_W - 84, 22);
            ctx.fillStyle = '#475569';
            ctx.font = 'bold 13px monospace';
            const owned = this.inventory[item.id] || 0;
            ctx.fillText(`In Bag: ${owned}   |   [ENTER/Z] Buy   [X/ESC] Leave`, 42, VIEW_H - 38);
        }
    }
    renderPauseMenu(ctx) {
        const items = [
            'TOWN MAP (FAST TRAVEL)',
            `PASSPORT (${this.stamps.size}/${TOWN_STAMPS.length})`,
            'BAG & SOUVENIRS',
            `RUGBYDEX (${this.caughtSpecies.size}/6)`,
            `ATMOSPHERE: ${WEATHER_LABELS[this.weather]}`,
            'SAVE GAME'
        ];
        this.drawGbaBox(ctx, VIEW_W - 350, 24, 326, 306, '#fdfcf7', '#1e3a8a');
        ctx.font = 'bold 15px monospace';
        items.forEach((label, i) => {
            const y = 66 + i * 42;
            if (i === this.menuCursor) {
                ctx.fillStyle = '#dbeafe';
                ctx.fillRect(VIEW_W - 334, y - 20, 294, 34);
                ctx.fillStyle = '#dc2626';
                ctx.fillText('▶', VIEW_W - 328, y);
            }
            ctx.fillStyle = '#0f172a';
            ctx.fillText(label, VIEW_W - 304, y);
        });
        const lead = this.party[0];
        this.drawGbaBox(ctx, 24, 24, 340, 152, '#fdfcf7', '#1e3a8a');
        ctx.drawImage(this.atlas.getCritterSprite(CRITTER_SPECIES[lead.speciesId]), 34, 42, 72, 72);
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 15px monospace';
        ctx.fillText(`${lead.nickname}  Lv.${lead.level}`, 116, 60);
        this.drawHpBar(ctx, 116, 72, 224, lead.hp, lead.maxHp);
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(`HP ${lead.hp}/${lead.maxHp} • PLAQUES ${this.plaques.size}/6`, 116, 108);
        ctx.fillStyle = this.hasTurboShoes ? '#15803d' : '#b45309';
        ctx.fillText(this.hasTurboShoes ? 'TURBO BROGUES: ACTIVE' : 'TIP: Visit Sheep St Cobblers', 42, 150);
    }
    renderTownMap(ctx) {
        ctx.fillStyle = 'rgba(10, 15, 28, 0.92)';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        // Johto/Hoenn Cartographic Rugby Town Map Panel (Left)
        this.drawGbaBox(ctx, 16, 16, 434, 426, '#1e293b', '#facc15');
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('RUGBY TOWN CENTRE MAP (CV21)', 32, 44);
        const mx = 30;
        const my = 56;
        const mw = 404;
        const mh = 368;
        const ow = this.maps.overworld;
        const sx = mw / ow.width;
        const sy = mh / ow.height;
        // GOOGLE MAPS + OPENSTREETMAP CLARITY LIVE VECTOR TOWN MAP!
        ctx.save();
        ctx.beginPath();
        ctx.rect(mx, my, mw, mh);
        ctx.clip();
        // Clean Google Maps cool light-grey land base + warm sunlit cream commercial shopping core!
        ctx.fillStyle = '#f1f3f4';
        ctx.fillRect(mx, my, mw, mh);
        ctx.fillStyle = '#fef6e0';
        ctx.beginPath();
        ctx.ellipse(mx + 104 * sx, my + 102 * sy, 46 * sx, 48 * sy, -0.15, 0, Math.PI * 2);
        ctx.fill();
        // 1. Vibrant Google Maps Sage-Green Parks, Gardens & Pitches!
        if (ow.parkPolygons) {
            for (const pk of ow.parkPolygons) {
                if (pk.points.length < 3)
                    continue;
                ctx.fillStyle = pk.kind === 'pitch' ? '#a7e3b2' : '#c7ecd0';
                ctx.strokeStyle = '#86d699';
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(mx + pk.points[0][0] * sx, my + pk.points[0][1] * sy);
                for (let i = 1; i < pk.points.length; i++) {
                    ctx.lineTo(mx + pk.points[i][0] * sx, my + pk.points[i][1] * sy);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }
        // Caldecott Duck Pond & Rugby Central highlight
        ctx.fillStyle = '#93c5fd';
        ctx.fillRect(mx + 80 * sx, my + 19 * sy, 10 * sx, 7 * sy);
        ctx.fillStyle = '#dbeafe';
        ctx.fillRect(mx + 75 * sx, my + 69 * sy, 18 * sx, 14 * sy);
        // 2. Crisp Subtle 3D Google-Maps-Style Building Footprints (1,002 real Rugby buildings!)
        if (ow.osmBuildingBoxes) {
            ctx.fillStyle = '#dadce0';
            for (const [bx, by, bw, bh] of ow.osmBuildingBoxes) {
                ctx.fillRect(mx + bx * sx + 0.6, my + by * sy + 0.6, Math.max(1.5, bw * sx), Math.max(1.5, bh * sy));
            }
            ctx.fillStyle = '#e8eaed';
            for (const [bx, by, bw, bh] of ow.osmBuildingBoxes) {
                ctx.fillRect(mx + bx * sx, my + by * sy, Math.max(1.5, bw * sx), Math.max(1.5, bh * sy));
            }
        }
        // 3. Smooth Google-Maps-Style Road Hierarchy (clean casings, steel-blue/amber A-roads, crisp white streets!)
        if (ow.vectorRoads) {
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            const drawPass = (filter, stroke, widthMul) => {
                ctx.strokeStyle = stroke;
                for (const r of ow.vectorRoads) {
                    if (!filter(r.kind))
                        continue;
                    ctx.lineWidth = Math.max(1.2, r.widthTiles * widthMul);
                    ctx.beginPath();
                    ctx.moveTo(mx + r.points[0][0] * sx, my + r.points[0][1] * sy);
                    for (let i = 1; i < r.points.length; i++) {
                        ctx.lineTo(mx + r.points[i][0] * sx, my + r.points[i][1] * sy);
                    }
                    ctx.stroke();
                }
            };
            // Crisp soft-slate road casings
            drawPass((k) => k !== 'park_path', '#cbd5e1', 2.6);
            drawPass((k) => k === 'trunk' || k === 'primary', '#64748b', 2.8);
            // Park footpaths
            drawPass((k) => k === 'park_path', '#d7e8d8', 1.1);
            // Residential & tertiary streets (crisp Google white)
            drawPass((k) => k === 'residential' || k === 'tertiary', '#ffffff', 1.8);
            // Pedestrian historic cobbles (warm stone)
            drawPass((k) => k === 'pedestrian', '#f5deb3', 1.9);
            // Secondary B-roads (Evreux Way, Church St, Clifton Rd, Whitehall B5414, Bilton Rd -> soft warm gold!)
            drawPass((k) => k === 'secondary', '#fde68a', 2.1);
            // Trunk & Primary A-roads (A426/A428 -> Google Maps signature slate-blue arterial!)
            drawPass((k) => k === 'trunk' || k === 'primary', '#6b8eb5', 2.3);
        }
        // 4. All Real Circular Roundabouts at Exact Positions!
        if (ow.roundabouts) {
            for (const rb of ow.roundabouts) {
                const rcx = mx + rb.cx * sx;
                const rcy = my + rb.cy * sy;
                const rrOut = Math.max(6, rb.outerRadius * ((sx + sy) * 0.5));
                const rrIsl = Math.max(2.8, rb.islandRadius * ((sx + sy) * 0.5));
                ctx.fillStyle = rb.id === 'rb_east' ? '#fde68a' : '#6b8eb5';
                ctx.beginPath();
                ctx.arc(rcx, rcy, rrOut, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#475569';
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.fillStyle = '#86d699';
                ctx.beginPath();
                ctx.arc(rcx, rcy, rrIsl, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        // 5. Authentic UK Highway Route Shield Badges (Google Maps style: A426, A428, B5414, B4642!)
        const drawShield = (code, tx, ty, bg, fg) => {
            const lx = Math.round(mx + tx * sx);
            const ly = Math.round(my + ty * sy);
            const sw = code.length * 5.6 + 8;
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.roundRect(lx - sw / 2, ly - 6, sw, 12, 3);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = fg;
            ctx.font = 'bold 8px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(code, lx, ly + 0.5);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
        };
        drawShield('A426', 54, 86, '#15803d', '#fef08a'); // Corporation St
        drawShield('A426', 62, 198, '#15803d', '#fef08a'); // Dunchurch Rd
        drawShield('A428', 22, 138, '#15803d', '#fef08a'); // Lawford Rd
        drawShield('A428', 152, 163, '#15803d', '#fef08a'); // Hillmorton Rd
        drawShield('B5414', 211, 150, '#ca8a04', '#ffffff'); // Whitehall Rd
        drawShield('B4642', 16, 174, '#ca8a04', '#ffffff'); // Bilton Rd
        // Compass Rose (Top-right of map)
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath();
        ctx.arc(mx + mw - 22, my + 22, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('N', mx + mw - 22, my + 20);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText('▲', mx + mw - 22, my + 31);
        ctx.textAlign = 'left';
        TOWN_STAMPS.forEach((st, idx) => {
            const door = OVERWORLD_DOORS[st.id];
            if (!door)
                return;
            const px = mx + door.overworldX * sx;
            const py = my + door.overworldY * sy;
            const isSel = idx === this.subCursor;
            const visited = this.stamps.has(st.id);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(Math.round(px - (isSel ? 5 : 3.5)), Math.round(py - (isSel ? 5 : 3.5)), isSel ? 10 : 7, isSel ? 10 : 7);
            ctx.fillStyle = isSel ? '#ffffff' : visited ? '#16a34a' : '#dc2626';
            ctx.fillRect(Math.round(px - (isSel ? 3.5 : 2.5)), Math.round(py - (isSel ? 3.5 : 2.5)), isSel ? 7 : 5, isSel ? 7 : 5);
        });
        if (this.currentMapId === 'overworld' && Math.floor(this.animClock * 4) % 2 === 0) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(Math.round(mx + this.playerX * sx - 5), Math.round(my + this.playerY * sy - 5), 11, 11);
            ctx.fillStyle = '#fde047';
            ctx.fillRect(Math.round(mx + this.playerX * sx - 3.5), Math.round(my + this.playerY * sy - 3.5), 8, 8);
        }
        const drawMapLabel = (txt, tx, ty) => {
            const lx = mx + tx * sx;
            const ly = my + ty * sy;
            ctx.font = 'bold 8.5px monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
            ctx.fillText(txt, lx + 1, ly + 1);
            ctx.fillText(txt, lx - 1, ly - 1);
            ctx.fillStyle = '#1e293b';
            ctx.fillText(txt, lx, ly);
            ctx.textAlign = 'left';
        };
        drawMapLabel('CALDECOTT PARK', 100, 24);
        drawMapLabel('RUGBY CENTRAL', 82, 76);
        drawMapLabel('REGENT ST', 120, 60);
        drawMapLabel('RAILWAY TERR', 168, 66);
        drawMapLabel('CHURCH ST', 135, 104);
        drawMapLabel('CLIFTON RD', 182, 118);
        drawMapLabel('THE CLOSE', 90, 194);
        drawMapLabel('HILLMORTON RD', 148, 174);
        ctx.restore();
        // Right Directory Panel
        this.drawGbaBox(ctx, 460, 16, 292, 426, '#fdfcf7', '#1e3a8a');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 15px monospace';
        ctx.fillText('LANDMARKS (20)', 476, 46);
        const visible = 10;
        const start = Math.max(0, Math.min(TOWN_STAMPS.length - visible, this.subCursor - 4));
        for (let i = 0; i < visible; i++) {
            const idx = start + i;
            const st = TOWN_STAMPS[idx];
            if (!st)
                break;
            const y = 78 + i * 34;
            if (idx === this.subCursor) {
                ctx.fillStyle = '#dbeafe';
                ctx.fillRect(470, y - 18, 272, 28);
            }
            ctx.fillStyle = this.stamps.has(st.id) ? '#15803d' : '#dc2626';
            ctx.font = 'bold 14px monospace';
            ctx.fillText(this.stamps.has(st.id) ? '★' : '•', 476, y);
            ctx.fillStyle = '#0f172a';
            ctx.fillText(st.name, 496, y, 240);
        }
        // Footer instruction bar
        const sel = TOWN_STAMPS[this.subCursor];
        this.drawGbaBox(ctx, 16, 450, VIEW_W - 32, 48, '#fdfcf7', '#1e3a8a');
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(`${sel.name} (${sel.street})  —  [ENTER] Fast Travel   [M/ESC] Close`, 32, 479, VIEW_W - 64);
    }
    renderPassport(ctx) {
        this.drawGbaBox(ctx, 28, 28, VIEW_W - 56, VIEW_H - 56, '#fdfcf7', '#1e3a8a');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(`RUGBY TOWN PASSPORT — STAMPS ${this.stamps.size}/${TOWN_STAMPS.length} | PLAQUES ${this.plaques.size}/6`, 48, 64);
        const visible = 10;
        const start = Math.max(0, Math.min(TOWN_STAMPS.length - visible, this.subCursor - 4));
        ctx.font = 'bold 14px monospace';
        for (let i = 0; i < visible; i++) {
            const idx = start + i;
            const st = TOWN_STAMPS[idx];
            if (!st)
                break;
            const y = 104 + i * 33;
            if (idx === this.subCursor) {
                ctx.fillStyle = '#dbeafe';
                ctx.fillRect(44, y - 19, VIEW_W - 88, 28);
            }
            const done = this.stamps.has(st.id);
            ctx.fillStyle = done ? '#15803d' : '#94a3b8';
            ctx.fillText(done ? '[★]' : '[ ]', 52, y);
            ctx.fillStyle = '#0f172a';
            ctx.fillText(st.name, 102, y);
            ctx.fillStyle = '#475569';
            ctx.textAlign = 'right';
            ctx.fillText(st.street, VIEW_W - 56, y);
            ctx.textAlign = 'left';
        }
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('Visit every shop & landmark to earn £15 explorer bonuses!   [ESC] Back', 48, VIEW_H - 46);
    }
    renderBag(ctx) {
        const owned = this.getOwnedItems();
        this.drawGbaBox(ctx, 28, 28, VIEW_W - 56, VIEW_H - 56, '#fdfcf7', '#1e3a8a');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(`YOUR RUGBY BAG  •  WALLET: £${this.money}`, 48, 64);
        if (owned.length === 0) {
            ctx.fillStyle = '#475569';
            ctx.fillText('Your bag is empty! Go shopping in Rugby town centre!', 48, 128);
        }
        else {
            const visible = 8;
            const start = Math.max(0, Math.min(Math.max(0, owned.length - visible), this.subCursor - 3));
            ctx.font = 'bold 15px monospace';
            for (let i = 0; i < visible; i++) {
                const idx = start + i;
                if (!owned[idx])
                    break;
                const [itemId, qty] = owned[idx];
                const item = ITEMS[itemId];
                const y = 108 + i * 34;
                if (idx === this.subCursor) {
                    ctx.fillStyle = '#dbeafe';
                    ctx.fillRect(44, y - 19, VIEW_W - 88, 29);
                    ctx.fillStyle = '#dc2626';
                    ctx.fillText('▶', 52, y);
                }
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(76, y - 13, 14, 14);
                ctx.fillStyle = item.iconColor;
                ctx.fillRect(78, y - 11, 10, 10);
                ctx.fillStyle = '#0f172a';
                ctx.fillText(item.name, 102, y);
                ctx.textAlign = 'right';
                ctx.fillText(`x${qty}`, VIEW_W - 56, y);
                ctx.textAlign = 'left';
            }
            const [selId] = owned[this.subCursor] || owned[0];
            ctx.fillStyle = '#1e3a8a';
            ctx.fillRect(44, VIEW_H - 128, VIEW_W - 88, 2);
            ctx.fillStyle = '#334155';
            ctx.font = 'bold 14px monospace';
            this.drawWrappedText(ctx, ITEMS[selId].description, 48, VIEW_H - 98, VIEW_W - 96, 22);
        }
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('[ENTER/Z] Use food/tonic   [ESC] Back', 48, VIEW_H - 44);
    }
    renderDex(ctx) {
        const all = Object.values(CRITTER_SPECIES);
        this.drawGbaBox(ctx, 28, 28, VIEW_W - 56, VIEW_H - 56, '#fdfcf7', '#1e3a8a');
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(`WARWICKSHIRE RUGBYDEX (${this.caughtSpecies.size}/${all.length} CAUGHT)`, 48, 64);
        ctx.font = 'bold 15px monospace';
        all.forEach((sp, i) => {
            const y = 112 + i * 48;
            if (i === this.subCursor) {
                ctx.fillStyle = '#dbeafe';
                ctx.fillRect(44, y - 22, 280, 38);
                ctx.fillStyle = '#dc2626';
                ctx.fillText('▶', 50, y);
            }
            const caught = this.caughtSpecies.has(sp.id);
            const seen = this.seenSpecies.has(sp.id);
            ctx.fillStyle = caught ? '#15803d' : '#64748b';
            ctx.fillText(`#${String(sp.dexNo).padStart(2, '0')} ${seen ? sp.name : '???????'}`, 74, y);
        });
        const sel = all[this.subCursor];
        const seen = this.seenSpecies.has(sel.id);
        if (seen) {
            const spCanvas = this.atlas.getCritterSprite(sel);
            ctx.drawImage(spCanvas, 454, 84, 144, 144);
            ctx.fillStyle = '#1e3a8a';
            ctx.font = 'bold 16px monospace';
            ctx.fillText(`${sel.name}  [${sel.type}]`, 356, 258);
            ctx.fillStyle = '#334155';
            ctx.font = 'bold 14px monospace';
            this.drawWrappedText(ctx, sel.lore, 356, 290, 356, 22);
        }
        else {
            ctx.fillStyle = '#64748b';
            ctx.font = 'bold 15px monospace';
            ctx.fillText('Explore Caldecott Park tall grass!', 360, 210);
        }
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('[UP/DOWN] Browse   [ESC] Back', 48, VIEW_H - 46);
    }
    drawIllustratedBuilding(ctx, b, bx, by, bw, bh, isDusk) {
        // Ground contact shadow beneath building footprint
        ctx.fillStyle = 'rgba(12, 20, 38, 0.28)';
        ctx.beginPath();
        ctx.roundRect(bx + 6, by + bh - 12, bw + 6, 18, 6);
        ctx.fill();
        const img = this.sprites.get(b.spriteKey);
        const headroom = b.extraHeadroomPx ?? 28;
        const drawH = bh + headroom;
        const drawY = by + bh - drawH;
        if (img) {
            // Preserve gorgeous crisp illustrated proportions anchored neatly to the building's base & door!
            const natAspect = img.width / img.height;
            let drawW = bw + 8;
            let finalH = drawH;
            // For narrow tall buildings (like church or shops) keep nice readable proportions without squishing
            if (b.spriteKey === 'st_andrews_church') {
                finalH = bh + 150;
                drawW = Math.min(bw + 24, Math.round(finalH * natAspect));
            }
            else if (b.spriteKey === 'rugby_central') {
                drawW = bw;
                finalH = Math.round(drawW / natAspect);
            }
            else if (b.spriteKey === 'rugby_school') {
                drawW = bw + 12;
                finalH = Math.round(drawW / natAspect);
            }
            else if (b.spriteKey === 'art_gallery_museum') {
                drawW = bw;
                finalH = Math.min(bh + 70, Math.round(drawW / natAspect));
            }
            else if (b.spriteKey === 'house_georgian_townhouse') {
                drawW = bw + 2;
                finalH = Math.min(bh + 64, Math.round(drawW / natAspect));
            }
            else if (b.spriteKey === 'house_victorian_terrace' || b.spriteKey === 'house_edwardian_cottage') {
                drawW = bw + 4;
                finalH = Math.min(bh + 50, Math.round(drawW / natAspect));
            }
            else {
                drawW = bw + 6;
                finalH = Math.max(bh + 14, Math.min(bh + headroom + 16, Math.round(drawW / natAspect)));
            }
            const dx = Math.round(bx + (bw - drawW) / 2);
            const dy = Math.round(by + bh - finalH);
            ctx.drawImage(img, dx, dy, drawW, finalH);
            // Subtle warm glow on doorway threshold when dusk
            if (isDusk && !b.hideSign) {
                const doorPx = bx + (b.doorX - b.x) * TILE_SIZE + 16;
                const grad = ctx.createRadialGradient(doorPx, by + bh - 4, 2, doorPx, by + bh - 4, 24);
                grad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
                grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(doorPx - 26, by + bh - 28, 52, 34);
            }
        }
        else {
            ctx.fillStyle = b.signBg;
            ctx.fillRect(bx, by, bw, bh);
        }
        // Residential Warwickshire houses keep their authentic brick/stucco fronts unobstructed!
        if (b.hideSign)
            return;
        // Crisp gilded miniature Rugby shop signboard pill neatly above the front door / awning!
        const signW = Math.min(bw - 6, Math.max(88, b.name.length * 7.6 + 18));
        const doorCenterPx = bx + (b.doorX - b.x) * TILE_SIZE + 16;
        const signX = b.spriteKey === 'rugby_central'
            ? Math.round(doorCenterPx - signW / 2)
            : Math.round(bx + (bw - signW) / 2);
        const signY = b.spriteKey === 'rugby_central'
            ? Math.round(by + bh - 82)
            : b.spriteKey === 'st_andrews_church'
                ? Math.round(by + bh - 92)
                : b.spriteKey === 'rugby_school'
                    ? Math.round(by + bh - 76)
                    : Math.round(by + bh - Math.min(bh - 8, 54));
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.roundRect(signX + 2, signY + 2, signW, 18, 4);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(signX, signY, signW, 18, 4);
        ctx.fill();
        ctx.fillStyle = '#d4af37';
        ctx.beginPath();
        ctx.roundRect(signX + 1.5, signY + 1.5, signW - 3, 15, 3);
        ctx.fill();
        ctx.fillStyle = b.signBg;
        ctx.beginPath();
        ctx.roundRect(signX + 3, signY + 3, signW - 6, 12, 2);
        ctx.fill();
        ctx.fillStyle = b.signFg;
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.name, signX + signW / 2, signY + 9.5, signW - 10);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }
    renderBattle(ctx) {
        const b = this.battle;
        const lead = this.party[0];
        const leadSp = CRITTER_SPECIES[lead.speciesId];
        const enemySp = CRITTER_SPECIES[b.enemy.speciesId];
        // Gorgeous Nano Banana Warwickshire Rolling Hills + Clock Tower & St Andrew's Spire Battle Backdrop!
        const battleBg = this.sprites.get('battle_bg');
        if (battleBg) {
            ctx.drawImage(battleBg, 0, 0, VIEW_W, VIEW_H - 110);
            ctx.fillStyle = '#244d28';
            ctx.fillRect(0, VIEW_H - 110, VIEW_W, 110);
        }
        else {
            const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H - 130);
            grad.addColorStop(0, '#60a5fa');
            grad.addColorStop(0.55, '#bae6fd');
            grad.addColorStop(1, '#86efac');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
        // Soft translucent grass battle pads
        ctx.fillStyle = 'rgba(22, 101, 52, 0.32)';
        ctx.beginPath();
        ctx.ellipse(566, 224, 118, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(74, 222, 128, 0.36)';
        ctx.beginPath();
        ctx.ellipse(566, 220, 106, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(22, 101, 52, 0.32)';
        ctx.beginPath();
        ctx.ellipse(196, 356, 134, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(74, 222, 128, 0.36)';
        ctx.beginPath();
        ctx.ellipse(196, 351, 120, 27, 0, 0, Math.PI * 2);
        ctx.fill();
        // Breathing animated 144x144 crisp critter sprites!
        const breatheE = Math.round(Math.sin(this.animClock * 3.5) * 3);
        const breatheP = Math.round(Math.sin(this.animClock * 3.5 + 1.5) * 3);
        const eShake = b.shakeEnemy > 0 ? Math.sin(b.shakeEnemy * 70) * 8 : 0;
        const pShake = b.shakePlayer > 0 ? Math.sin(b.shakePlayer * 70) * 8 : 0;
        ctx.drawImage(this.atlas.getCritterSprite(enemySp), Math.round(494 + eShake), 82 + breatheE, 148, 148);
        ctx.drawImage(this.atlas.getCritterSprite(leadSp), Math.round(122 + pShake), 220 + breatheP, 148, 148);
        // Hit Spark Impact VFX!
        if (b.sparkTimer > 0) {
            const sx = b.sparkTarget === 'enemy' ? 566 : 196;
            const sy = b.sparkTarget === 'enemy' ? 156 : 292;
            ctx.fillStyle = '#fef08a';
            for (let i = 0; i < 6; i++) {
                const ang = (i * Math.PI) / 3 + this.animClock * 8;
                const dist = (0.28 - b.sparkTimer) * 140;
                ctx.fillRect(sx + Math.cos(ang) * dist - 4, sy + Math.sin(ang) * dist - 4, 8, 8);
            }
        }
        // DS-Style Enemy Status Plate
        this.drawGbaBox(ctx, 28, 32, 324, 88, '#fdfcf7', '#1e293b');
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(b.enemy.nickname, 48, 64);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#1e3a8a';
        ctx.fillText(`Lv.${b.enemy.level}`, 332, 64);
        ctx.textAlign = 'left';
        this.drawHpBar(ctx, 48, 80, 282, b.enemy.hp, b.enemy.maxHp);
        // DS-Style Player Status Plate + XP Bar
        this.drawGbaBox(ctx, VIEW_W - 356, 250, 328, 108, '#fdfcf7', '#1e293b');
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(lead.nickname, VIEW_W - 336, 282);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#1e3a8a';
        ctx.fillText(`Lv.${lead.level}`, VIEW_W - 48, 282);
        ctx.textAlign = 'left';
        this.drawHpBar(ctx, VIEW_W - 336, 296, 284, lead.hp, lead.maxHp);
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(`HP ${lead.hp}/${lead.maxHp}`, VIEW_W - 336, 336);
        // Tiny cyan XP progress bar
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(VIEW_W - 196, 326, 144, 8);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(VIEW_W - 196, 326, Math.round(144 * Math.min(1, lead.xp / 40)), 8);
        // Bottom Command / Dialogue Deck
        this.drawGbaBox(ctx, 16, VIEW_H - 134, VIEW_W - 32, 120, '#fdfcf7', '#1e3a8a');
        if (b.phase === 'intro' || b.phase === 'message') {
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 17px monospace';
            this.drawWrappedText(ctx, b.messages[b.msgIndex]?.text || '', 38, VIEW_H - 94, VIEW_W - 76, 26);
            ctx.fillStyle = '#dc2626';
            ctx.fillText('▼', VIEW_W - 48, VIEW_H - 34);
        }
        else if (b.phase === 'command') {
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 17px monospace';
            ctx.fillText(`What will ${lead.nickname} do?`, 38, VIEW_H - 86);
            ctx.fillStyle = '#475569';
            ctx.font = 'bold 14px monospace';
            const balls = (this.inventory.rugby_ball || 0) + (this.inventory.super_rugby_ball || 0);
            ctx.fillText(`Gilbert Critter Balls: ${balls}`, 38, VIEW_H - 48);
            const cmds = ['FIGHT', 'BALL', 'HEAL', 'RUN'];
            cmds.forEach((c, i) => {
                const cx = 424 + (i % 2) * 160;
                const cy = VIEW_H - 90 + Math.floor(i / 2) * 44;
                if (i === b.cursor) {
                    ctx.fillStyle = '#dbeafe';
                    ctx.fillRect(cx - 12, cy - 22, 146, 34);
                    ctx.fillStyle = '#dc2626';
                    ctx.fillText('▶', cx - 4, cy);
                }
                ctx.fillStyle = '#0f172a';
                ctx.font = 'bold 17px monospace';
                ctx.fillText(c, cx + 18, cy);
            });
        }
        else if (b.phase === 'fight') {
            const moves = [leadSp.move1, leadSp.move2];
            moves.forEach((mv, i) => {
                const cx = 48 + i * 348;
                const cy = VIEW_H - 68;
                if (i === b.cursor) {
                    ctx.fillStyle = '#dbeafe';
                    ctx.fillRect(cx - 14, cy - 24, 326, 42);
                    ctx.fillStyle = '#dc2626';
                    ctx.fillText('▶', cx - 4, cy);
                }
                ctx.fillStyle = '#0f172a';
                ctx.font = 'bold 17px monospace';
                ctx.fillText(`${mv.name}  (PWR ${mv.power})`, cx + 18, cy);
            });
        }
        if (b.flashTimer > 0) {
            ctx.fillStyle = `rgba(255,255,255,${b.flashTimer * 2})`;
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        }
    }
    renderAreaBanner(ctx) {
        const t = this.bannerTimer;
        const slide = t > 2.9 ? (3.2 - t) / 0.3 : t < 0.35 ? t / 0.35 : 1;
        const y = Math.round(-84 + slide * 100);
        this.drawGbaBox(ctx, 18, y, 420, 68, '#172c66', '#facc15');
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(this.bannerTitle, 36, y + 30);
        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(this.bannerSub, 36, y + 52);
    }
    renderToast(ctx) {
        const w = Math.min(VIEW_W - 48, this.toastText.length * 10.5 + 48);
        const x = Math.round((VIEW_W - w) / 2);
        const y = this.bannerTimer > 0 && this.uiMode === 'play' ? 96 : 18;
        this.drawGbaBox(ctx, x, y, w, 42, '#14532d', '#4ade80');
        ctx.fillStyle = '#fef9c3';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.toastText, VIEW_W / 2, y + 26, w - 24);
        ctx.textAlign = 'left';
    }
    drawGbaBox(ctx, x, y, w, h, fill, border) {
        // Drop shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        ctx.beginPath();
        ctx.roundRect(x + 4, y + 4, w, h, 8);
        ctx.fill();
        // Outer navy/ink bezel
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();
        // Accent border
        ctx.fillStyle = border;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 6);
        ctx.fill();
        // Inner panel fill
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 4);
        ctx.fill();
    }
    drawHpBar(ctx, x, y, w, hp, maxHp) {
        const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(x, y, w, 16, 4);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(x + 3, y + 3, w - 6, 10);
        ctx.fillStyle = ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#eab308' : '#ef4444';
        ctx.fillRect(x + 3, y + 3, Math.round((w - 6) * ratio), 10);
        // Glossy highlight strip on HP bar
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(x + 3, y + 3, Math.round((w - 6) * ratio), 3);
    }
    drawWrappedText(ctx, text, x, y, maxW, lineH) {
        const words = text.split(' ');
        let line = '';
        let cy = y;
        for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > maxW && line) {
                ctx.fillText(line, x, cy);
                line = word;
                cy += lineH;
            }
            else {
                line = test;
            }
        }
        if (line)
            ctx.fillText(line, x, cy);
    }
    exposeDebugApi() {
        window.__RUGBY_GAME__ = {
            startNewGame: () => this.startNewGame(),
            getState: () => ({
                uiMode: this.uiMode,
                mapId: this.currentMapId,
                x: this.playerX,
                y: this.playerY,
                dir: this.playerDir,
                zone: this.currentZoneName,
                money: this.money,
                stamps: [...this.stamps],
                plaques: [...this.plaques],
                weather: this.weather,
                mapCount: Object.keys(this.maps).length,
                doorCount: this.maps.overworld.warps.length
            }),
            teleport: (mapId, x, y, dir = 'down') => {
                if (!this.maps[mapId])
                    return false;
                this.uiMode = 'play';
                this.currentMapId = mapId;
                this.playerX = x;
                this.playerY = y;
                this.fromX = x;
                this.fromY = y;
                this.playerPx = x * TILE_SIZE;
                this.playerPy = y * TILE_SIZE;
                this.playerDir = dir;
                this.isMoving = false;
                this.fadeState = 'none';
                this.fadeAlpha = 0;
                if (this.currentMap.isOutdoor)
                    this.updateZoneCheck(true);
                else {
                    this.currentZoneName = this.currentMap.name;
                    this.showBanner(this.currentMap.name, this.currentMap.subtitle);
                }
                this.pushHud();
                return true;
            },
            setWeather: (w) => {
                this.weather = w;
                this.pushHud();
            },
            interact: () => this.interact(),
            openMap: () => this.toggleMap(),
            startWildBattle: () => this.startWildBattle()
        };
    }
}
