import { renderHeartGoldCharacter, renderSugimoriCritter } from './characterAndCritters.js';
// Hi-Bit GBA / Nintendo DS (HeartGold/SoulSilver) resolution: 32x32 crisp pixels per tile!
export const TILE_SIZE = 32;
function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return [c, ctx];
}
function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function roundRect(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}
export class PixelArtAtlas {
    tileCache = new Map();
    spriteCache = new Map();
    critterCache = new Map();
    oakTreeCanvas = null;
    getOakTree() {
        if (this.oakTreeCanvas)
            return this.oakTreeCanvas;
        // Lush 48x56 Pokémon FireRed/HeartGold style rounded layered oak tree!
        const [c, ctx] = makeCanvas(48, 56);
        // Soft elliptical ground shadow
        ctx.fillStyle = 'rgba(12, 24, 18, 0.28)';
        ctx.beginPath();
        ctx.ellipse(24, 49, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        // Sturdy gnarled bark trunk + roots
        px(ctx, 18, 36, 12, 13, '#4a2e19');
        px(ctx, 20, 36, 8, 12, '#6b4226');
        px(ctx, 21, 37, 3, 10, '#855635');
        px(ctx, 16, 46, 4, 3, '#4a2e19');
        px(ctx, 28, 46, 4, 3, '#4a2e19');
        // Deep dark foliage outline silhouette (rounded Pokémon canopy)
        const blobs = [
            // Dark outline ring
            [24, 24, 20, '#163b1e'],
            [13, 27, 11, '#163b1e'],
            [35, 27, 11, '#163b1e'],
            [24, 15, 14, '#163b1e'],
            // Shadow base canopy
            [24, 25, 18, '#1f5928'],
            [14, 27, 9, '#1f5928'],
            [34, 27, 9, '#1f5928'],
            // Mid vibrant leafy clusters
            [24, 21, 16, '#2d7d36'],
            [14, 24, 9, '#2d7d36'],
            [34, 24, 9, '#2d7d36'],
            [24, 14, 12, '#358f3d'],
            // Sunlit upper-left leaf tufts
            [19, 14, 9, '#4cb04f'],
            [29, 16, 8, '#45a349'],
            [14, 21, 6, '#4cb04f'],
            [23, 10, 7, '#64c762'],
            // Bright pixel sparkle leaves
            [18, 10, 3, '#8de07e'],
            [25, 9, 2, '#8de07e'],
            [13, 18, 2, '#78d46e']
        ];
        for (const [cx, cy, r, col] of blobs) {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
        }
        // Crisp leaf pixel texture flecks
        for (const [lx, ly, col] of [
            [15, 13, '#a4eb96'], [21, 12, '#a4eb96'], [29, 14, '#78d46e'],
            [12, 23, '#1f5928'], [24, 28, '#163b1e'], [33, 26, '#1f5928'],
            [19, 22, '#64c762'], [28, 22, '#358f3d'], [22, 31, '#1f5928']
        ]) {
            px(ctx, lx, ly, 3, 2, col);
        }
        this.oakTreeCanvas = c;
        return c;
    }
    getTile(id, animFrame = 0, isDusk = false) {
        const animated = id === 'water' || id === 'tall_grass' || id === 'grass_flower' || id === 'fountain';
        const lit = isDusk &&
            (id === 'window_shop' ||
                id === 'window_pub' ||
                id === 'window_modern' ||
                id === 'window_gothic' ||
                id === 'lamp_post');
        const frameKey = animated ? animFrame % 2 : 0;
        const key = `${id}_${frameKey}_${lit ? 1 : 0}`;
        const cached = this.tileCache.get(key);
        if (cached)
            return cached;
        const [c, ctx] = makeCanvas(TILE_SIZE, TILE_SIZE);
        this.drawTile(ctx, id, frameKey, lit);
        this.tileCache.set(key, c);
        return c;
    }
    drawTile(ctx, id, frame, lit) {
        switch (id) {
            case 'void':
                px(ctx, 0, 0, 32, 32, '#111622');
                break;
            case 'grass':
                px(ctx, 0, 0, 32, 32, '#5cb85c');
                // Soft natural Pokémon meadow texture
                px(ctx, 4, 6, 4, 2, '#4ea64e');
                px(ctx, 6, 4, 2, 2, '#70cc6b');
                px(ctx, 20, 10, 4, 2, '#6ec969');
                px(ctx, 22, 12, 2, 2, '#4ea64e');
                px(ctx, 10, 22, 4, 2, '#4ea64e');
                px(ctx, 12, 20, 2, 2, '#70cc6b');
                px(ctx, 25, 25, 3, 2, '#70cc6b');
                break;
            case 'grass_flower': {
                this.drawTile(ctx, 'grass', 0, false);
                const ox = frame === 0 ? 0 : 1;
                const flowers = [
                    [7 + ox, 8, '#f43f5e', '#fef08a'],
                    [22 - ox, 12, '#ffffff', '#facc15'],
                    [11 + ox, 23, '#fb923c', '#fef9c3'],
                    [24 - ox, 24, '#e879f9', '#ffffff']
                ];
                for (const [fx, fy, petal, center] of flowers) {
                    px(ctx, fx, fy + 4, 2, 3, '#2d7d36');
                    px(ctx, fx - 2, fy, 2, 2, petal);
                    px(ctx, fx + 2, fy, 2, 2, petal);
                    px(ctx, fx, fy - 2, 2, 2, petal);
                    px(ctx, fx, fy + 2, 2, 2, petal);
                    px(ctx, fx, fy, 2, 2, center);
                }
                break;
            }
            case 'tall_grass': {
                px(ctx, 0, 0, 32, 32, '#469943');
                const sway = frame === 0 ? 0 : 2;
                for (let row = 0; row < 2; row++) {
                    const baseY = row * 15 + 14;
                    for (let x = 2; x < 30; x += 6) {
                        px(ctx, x + sway, baseY - 11, 2, 12, '#1f5922');
                        px(ctx, x + 1 + sway, baseY - 12, 3, 11, '#317d31');
                        px(ctx, x + 2 + sway, baseY - 10, 2, 7, '#64c95d');
                        px(ctx, x + 3, baseY - 4, 2, 5, '#194a1c');
                    }
                }
                break;
            }
            case 'pitch_grass':
                px(ctx, 0, 0, 32, 32, '#44a848');
                px(ctx, 0, 0, 16, 32, '#4fb853');
                px(ctx, 5, 10, 3, 1, '#5ec761');
                px(ctx, 22, 22, 3, 1, '#3c9640');
                break;
            case 'pitch_line_h':
                this.drawTile(ctx, 'pitch_grass', 0, false);
                px(ctx, 0, 14, 32, 4, '#f8fafc');
                px(ctx, 0, 18, 32, 1, 'rgba(0,0,0,0.12)');
                break;
            case 'pitch_line_v':
                this.drawTile(ctx, 'pitch_grass', 0, false);
                px(ctx, 14, 0, 4, 32, '#f8fafc');
                break;
            case 'pitch_center':
                this.drawTile(ctx, 'pitch_grass', 0, false);
                px(ctx, 14, 0, 4, 32, '#f8fafc');
                ctx.strokeStyle = '#f8fafc';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(16, 16, 10, 0, Math.PI * 2);
                ctx.stroke();
                break;
            case 'cobble': {
                // Refined subtle Warwickshire grey-beige granite setts (NO harsh stripes!)
                px(ctx, 0, 0, 32, 32, '#9e9a92');
                const cols = ['#aba79e', '#a39f97', '#b3afa6', '#9a968e'];
                for (let r = 0; r < 4; r++) {
                    const y = r * 8;
                    const off = (r % 2) * 5;
                    for (let c = 0; c < 4; c++) {
                        const x = (c * 8 + off) % 32;
                        const col = cols[(r * 3 + c) % cols.length];
                        px(ctx, x, y, 7, 7, col);
                        px(ctx, x, y, 7, 1, '#c0bcb3');
                        px(ctx, x, y + 6, 7, 1, '#827e76');
                        px(ctx, x + 7, y, 1, 8, '#827e76');
                    }
                }
                break;
            }
            case 'cobble_warm': {
                // Warm sandy Cotswold/Warwickshire limestone market flagstones (clean, calm, authentic!)
                px(ctx, 0, 0, 32, 32, '#cbb99e');
                const tones = ['#d7c7ae', '#d0bea4', '#ddceb7', '#c8b69b'];
                const rects = [
                    [0, 0, 15, 10, 0], [16, 0, 16, 10, 1],
                    [0, 11, 10, 10, 2], [11, 11, 13, 10, 3], [25, 11, 7, 10, 0],
                    [0, 22, 18, 10, 1], [19, 22, 13, 10, 2]
                ];
                for (const [rx, ry, rw, rh, ti] of rects) {
                    px(ctx, rx, ry, rw, rh, tones[ti]);
                    px(ctx, rx, ry, rw, 1, '#e6dac6');
                    px(ctx, rx, ry + rh - 1, rw, 1, '#b09d82');
                    px(ctx, rx + rw - 1, ry, 1, rh, '#b09d82');
                }
                break;
            }
            case 'pavement':
                // Clean British Yorkstone pedestrian paving slabs
                px(ctx, 0, 0, 32, 32, '#c8c4bc');
                px(ctx, 1, 1, 14, 14, '#d4d0c8');
                px(ctx, 17, 1, 14, 14, '#cfcbc3');
                px(ctx, 1, 17, 14, 14, '#cfcbc3');
                px(ctx, 17, 17, 14, 14, '#d6d2ca');
                px(ctx, 1, 1, 14, 1, '#e3e0d8');
                px(ctx, 17, 1, 14, 1, '#e0ddd5');
                px(ctx, 1, 17, 14, 1, '#e0ddd5');
                px(ctx, 17, 17, 14, 1, '#e3e0d8');
                break;
            case 'asphalt':
                px(ctx, 0, 0, 32, 32, '#3d434f');
                px(ctx, 5, 7, 2, 2, '#4a5160');
                px(ctx, 21, 13, 2, 2, '#333842');
                px(ctx, 12, 24, 2, 2, '#4a5160');
                px(ctx, 26, 27, 2, 1, '#333842');
                break;
            case 'asphalt_dash_h':
                this.drawTile(ctx, 'asphalt', 0, false);
                px(ctx, 4, 14, 20, 4, '#e2e8f0');
                px(ctx, 4, 17, 20, 1, '#94a3b8');
                break;
            case 'asphalt_dash_v':
                this.drawTile(ctx, 'asphalt', 0, false);
                px(ctx, 14, 4, 4, 20, '#e2e8f0');
                px(ctx, 17, 4, 1, 20, '#94a3b8');
                break;
            case 'zebra_h':
                this.drawTile(ctx, 'asphalt', 0, false);
                px(ctx, 2, 3, 28, 6, '#f1f5f9');
                px(ctx, 2, 13, 28, 6, '#f1f5f9');
                px(ctx, 2, 23, 28, 6, '#f1f5f9');
                break;
            case 'zebra_v':
                this.drawTile(ctx, 'asphalt', 0, false);
                px(ctx, 3, 2, 6, 28, '#f1f5f9');
                px(ctx, 13, 2, 6, 28, '#f1f5f9');
                px(ctx, 23, 2, 6, 28, '#f1f5f9');
                break;
            case 'water': {
                px(ctx, 0, 0, 32, 32, '#2e8bc9');
                px(ctx, 0, 0, 32, 4, '#2576ad');
                const shift = frame === 0 ? 0 : 5;
                px(ctx, 4 + shift, 8, 12, 2, '#7dd3fc');
                px(ctx, 14 - shift, 18, 11, 2, '#bae6fd');
                px(ctx, 6 + shift, 26, 9, 2, '#7dd3fc');
                px(ctx, 22, 10, 4, 1, '#e0f2fe');
                break;
            }
            case 'hedge':
                px(ctx, 0, 0, 32, 32, '#1a4a20');
                roundRect(ctx, 1, 2, 30, 26, 5, '#276b2e');
                roundRect(ctx, 3, 3, 26, 17, 4, '#388e3c');
                px(ctx, 6, 5, 8, 4, '#54b357');
                px(ctx, 18, 7, 7, 4, '#54b357');
                px(ctx, 0, 28, 32, 4, '#143818');
                break;
            case 'fence_iron':
                this.drawTile(ctx, 'grass', 0, false);
                px(ctx, 0, 26, 32, 4, 'rgba(0,0,0,0.2)');
                px(ctx, 0, 9, 32, 3, '#1e293b');
                px(ctx, 0, 22, 32, 3, '#1e293b');
                for (let x = 3; x < 32; x += 7) {
                    px(ctx, x, 4, 3, 25, '#334155');
                    px(ctx, x + 1, 4, 1, 25, '#475569');
                    px(ctx, x, 1, 3, 3, '#eab308'); // Victorian spearhead finial
                }
                break;
            case 'brick_red':
                px(ctx, 0, 0, 32, 32, '#8f3f32');
                for (let y = 0; y < 32; y += 8) {
                    px(ctx, 0, y + 7, 32, 1, '#6b2c22');
                    const off = y % 16 === 0 ? 0 : 8;
                    for (let x = off - 16; x < 32; x += 16) {
                        const bx = Math.max(0, x);
                        const bw = Math.min(32, x + 15) - bx;
                        if (bw > 0) {
                            px(ctx, bx, y, bw, 7, (x + y) % 32 === 0 ? '#ad5040' : '#a14839');
                            px(ctx, bx, y, bw, 1, '#bf6554');
                        }
                    }
                }
                break;
            case 'brick_cream':
                px(ctx, 0, 0, 32, 32, '#e3d6be');
                px(ctx, 0, 15, 32, 1, '#c4b497');
                px(ctx, 0, 31, 32, 1, '#b0a082');
                px(ctx, 15, 0, 1, 16, '#c4b497');
                px(ctx, 31, 16, 1, 16, '#c4b497');
                px(ctx, 1, 1, 13, 2, '#efe5d1');
                px(ctx, 17, 17, 13, 2, '#efe5d1');
                break;
            case 'brick_stone':
                px(ctx, 0, 0, 32, 32, '#8b939c');
                for (const [rx, ry, rw, rh, c] of [
                    [0, 0, 15, 10, '#9ba3ad'], [16, 0, 16, 10, '#8f97a1'],
                    [0, 11, 10, 10, '#949ca6'], [11, 11, 21, 10, '#a3abb5'],
                    [0, 22, 19, 10, '#8d959e'], [20, 22, 12, 10, '#9ba3ad']
                ]) {
                    px(ctx, rx, ry, rw, rh, c);
                    px(ctx, rx, ry, rw, 1, '#b5bdc7');
                    px(ctx, rx, ry + rh - 1, rw, 1, '#687078');
                }
                break;
            case 'brick_tudor':
                px(ctx, 0, 0, 32, 32, '#f2eadb');
                px(ctx, 0, 0, 32, 4, '#362217');
                px(ctx, 0, 28, 32, 4, '#362217');
                px(ctx, 0, 0, 4, 32, '#362217');
                px(ctx, 28, 0, 4, 32, '#362217');
                px(ctx, 14, 0, 4, 32, '#362217');
                px(ctx, 4, 14, 24, 3, '#472e20');
                // Diagonal timber brace accent
                ctx.strokeStyle = '#472e20';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(4, 28);
                ctx.lineTo(14, 17);
                ctx.moveTo(28, 28);
                ctx.lineTo(18, 17);
                ctx.stroke();
                break;
            case 'mall_glass':
                px(ctx, 0, 0, 32, 32, '#385169');
                px(ctx, 2, 2, 13, 28, '#6fa9cc');
                px(ctx, 17, 2, 13, 28, '#6fa9cc');
                // Diagonal sunlit glass reflections
                px(ctx, 3, 3, 4, 18, '#a8dbf5');
                px(ctx, 8, 3, 2, 10, '#d8f1fc');
                px(ctx, 18, 3, 4, 18, '#a8dbf5');
                px(ctx, 23, 3, 2, 10, '#d8f1fc');
                px(ctx, 0, 15, 32, 3, '#2b3f52');
                break;
            case 'roof_slate':
            case 'roof_terra':
            case 'roof_blue':
            case 'roof_green':
            case 'roof_gold':
            case 'roof_purple': {
                const pal = {
                    roof_slate: ['#455063', '#5c6982', '#2d3542'],
                    roof_terra: ['#b54938', '#d4634e', '#802e20'],
                    roof_blue: ['#28568a', '#3f76b3', '#1a3b61'],
                    roof_green: ['#246648', '#388a64', '#164530'],
                    roof_gold: ['#ab7522', '#cf983c', '#754d11'],
                    roof_purple: ['#5f3675', '#7e4e99', '#3f2052']
                };
                const [mid, hi, sh] = pal[id];
                px(ctx, 0, 0, 32, 32, mid);
                for (let y = 0; y < 32; y += 8) {
                    px(ctx, 0, y, 32, 2, hi);
                    px(ctx, 0, y + 6, 32, 2, sh);
                    const off = (y / 8) % 2 === 0 ? 0 : 8;
                    for (let x = off; x < 32; x += 16) {
                        px(ctx, x, y, 1, 8, sh);
                    }
                }
                break;
            }
            case 'roof_glass':
                px(ctx, 0, 0, 32, 32, '#5a94bd');
                px(ctx, 2, 2, 28, 28, '#87c3e8');
                px(ctx, 4, 4, 8, 5, '#d6f0fc');
                px(ctx, 18, 18, 8, 5, '#c0e5f7');
                px(ctx, 0, 15, 32, 2, '#3a6280');
                px(ctx, 15, 0, 2, 32, '#3a6280');
                break;
            case 'window_shop':
                this.drawTile(ctx, 'brick_red', 0, false);
                px(ctx, 2, 3, 28, 25, '#2b1e17');
                px(ctx, 4, 5, 24, 19, lit ? '#fde68a' : '#7ac3de');
                if (!lit) {
                    // Display goods silhouettes inside the window!
                    px(ctx, 6, 15, 5, 8, '#3b5978');
                    px(ctx, 13, 17, 5, 6, '#507294');
                    px(ctx, 20, 14, 5, 9, '#3b5978');
                    px(ctx, 5, 6, 5, 11, '#cdeffc'); // crisp glass reflection
                    px(ctx, 11, 6, 2, 6, '#e8f8ff');
                }
                else {
                    px(ctx, 6, 7, 20, 14, '#fef3c7');
                    px(ctx, 8, 16, 4, 6, '#d97706');
                    px(ctx, 16, 15, 6, 7, '#b45309');
                }
                // Wooden sill + flower box!
                px(ctx, 1, 24, 30, 4, '#59371e');
                px(ctx, 4, 21, 24, 3, '#2d8a3c');
                px(ctx, 6, 21, 3, 2, '#f43f5e');
                px(ctx, 14, 21, 3, 2, '#facc15');
                px(ctx, 22, 21, 3, 2, '#f472b6');
                break;
            case 'window_pub':
                this.drawTile(ctx, 'brick_tudor', 0, false);
                px(ctx, 4, 4, 24, 22, '#24160e');
                px(ctx, 6, 6, 20, 18, lit ? '#fbbf24' : '#bf9456');
                if (lit)
                    px(ctx, 8, 8, 16, 14, '#fde68a');
                // Leaded mullion panes
                px(ctx, 15, 6, 2, 18, '#24160e');
                px(ctx, 6, 14, 20, 2, '#24160e');
                px(ctx, 3, 25, 26, 3, '#3b2416');
                break;
            case 'window_gothic':
                this.drawTile(ctx, 'brick_stone', 0, false);
                roundRect(ctx, 7, 3, 18, 25, 8, '#1e293b');
                roundRect(ctx, 9, 5, 14, 21, 6, lit ? '#f59e0b' : '#4338ca');
                px(ctx, 11, 8, 10, 7, lit ? '#fef08a' : '#ec4899');
                px(ctx, 11, 16, 10, 8, lit ? '#fb7185' : '#38bdf8');
                px(ctx, 15, 5, 2, 21, '#1e293b');
                px(ctx, 9, 15, 14, 2, '#1e293b');
                break;
            case 'window_modern':
                this.drawTile(ctx, 'brick_cream', 0, false);
                px(ctx, 2, 4, 28, 22, '#1e293b');
                px(ctx, 4, 6, 24, 18, lit ? '#fef08a' : '#65a6cc');
                px(ctx, 6, 8, 7, 10, lit ? '#ffffff' : '#c2e8fc');
                px(ctx, 15, 6, 2, 18, '#334155');
                break;
            case 'awning_red':
            case 'awning_blue':
            case 'awning_green':
            case 'awning_gold':
            case 'awning_purple':
            case 'awning_teal': {
                const colMap = {
                    awning_red: ['#d63838', '#f8fafc', '#991b1b'],
                    awning_blue: ['#2563eb', '#f8fafc', '#1e40af'],
                    awning_green: ['#15803d', '#fef9c3', '#14532d'],
                    awning_gold: ['#d97706', '#fef3c7', '#92400e'],
                    awning_purple: ['#7e22ce', '#f3e8ff', '#581c87'],
                    awning_teal: ['#0f766e', '#ecfeff', '#115e59']
                };
                const [c1, c2, dark] = colMap[id];
                this.drawTile(ctx, 'brick_red', 0, false);
                // Sloped scalloped striped boutique awning!
                for (let x = 0; x < 32; x += 8) {
                    px(ctx, x, 7, 4, 18, c1);
                    px(ctx, x + 4, 7, 4, 18, c2);
                    // Scallop trim
                    px(ctx, x, 24, 4, 3, dark);
                    px(ctx, x + 4, 24, 4, 3, '#cbd5e1');
                }
                px(ctx, 0, 6, 32, 2, dark);
                px(ctx, 0, 27, 32, 5, 'rgba(0,0,0,0.28)');
                break;
            }
            case 'door_wood':
                this.drawTile(ctx, 'brick_red', 0, false);
                px(ctx, 4, 2, 24, 30, '#26170e');
                px(ctx, 6, 4, 20, 28, '#7a4926');
                px(ctx, 8, 6, 16, 11, '#fef08a'); // warm welcoming interior glass!
                px(ctx, 15, 6, 2, 11, '#5e361a');
                px(ctx, 8, 19, 16, 11, '#63391b');
                px(ctx, 21, 20, 3, 3, '#facc15'); // brass handle
                px(ctx, 4, 30, 24, 2, '#cbd5e1'); // stone threshold step
                break;
            case 'door_glass':
                this.drawTile(ctx, 'mall_glass', 0, false);
                px(ctx, 2, 2, 28, 30, '#1e293b');
                px(ctx, 4, 4, 11, 26, '#bae6fd');
                px(ctx, 17, 4, 11, 26, '#bae6fd');
                px(ctx, 5, 5, 4, 16, '#e0f2fe');
                px(ctx, 18, 5, 4, 16, '#e0f2fe');
                px(ctx, 13, 15, 2, 6, '#f8fafc');
                px(ctx, 17, 15, 2, 6, '#f8fafc');
                px(ctx, 2, 30, 28, 2, '#94a3b8');
                break;
            case 'door_arch':
                this.drawTile(ctx, 'brick_stone', 0, false);
                roundRect(ctx, 4, 3, 24, 29, 10, '#241c17');
                roundRect(ctx, 6, 5, 20, 27, 8, '#593c26');
                px(ctx, 15, 5, 2, 27, '#362315');
                px(ctx, 11, 18, 2, 4, '#facc15');
                px(ctx, 19, 18, 2, 4, '#facc15');
                px(ctx, 4, 30, 24, 2, '#cbd5e1');
                break;
            case 'door_pub':
                this.drawTile(ctx, 'brick_tudor', 0, false);
                px(ctx, 4, 2, 24, 30, '#1c110a');
                px(ctx, 6, 4, 20, 28, '#6e1d20');
                px(ctx, 8, 6, 16, 10, '#fbbf24');
                px(ctx, 10, 8, 12, 6, '#fef08a');
                px(ctx, 20, 20, 3, 3, '#fde047');
                px(ctx, 4, 30, 24, 2, '#cbd5e1');
                break;
            case 'mat_exit':
                px(ctx, 0, 0, 32, 32, '#8c6645');
                roundRect(ctx, 2, 6, 28, 21, 3, '#991b1b');
                roundRect(ctx, 4, 8, 24, 17, 2, '#dc2626');
                px(ctx, 8, 11, 16, 11, '#fca5a5');
                px(ctx, 10, 13, 12, 7, '#b91c1c');
                // Little downward exit chevron woven into mat
                px(ctx, 13, 15, 6, 2, '#fef08a');
                px(ctx, 15, 17, 2, 2, '#fef08a');
                break;
            case 'floor_wood':
                px(ctx, 0, 0, 32, 32, '#c99761');
                for (let y = 0; y < 32; y += 8) {
                    px(ctx, 0, y + 7, 32, 1, '#a37340');
                    px(ctx, 0, y, 32, 1, '#d9ab75');
                }
                px(ctx, 12, 0, 1, 8, '#a37340');
                px(ctx, 24, 8, 1, 8, '#a37340');
                px(ctx, 8, 16, 1, 8, '#a37340');
                px(ctx, 20, 24, 1, 8, '#a37340');
                break;
            case 'floor_tile':
                px(ctx, 0, 0, 32, 32, '#e2e8f0');
                px(ctx, 0, 0, 16, 16, '#f8fafc');
                px(ctx, 16, 16, 16, 16, '#f8fafc');
                px(ctx, 0, 15, 32, 1, '#cbd5e1');
                px(ctx, 15, 0, 1, 32, '#cbd5e1');
                break;
            case 'floor_cafe':
                px(ctx, 0, 0, 32, 32, '#f5ecd9');
                px(ctx, 0, 0, 16, 16, '#d9be94');
                px(ctx, 16, 16, 16, 16, '#d9be94');
                px(ctx, 0, 31, 32, 1, '#c4a678');
                break;
            case 'floor_mall':
                px(ctx, 0, 0, 32, 32, '#e8e3d8');
                px(ctx, 1, 1, 30, 30, '#f5f2ea');
                px(ctx, 4, 4, 7, 3, '#ffffff');
                px(ctx, 19, 20, 5, 2, '#ffffff');
                break;
            case 'floor_carpet_red':
                px(ctx, 0, 0, 32, 32, '#82222a');
                px(ctx, 5, 5, 6, 6, '#a3333c');
                px(ctx, 21, 21, 6, 6, '#a3333c');
                px(ctx, 22, 6, 4, 4, '#d49a4a');
                px(ctx, 6, 22, 4, 4, '#d49a4a');
                break;
            case 'floor_carpet_blue':
                px(ctx, 0, 0, 32, 32, '#24426e');
                px(ctx, 6, 6, 5, 5, '#355c94');
                px(ctx, 21, 21, 5, 5, '#355c94');
                px(ctx, 22, 7, 3, 3, '#4f7bb8');
                break;
            case 'floor_stone':
                px(ctx, 0, 0, 32, 32, '#9ca3af');
                px(ctx, 1, 1, 30, 14, '#aeb6bf');
                px(ctx, 1, 17, 14, 14, '#a6aeb8');
                px(ctx, 17, 17, 14, 14, '#b6bec7');
                break;
            case 'floor_gallery':
                px(ctx, 0, 0, 32, 32, '#e3ddd0');
                px(ctx, 0, 15, 32, 1, '#cec6b6');
                px(ctx, 0, 31, 32, 1, '#cec6b6');
                px(ctx, 3, 3, 6, 2, '#efeae0');
                break;
            case 'floor_theatre':
                px(ctx, 0, 0, 32, 32, '#5c1220');
                px(ctx, 4, 4, 8, 2, '#851b2e');
                px(ctx, 20, 20, 8, 2, '#851b2e');
                break;
            case 'wall_int_cream':
                px(ctx, 0, 0, 32, 32, '#f5ecdb');
                px(ctx, 0, 22, 32, 10, '#bd9f73');
                px(ctx, 0, 21, 32, 2, '#8c6f47');
                px(ctx, 0, 0, 32, 2, '#d4c3a5');
                break;
            case 'wall_int_wood':
                px(ctx, 0, 0, 32, 32, '#6b4123');
                for (let x = 0; x < 32; x += 8) {
                    px(ctx, x, 0, 2, 32, '#4a2b14');
                    px(ctx, x + 2, 0, 1, 32, '#82522f');
                }
                px(ctx, 0, 26, 32, 6, '#381e0d');
                break;
            case 'wall_int_brick':
                this.drawTile(ctx, 'brick_red', 0, false);
                px(ctx, 0, 26, 32, 6, '#4a2018');
                break;
            case 'wall_int_stone':
                this.drawTile(ctx, 'brick_stone', 0, false);
                px(ctx, 0, 26, 32, 6, '#4b525c');
                break;
            case 'wall_int_blue':
                px(ctx, 0, 0, 32, 32, '#365885');
                px(ctx, 0, 23, 32, 9, '#213857');
                px(ctx, 0, 21, 32, 2, '#e2e8f0');
                break;
            case 'wall_int_green':
                px(ctx, 0, 0, 32, 32, '#35694d');
                px(ctx, 0, 23, 32, 9, '#1f422f');
                px(ctx, 0, 21, 32, 2, '#d9c398');
                break;
            case 'wall_int_velvet':
                px(ctx, 0, 0, 32, 32, '#591222');
                px(ctx, 0, 23, 32, 9, '#360812');
                px(ctx, 0, 21, 32, 2, '#eab308');
                break;
            case 'counter_wood':
                px(ctx, 0, 2, 32, 30, '#784925');
                px(ctx, 0, 2, 32, 10, '#cf9459');
                px(ctx, 0, 2, 32, 2, '#e8b67d');
                px(ctx, 0, 12, 32, 3, '#4f2e15');
                px(ctx, 4, 17, 24, 11, '#633a1b');
                break;
            case 'counter_bar':
                px(ctx, 0, 2, 32, 30, '#4a2215');
                px(ctx, 0, 2, 32, 10, '#8f4426');
                px(ctx, 0, 2, 32, 2, '#b35c39');
                // Gleaming brass pub beer pumps!
                px(ctx, 6, 3, 4, 7, '#eab308');
                px(ctx, 7, 1, 2, 3, '#f8fafc');
                px(ctx, 20, 3, 4, 7, '#eab308');
                px(ctx, 21, 1, 2, 3, '#dc2626');
                px(ctx, 0, 27, 32, 3, '#d4af37'); // brass foot rail
                break;
            case 'counter_cafe':
                px(ctx, 0, 2, 32, 30, '#543c2e');
                px(ctx, 0, 2, 32, 12, '#f5ebd8');
                // Stainless espresso machine + pastry cloche dome!
                px(ctx, 3, 3, 11, 9, '#64748b');
                px(ctx, 5, 4, 7, 4, '#cbd5e1');
                px(ctx, 6, 9, 4, 2, '#1e293b');
                roundRect(ctx, 18, 4, 11, 8, 4, '#bae6fd');
                px(ctx, 20, 7, 7, 4, '#f59e0b'); // golden croissants inside dome
                break;
            case 'counter_glass':
                px(ctx, 0, 2, 32, 30, '#475569');
                px(ctx, 2, 3, 28, 14, '#bae6fd');
                px(ctx, 4, 5, 7, 5, '#e0f2fe');
                px(ctx, 6, 8, 6, 6, '#f43f5e');
                px(ctx, 18, 8, 7, 6, '#facc15');
                px(ctx, 2, 18, 28, 12, '#64748b');
                break;
            case 'shelf_books': {
                px(ctx, 0, 0, 32, 32, '#5c361a');
                px(ctx, 2, 2, 28, 12, '#331c0b');
                px(ctx, 2, 17, 28, 12, '#331c0b');
                const cols = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#06b6d4'];
                for (let i = 0; i < 7; i++) {
                    px(ctx, 3 + i * 4, 4, 3, 10, cols[i]);
                    px(ctx, 3 + i * 4, 4, 1, 10, 'rgba(255,255,255,0.25)');
                    px(ctx, 3 + i * 4, 19, 3, 10, cols[(i + 3) % cols.length]);
                }
                break;
            }
            case 'shelf_goods':
                px(ctx, 0, 0, 32, 32, '#cbd5e1');
                px(ctx, 2, 2, 28, 12, '#475569');
                px(ctx, 2, 17, 28, 12, '#475569');
                px(ctx, 4, 5, 6, 9, '#38bdf8');
                px(ctx, 12, 4, 6, 10, '#fb7185');
                px(ctx, 20, 6, 8, 8, '#4ade80');
                px(ctx, 4, 20, 7, 9, '#facc15');
                px(ctx, 13, 19, 6, 10, '#c084fc');
                px(ctx, 21, 20, 7, 9, '#fb923c');
                break;
            case 'shelf_bottles':
                px(ctx, 0, 0, 32, 32, '#452412');
                px(ctx, 2, 2, 28, 12, '#211007');
                px(ctx, 2, 17, 28, 12, '#211007');
                for (let i = 0; i < 5; i++) {
                    px(ctx, 4 + i * 5, 5, 3, 9, i % 2 === 0 ? '#22c55e' : '#f59e0b');
                    px(ctx, 5 + i * 5, 3, 1, 2, '#e2e8f0');
                    px(ctx, 4 + i * 5, 20, 3, 9, i % 2 === 0 ? '#ef4444' : '#38bdf8');
                }
                break;
            case 'shelf_games':
                px(ctx, 0, 0, 32, 32, '#1e293b');
                px(ctx, 2, 2, 28, 12, '#0f172a');
                px(ctx, 2, 17, 28, 12, '#0f172a');
                for (let i = 0; i < 6; i++) {
                    px(ctx, 3 + i * 4, 4, 3, 10, i % 2 === 0 ? '#ef4444' : '#6366f1');
                    px(ctx, 3 + i * 4, 19, 3, 10, i % 2 === 0 ? '#10b981' : '#f43f5e');
                }
                break;
            case 'shelf_plants':
                px(ctx, 0, 0, 32, 32, '#a88262');
                px(ctx, 4, 16, 10, 12, '#c26d3a');
                px(ctx, 18, 16, 10, 12, '#c26d3a');
                roundRect(ctx, 3, 4, 12, 13, 5, '#16a34a');
                roundRect(ctx, 17, 5, 12, 12, 5, '#22c55e');
                px(ctx, 6, 5, 5, 4, '#86efac');
                px(ctx, 20, 6, 5, 4, '#86efac');
                break;
            case 'table_wood':
                px(ctx, 3, 25, 26, 6, 'rgba(0,0,0,0.2)');
                roundRect(ctx, 2, 4, 28, 20, 3, '#7a4824');
                roundRect(ctx, 4, 6, 24, 15, 2, '#b57643');
                px(ctx, 5, 24, 4, 7, '#4d2b13');
                px(ctx, 23, 24, 4, 7, '#4d2b13');
                break;
            case 'table_cafe':
                px(ctx, 6, 26, 20, 5, 'rgba(0,0,0,0.18)');
                roundRect(ctx, 4, 4, 24, 19, 6, '#f8fafc');
                roundRect(ctx, 6, 6, 20, 15, 5, '#e2e8f0');
                // Coffee mug + saucer
                px(ctx, 12, 10, 8, 6, '#92400e');
                px(ctx, 13, 11, 6, 4, '#d97706');
                px(ctx, 14, 23, 4, 8, '#334155');
                break;
            case 'chair_red':
                roundRect(ctx, 4, 4, 24, 22, 4, '#881337');
                roundRect(ctx, 6, 6, 20, 13, 3, '#e11d48');
                px(ctx, 4, 22, 24, 6, '#4c0519');
                break;
            case 'pew_wood':
                px(ctx, 0, 7, 32, 19, '#694022');
                px(ctx, 0, 7, 32, 5, '#8c5a35');
                px(ctx, 0, 22, 32, 4, '#422612');
                break;
            case 'stage_wood':
                px(ctx, 0, 0, 32, 32, '#9c6334');
                px(ctx, 0, 0, 32, 3, '#c7884e');
                px(ctx, 0, 28, 32, 4, '#542e12');
                break;
            case 'rug_red':
                px(ctx, 0, 0, 32, 32, '#991b1b');
                px(ctx, 2, 2, 28, 28, '#dc2626');
                px(ctx, 6, 6, 20, 20, '#facc15');
                px(ctx, 8, 8, 16, 16, '#b91c1c');
                break;
            case 'rug_gold':
                px(ctx, 0, 0, 32, 32, '#a16207');
                px(ctx, 3, 3, 26, 26, '#eab308');
                px(ctx, 7, 7, 18, 18, '#fef08a');
                break;
            case 'plinth_case':
                px(ctx, 4, 2, 24, 28, '#475569');
                px(ctx, 6, 4, 20, 14, '#bae6fd');
                px(ctx, 8, 5, 5, 8, '#e0f2fe');
                // Relic / 1842 Rugby Ball inside glass case
                roundRect(ctx, 11, 9, 10, 6, 3, '#b45309');
                px(ctx, 13, 11, 6, 2, '#fef3c7');
                px(ctx, 6, 20, 20, 8, '#cbd5e1');
                break;
            case 'painting_wall':
                this.drawTile(ctx, 'wall_int_cream', 0, false);
                px(ctx, 4, 3, 24, 18, '#854d0e'); // ornate gold frame
                px(ctx, 6, 5, 20, 14, '#bae6fd');
                px(ctx, 6, 13, 20, 6, '#4ade80');
                px(ctx, 12, 8, 6, 6, '#ef4444');
                px(ctx, 20, 7, 3, 3, '#facc15');
                break;
            case 'stained_glass':
                this.drawTile(ctx, 'wall_int_stone', 0, false);
                roundRect(ctx, 6, 2, 20, 25, 8, '#1e293b');
                px(ctx, 8, 5, 7, 10, '#3b82f6');
                px(ctx, 17, 5, 7, 10, '#ef4444');
                px(ctx, 8, 16, 7, 9, '#facc15');
                px(ctx, 17, 16, 7, 9, '#22c55e');
                break;
            case 'tree_oak':
                // Rendered via lush overhanging multi-tile tree pass in renderWorld!
                // Keep base tile cleanly transparent so grass/pavement beneath shows through.
                break;
            case 'lamp_post':
                px(ctx, 10, 27, 12, 4, 'rgba(0,0,0,0.25)');
                px(ctx, 14, 10, 4, 20, '#1e293b');
                px(ctx, 11, 27, 10, 4, '#0f172a');
                px(ctx, 10, 2, 12, 10, '#1e293b');
                px(ctx, 12, 4, 8, 6, lit ? '#fef08a' : '#e2e8f0');
                px(ctx, 14, 0, 4, 2, '#eab308');
                break;
            case 'bench':
                px(ctx, 2, 25, 28, 5, 'rgba(0,0,0,0.2)');
                px(ctx, 2, 9, 28, 6, '#874f24');
                px(ctx, 2, 10, 28, 2, '#a86532');
                px(ctx, 2, 17, 28, 6, '#a66533');
                px(ctx, 4, 23, 4, 6, '#1e293b');
                px(ctx, 24, 23, 4, 6, '#1e293b');
                break;
            case 'planter':
                px(ctx, 4, 26, 24, 5, 'rgba(0,0,0,0.2)');
                px(ctx, 4, 14, 24, 14, '#7a4824');
                px(ctx, 6, 16, 20, 10, '#9c5f32');
                roundRect(ctx, 5, 5, 22, 11, 4, '#247d34');
                px(ctx, 8, 7, 4, 4, '#f43f5e');
                px(ctx, 15, 6, 4, 4, '#facc15');
                px(ctx, 21, 9, 4, 4, '#c084fc');
                break;
            case 'postbox':
                px(ctx, 7, 27, 18, 4, 'rgba(0,0,0,0.25)');
                roundRect(ctx, 8, 4, 16, 26, 6, '#dc2626');
                px(ctx, 7, 6, 18, 3, '#991b1b');
                px(ctx, 11, 11, 10, 2, '#111827');
                px(ctx, 12, 15, 8, 5, '#f8fafc');
                px(ctx, 8, 27, 16, 4, '#1f2937');
                break;
            case 'phonebox':
                px(ctx, 5, 28, 22, 4, 'rgba(0,0,0,0.25)');
                roundRect(ctx, 6, 2, 20, 29, 4, '#dc2626');
                px(ctx, 8, 1, 16, 3, '#b91c1c');
                px(ctx, 9, 6, 14, 17, '#bae6fd');
                px(ctx, 15, 6, 2, 17, '#dc2626');
                px(ctx, 9, 11, 14, 2, '#dc2626');
                px(ctx, 9, 17, 14, 2, '#dc2626');
                break;
            case 'gravestone':
                px(ctx, 7, 27, 18, 4, 'rgba(0,0,0,0.2)');
                roundRect(ctx, 8, 7, 16, 22, 6, '#94a3b8');
                roundRect(ctx, 10, 9, 12, 18, 4, '#cbd5e1');
                px(ctx, 12, 13, 8, 2, '#64748b');
                px(ctx, 12, 17, 8, 2, '#64748b');
                px(ctx, 6, 27, 20, 4, '#64748b');
                break;
            case 'stall_veg':
            case 'stall_bakery':
            case 'stall_craft':
            case 'stall_food': {
                const stripe = id === 'stall_veg' ? '#16a34a' : id === 'stall_bakery' ? '#d97706' : id === 'stall_craft' ? '#7c3aed' : '#dc2626';
                px(ctx, 2, 26, 28, 5, 'rgba(0,0,0,0.22)');
                // Scalloped market canopy
                for (let x = 2; x < 30; x += 8) {
                    px(ctx, x, 2, 4, 12, stripe);
                    px(ctx, x + 4, 2, 4, 12, '#f8fafc');
                }
                px(ctx, 2, 14, 28, 2, 'rgba(0,0,0,0.25)');
                // Timber stall table & fresh produce crates
                px(ctx, 3, 16, 26, 13, '#8c5328');
                px(ctx, 4, 16, 24, 8, id === 'stall_veg' ? '#4ade80' : id === 'stall_bakery' ? '#fde047' : id === 'stall_craft' ? '#f472b6' : '#fb923c');
                px(ctx, 6, 18, 5, 4, '#ef4444');
                px(ctx, 14, 18, 5, 4, '#fef08a');
                px(ctx, 21, 18, 5, 4, '#38bdf8');
                break;
            }
            case 'plaque_post':
                px(ctx, 10, 27, 12, 4, 'rgba(0,0,0,0.22)');
                px(ctx, 14, 14, 4, 16, '#334155');
                roundRect(ctx, 5, 3, 22, 14, 5, '#1d4ed8');
                roundRect(ctx, 7, 5, 18, 10, 4, '#2563eb');
                px(ctx, 10, 8, 12, 2, '#fef08a');
                px(ctx, 10, 11, 12, 2, '#f8fafc');
                break;
            case 'fountain':
                roundRect(ctx, 2, 6, 28, 23, 8, '#cbd5e1');
                roundRect(ctx, 5, 9, 22, 17, 6, '#38bdf8');
                px(ctx, 13, 5, 6, 14, '#94a3b8');
                px(ctx, frame === 0 ? 10 : 8, 2, 12, 4, '#e0f2fe');
                px(ctx, 7, 17, 6, 3, '#bae6fd');
                break;
            case 'goalpost_l':
            case 'goalpost_r':
            case 'clock_base':
            case 'statue_base':
                px(ctx, 0, 0, 32, 32, '#94a3b8');
                px(ctx, 2, 2, 28, 28, '#cbd5e1');
                break;
        }
    }
    drawHeroProp(ctx, prop, screenX, screenY, isDusk) {
        const w = prop.w * TILE_SIZE;
        const h = prop.h * TILE_SIZE;
        ctx.save();
        ctx.translate(Math.round(screenX), Math.round(screenY));
        switch (prop.kind) {
            case 'clock_tower': {
                // SHOWSTOPPER 1887 Rugby Jubilee Clock Tower (128x160px!)
                // Cast ground shadow
                ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
                ctx.beginPath();
                ctx.ellipse(w / 2 + 8, h - 10, 44, 14, 0, 0, Math.PI * 2);
                ctx.fill();
                // Stepped cream sandstone plinth
                px(ctx, 18, h - 42, w - 36, 36, '#baa98e');
                px(ctx, 22, h - 38, w - 44, 28, '#dcd0b8');
                px(ctx, 26, h - 34, w - 52, 20, '#ebe2cf');
                // Arched oak base doorway
                roundRect(ctx, w / 2 - 11, h - 32, 22, 22, 8, '#38261a');
                roundRect(ctx, w / 2 - 8, h - 29, 16, 19, 6, '#5c412e');
                // Gold "1887" Jubilee plaque
                px(ctx, w / 2 - 18, h - 46, 36, 8, '#1e293b');
                px(ctx, w / 2 - 16, h - 44, 32, 4, '#facc15');
                // Tall Warwickshire red-brick shaft with limestone quoins
                px(ctx, 30, h - 108, w - 60, 66, '#963b2d');
                px(ctx, 34, h - 104, w - 68, 58, '#b54d3c');
                for (let y = h - 104; y < h - 44; y += 10) {
                    px(ctx, 30, y, 7, 5, '#e8dec8');
                    px(ctx, w - 37, y, 7, 5, '#e8dec8');
                }
                // Decorative arched stone window on shaft
                roundRect(ctx, w / 2 - 6, h - 84, 12, 18, 5, '#3b2b20');
                roundRect(ctx, w / 2 - 4, h - 82, 8, 14, 4, isDusk ? '#fde047' : '#7dd3fc');
                // Sandstone clock belfry turret + balustrade
                px(ctx, 24, 30, w - 48, 38, '#d4c6ab');
                px(ctx, 28, 34, w - 56, 30, '#efe7d6');
                px(ctx, 22, 28, w - 44, 4, '#b8a88c');
                // Illuminated Circular Victorian Clock Face!
                const cx = w / 2;
                const cy = 49;
                ctx.fillStyle = '#1e293b';
                ctx.beginPath();
                ctx.arc(cx, cy, 16, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#eab308';
                ctx.beginPath();
                ctx.arc(cx, cy, 14, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = isDusk ? '#fef08a' : '#f8fafc';
                ctx.beginPath();
                ctx.arc(cx, cy, 12, 0, Math.PI * 2);
                ctx.fill();
                // Hour tick marks
                ctx.fillStyle = '#1e293b';
                for (let i = 0; i < 12; i++) {
                    const a = (i * Math.PI) / 6;
                    px(ctx, cx + Math.cos(a) * 9 - 1, cy + Math.sin(a) * 9 - 1, 2, 2, '#1e293b');
                }
                // Real-time hands!
                const now = new Date();
                const hrAngle = ((now.getHours() % 12) + now.getMinutes() / 60) * (Math.PI / 6) - Math.PI / 2;
                const mnAngle = now.getMinutes() * (Math.PI / 30) - Math.PI / 2;
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(hrAngle) * 6, cy + Math.sin(hrAngle) * 6);
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(mnAngle) * 9, cy + Math.sin(mnAngle) * 9);
                ctx.stroke();
                // Steep Victorian Slate Spire + Golden Weathervane
                ctx.fillStyle = '#334155';
                ctx.beginPath();
                ctx.moveTo(22, 30);
                ctx.lineTo(cx, -8);
                ctx.lineTo(w - 22, 30);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#475569';
                ctx.beginPath();
                ctx.moveTo(28, 28);
                ctx.lineTo(cx, -4);
                ctx.lineTo(cx, 28);
                ctx.closePath();
                ctx.fill();
                px(ctx, cx - 1, -20, 3, 14, '#facc15');
                px(ctx, cx - 7, -15, 15, 3, '#facc15');
                break;
            }
            case 'st_andrews_spire': {
                // Grand Gothic Stone Tower & Soaring Spire of St Andrew's Parish Church
                px(ctx, 12, 38, w - 24, h - 42, '#7d8691');
                px(ctx, 16, 42, w - 32, h - 50, '#969fa8');
                // Buttresses
                px(ctx, 10, 46, 8, h - 52, '#69727d');
                px(ctx, w - 18, 46, 8, h - 52, '#69727d');
                // Pointed Gothic stained-glass lancet
                roundRect(ctx, w / 2 - 11, 56, 22, 34, 10, '#1e293b');
                roundRect(ctx, w / 2 - 8, 59, 16, 28, 7, isDusk ? '#fbbf24' : '#4f46e5');
                px(ctx, w / 2 - 6, 65, 12, 10, isDusk ? '#fef08a' : '#ec4899');
                // Battlements
                for (let x = 14; x < w - 16; x += 10)
                    px(ctx, x, 32, 6, 8, '#b0b8c2');
                // Tapered stone spire
                ctx.fillStyle = '#6f7885';
                ctx.beginPath();
                ctx.moveTo(22, 36);
                ctx.lineTo(w / 2, -40);
                ctx.lineTo(w - 22, 36);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#8b95a3';
                ctx.beginPath();
                ctx.moveTo(26, 36);
                ctx.lineTo(w / 2, -36);
                ctx.lineTo(w / 2, 36);
                ctx.closePath();
                ctx.fill();
                px(ctx, w / 2 - 2, -52, 4, 16, '#facc15');
                px(ctx, w / 2 - 6, -46, 12, 3, '#facc15');
                break;
            }
            case 'webb_ellis_statue': {
                // Sculpted Bronze Statue of William Webb Ellis (64x64px!)
                ctx.fillStyle = 'rgba(0,0,0,0.24)';
                ctx.beginPath();
                ctx.ellipse(w / 2 + 3, h - 6, 22, 7, 0, 0, Math.PI * 2);
                ctx.fill();
                // Tiered Warwickshire sandstone plinth
                px(ctx, 8, h - 28, w - 16, 22, '#baa888');
                px(ctx, 12, h - 25, w - 24, 16, '#ded0b4');
                px(ctx, 16, h - 19, w - 32, 7, '#1e293b');
                px(ctx, 18, h - 17, w - 36, 3, '#eab308');
                // Dynamic bronze runner clutching the rugby ball!
                px(ctx, 25, 24, 5, 16, '#4f3a22');
                px(ctx, 34, 22, 5, 17, '#63492b');
                px(ctx, 25, 11, 13, 15, '#735533');
                px(ctx, 28, 3, 9, 9, '#8c6940');
                // Oval bronze rugby ball under arm!
                roundRect(ctx, 36, 14, 12, 8, 4, '#9c713c');
                px(ctx, 39, 16, 6, 2, '#d9a864');
                break;
            }
            case 'park_bandstand': {
                // Victorian Caldecott Park Bandstand (160x128px!)
                ctx.fillStyle = 'rgba(0,0,0,0.22)';
                ctx.beginPath();
                ctx.ellipse(w / 2, h - 10, 62, 16, 0, 0, Math.PI * 2);
                ctx.fill();
                roundRect(ctx, 12, h - 34, w - 24, 24, 8, '#64748b');
                roundRect(ctx, 16, h - 30, w - 32, 16, 6, '#e2e8f0');
                // White wrought-iron columns
                for (const cx of [22, 56, w - 60, w - 26]) {
                    px(ctx, cx, 32, 5, h - 60, '#f8fafc');
                    px(ctx, cx + 3, 32, 2, h - 60, '#cbd5e1');
                }
                // Ornate domed green Victorian pavilion roof
                ctx.fillStyle = '#15803d';
                ctx.beginPath();
                ctx.moveTo(6, 36);
                ctx.quadraticCurveTo(w / 2, -16, w - 6, 36);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#22c55e';
                ctx.beginPath();
                ctx.moveTo(18, 32);
                ctx.quadraticCurveTo(w / 2, -6, w / 2, 32);
                ctx.closePath();
                ctx.fill();
                px(ctx, 8, 34, w - 16, 4, '#f8fafc');
                px(ctx, w / 2 - 2, -6, 4, 14, '#facc15');
                break;
            }
            case 'rugby_goalpost': {
                // Crisp White H-Shaped Rugby Goalposts on The Close!
                px(ctx, 10, h - 4, 10, 5, 'rgba(0,0,0,0.22)');
                px(ctx, w - 20, h - 4, 10, 5, 'rgba(0,0,0,0.22)');
                px(ctx, 10, 0, 5, h, '#f8fafc');
                px(ctx, w - 15, 0, 5, h, '#f8fafc');
                px(ctx, 10, Math.floor(h * 0.52), w - 20, 5, '#f8fafc');
                // Navy & gold post protector pads
                px(ctx, 8, h - 18, 9, 18, '#1e3a8a');
                px(ctx, 8, h - 12, 9, 3, '#facc15');
                px(ctx, w - 17, h - 18, 9, 18, '#1e3a8a');
                px(ctx, w - 17, h - 12, 9, 3, '#facc15');
                break;
            }
            case 'mall_skylight':
                px(ctx, 0, 0, w, h, 'rgba(186, 230, 253, 0.22)');
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
                ctx.lineWidth = 2;
                ctx.strokeRect(4, 4, w - 8, h - 8);
                break;
            case 'church_organ':
                px(ctx, 4, 4, w - 8, h - 8, '#54331a');
                for (let x = 10; x < w - 12; x += 7) {
                    const pipeH = h - 16 - Math.abs(x - w / 2) * 0.25;
                    px(ctx, x, h - 10 - pipeH, 5, pipeH, '#eab308');
                    px(ctx, x + 1, h - 10 - pipeH, 2, pipeH, '#fef08a');
                }
                break;
            case 'theatre_curtain':
                px(ctx, 0, 0, w, 18, '#9f1239');
                px(ctx, 0, 16, w, 4, '#facc15');
                px(ctx, 0, 0, 18, h, '#881337');
                px(ctx, w - 18, 0, 18, h, '#881337');
                // Warm golden theatrical spotlight beams
                ctx.fillStyle = 'rgba(254, 240, 138, 0.16)';
                ctx.beginPath();
                ctx.moveTo(w * 0.28, 18);
                ctx.lineTo(w * 0.16, h);
                ctx.lineTo(w * 0.42, h);
                ctx.closePath();
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(w * 0.72, 18);
                ctx.lineTo(w * 0.58, h);
                ctx.lineTo(w * 0.84, h);
                ctx.closePath();
                ctx.fill();
                break;
            case 'gilbert_workbench':
                px(ctx, 4, 8, w - 8, h - 12, '#6b3e1e');
                px(ctx, 8, 12, w - 16, h - 20, '#9c6032');
                roundRect(ctx, 16, 18, 18, 11, 5, '#b45309');
                px(ctx, 20, 22, 10, 2, '#fef3c7');
                roundRect(ctx, 46, 18, 18, 11, 5, '#92400e');
                px(ctx, 50, 22, 10, 2, '#fef3c7');
                break;
            default:
                break;
        }
        ctx.restore();
    }
    getCharSprite(kind, dir, stepFrame) {
        const f = stepFrame % 4;
        const key = `${kind}_${dir}_${f}`;
        const cached = this.spriteCache.get(key);
        if (cached)
            return cached;
        const c = renderHeartGoldCharacter(kind, dir, f);
        this.spriteCache.set(key, c);
        return c;
    }
    getCritterSprite(species) {
        const cached = this.critterCache.get(species.id);
        if (cached)
            return cached;
        const c = renderSugimoriCritter(species);
        this.critterCache.set(species.id, c);
        return c;
    }
}
