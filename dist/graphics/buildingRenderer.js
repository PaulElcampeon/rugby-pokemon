import { TILE_SIZE } from './pixelArt.js';
function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
}
export class BuildingRenderer {
    cache = new Map();
    getBuildingCanvas(b, isDusk) {
        const key = `${b.id}_${isDusk ? 1 : 0}`;
        const existing = this.cache.get(key);
        if (existing)
            return existing;
        // Extra headroom (44px top for spires/chimneys/gables, 16px right/bottom for drop shadows!)
        const padTop = b.style === 'gothic_church' ? 96 : b.style === 'rugby_school' ? 40 : 32;
        const padX = 14;
        const padBottom = 14;
        const pw = b.w * TILE_SIZE;
        const ph = b.h * TILE_SIZE;
        const c = document.createElement('canvas');
        c.width = pw + padX * 2;
        c.height = ph + padTop + padBottom;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.save();
        ctx.translate(padX, padTop);
        this.drawBuilding(ctx, b, pw, ph, isDusk);
        ctx.restore();
        this.cache.set(key, c);
        return c;
    }
    getPadTop(b) {
        return b.style === 'gothic_church' ? 96 : b.style === 'rugby_school' ? 40 : 32;
    }
    getPadX() {
        return 14;
    }
    drawBuilding(ctx, b, pw, ph, isDusk) {
        const doorLocalX = (b.doorX - b.x) * TILE_SIZE;
        const doorCenterX = doorLocalX + TILE_SIZE / 2;
        // 1. Soft directional ambient & cast ground shadow (east & south-east)
        ctx.fillStyle = 'rgba(12, 20, 38, 0.28)';
        rrect(ctx, 8, ph - 10, pw + 2, 18, 6);
        ctx.fill();
        ctx.fillStyle = 'rgba(12, 20, 38, 0.22)';
        ctx.beginPath();
        ctx.moveTo(pw, 26);
        ctx.lineTo(pw + 12, 36);
        ctx.lineTo(pw + 12, ph + 6);
        ctx.lineTo(pw, ph);
        ctx.closePath();
        ctx.fill();
        if (b.style === 'mall') {
            this.drawMall(ctx, b, pw, ph, doorCenterX, isDusk);
            return;
        }
        if (b.style === 'art_gallery') {
            this.drawArtGallery(ctx, b, pw, ph, doorCenterX, isDusk);
            return;
        }
        if (b.style === 'gothic_church') {
            this.drawGothicChurch(ctx, b, pw, ph, doorCenterX, isDusk);
            return;
        }
        if (b.style === 'rugby_school') {
            this.drawRugbySchool(ctx, b, pw, ph, doorCenterX, isDusk);
            return;
        }
        // Standard 2-Storey Historic British Town-Centre Building (Bookshop, Tudor Pub, Bistro, Boutique, Theatre, Gilbert Museum!)
        const roofH = Math.round(ph * 0.42);
        const wallY = roofH - 4;
        const wallH = ph - wallY;
        // 2. Main Architectural Wall Facade
        this.drawTexturedWall(ctx, 0, wallY, pw, wallH, b);
        // Corner Sandstone Quoins (on brick/Victorian buildings)
        if (b.style !== 'tudor_pub') {
            for (let qy = wallY + 8; qy < ph - 10; qy += 14) {
                const qw = (qy / 14) % 2 === 0 ? 10 : 7;
                ctx.fillStyle = '#e8dcc6';
                ctx.fillRect(1, qy, qw, 10);
                ctx.fillRect(pw - qw - 1, qy, qw, 10);
                ctx.fillStyle = 'rgba(0,0,0,0.16)';
                ctx.fillRect(1, qy + 9, qw, 1);
                ctx.fillRect(pw - qw - 1, qy + 9, qw, 1);
            }
        }
        // Ground-floor stone plinth & shopfront fascia trim
        const shopFrontY = ph - TILE_SIZE - 18;
        ctx.fillStyle = '#3b2d26';
        ctx.fillRect(0, ph - 5, pw, 5);
        ctx.fillStyle = b.trimColor;
        ctx.fillRect(2, shopFrontY, pw - 4, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(2, shopFrontY, pw - 4, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(2, shopFrontY + 8, pw - 4, 3);
        // 3. Upper-Storey Architectural Windows (Georgian sash / Tudor leaded / Theatre arched)
        const upperWinY = wallY + 12;
        if (shopFrontY - upperWinY >= 24) {
            const winCount = Math.max(2, Math.floor((pw - 24) / 48));
            const spacing = (pw - 24) / winCount;
            for (let i = 0; i < winCount; i++) {
                const wx = Math.round(12 + i * spacing + (spacing - 24) / 2);
                this.drawUpperWindow(ctx, wx, upperWinY, 24, 26, b.style, isDusk);
            }
        }
        // 4. Ground-Floor Glowing Bay Shop Windows + Scalloped Fabric Awnings!
        const winY = ph - TILE_SIZE - 6;
        const winH = 26;
        const drawShopBay = (bx, bw) => {
            if (bw < 22)
                return;
            // Timber shopfront surround
            ctx.fillStyle = '#241812';
            rrect(ctx, bx, winY, bw, winH, 3);
            ctx.fill();
            // Glowing glass pane gradient
            const g = ctx.createLinearGradient(bx, winY, bx, winY + winH);
            if (isDusk) {
                g.addColorStop(0, '#fef08a');
                g.addColorStop(0.6, '#f59e0b');
                g.addColorStop(1, '#b45309');
            }
            else {
                g.addColorStop(0, '#bae6fd');
                g.addColorStop(0.5, '#7dd3fc');
                g.addColorStop(1, '#38bdf8');
            }
            ctx.fillStyle = g;
            ctx.fillRect(bx + 3, winY + 3, bw - 6, winH - 6);
            // Interior display silhouettes (books, pastries, bottles, gifts!)
            ctx.fillStyle = isDusk ? 'rgba(120, 53, 15, 0.45)' : 'rgba(30, 58, 138, 0.28)';
            for (let sx = bx + 6; sx < bx + bw - 10; sx += 9) {
                const sh = 6 + ((sx * 7) % 7);
                ctx.fillRect(sx, winY + winH - 4 - sh, 6, sh);
            }
            // Crisp diagonal glass shine
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.moveTo(bx + 5, winY + 4);
            ctx.lineTo(bx + 14, winY + 4);
            ctx.lineTo(bx + 7, winY + winH - 5);
            ctx.lineTo(bx + 4, winY + winH - 5);
            ctx.closePath();
            ctx.fill();
            // Mullion crossbars for pubs
            if (b.style === 'tudor_pub' || b.style === 'victorian_pub') {
                ctx.fillStyle = '#241812';
                ctx.fillRect(bx + Math.round(bw / 2) - 1, winY + 3, 2, winH - 6);
                ctx.fillRect(bx + 3, winY + 12, bw - 6, 2);
            }
            // Flower box under window sill!
            ctx.fillStyle = '#5c371c';
            ctx.fillRect(bx - 1, winY + winH - 1, bw + 2, 5);
            ctx.fillStyle = '#228b22';
            ctx.fillRect(bx + 1, winY + winH - 4, bw - 2, 4);
            for (let fx = bx + 4; fx < bx + bw - 4; fx += 8) {
                ctx.fillStyle = fx % 16 === 0 ? '#f43f5e' : '#facc15';
                ctx.fillRect(fx, winY + winH - 5, 3, 3);
            }
            // Striped scalloped cloth awning right above shop bay!
            this.drawAwning(ctx, bx - 2, winY - 12, bw + 4, 15, b.awningA, b.awningB);
        };
        const leftSpace = doorLocalX - 8;
        const rightStart = doorLocalX + TILE_SIZE + 4;
        const rightSpace = pw - rightStart - 6;
        if (leftSpace >= 26)
            drawShopBay(6, leftSpace);
        if (rightSpace >= 26)
            drawShopBay(rightStart, rightSpace);
        // 5. Recessed Welcoming Entrance Doorway (exact alignment to doorX!)
        this.drawEntranceDoor(ctx, doorLocalX + 1, ph - TILE_SIZE - 4, TILE_SIZE - 2, TILE_SIZE + 4, b, isDusk);
        // 6. Pitched Hand-Tiled Roof with Overhanging Eaves, Chimneys & Dormers!
        this.drawPitchedRoof(ctx, -4, -6, pw + 8, roofH + 8, b);
        // 7. Hanging Wrought-Iron Pub Sign / Emblem Bracket (Extra Authentic British Charm!)
        if (b.emblem) {
            this.drawHangingEmblem(ctx, pw - 22, shopFrontY - 16, b.emblem);
        }
        // 8. Crisp Architectural Fascia Signboard (always 100% readable, centered cleanly!)
        this.drawSignboard(ctx, Math.round(pw * 0.07), roofH - 22, Math.round(pw * 0.86), 21, b.name, b.signBg, b.signFg);
    }
    drawTexturedWall(ctx, x, y, w, h, b) {
        // Base gradient for warm top-down depth
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, b.wallColor);
        grad.addColorStop(1, this.darken(b.wallColor, 0.14));
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);
        // Dark crisp architectural outline
        ctx.strokeStyle = '#1f1612';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        if (b.style === 'tudor_pub') {
            // Rich black-and-white half-timbering with curved diagonal braces!
            ctx.fillStyle = '#332016';
            ctx.fillRect(x + 1, y + 2, w - 2, 6);
            ctx.fillRect(x + 1, y + Math.round(h * 0.45), w - 2, 5);
            for (let tx = x + 2; tx < x + w - 4; tx += 34) {
                ctx.fillRect(tx, y + 2, 5, h - 4);
            }
            ctx.fillRect(x + w - 6, y + 2, 5, h - 4);
            ctx.strokeStyle = '#3b261a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let tx = x + 6; tx < x + w - 34; tx += 34) {
                ctx.moveTo(tx, y + Math.round(h * 0.45));
                ctx.lineTo(tx + 16, y + 8);
                ctx.moveTo(tx + 32, y + Math.round(h * 0.45));
                ctx.lineTo(tx + 16, y + 8);
            }
            ctx.stroke();
        }
        else if (b.wallColor.toLowerCase().startsWith('#a') || b.wallColor.toLowerCase().startsWith('#9') || b.wallColor.toLowerCase().startsWith('#b')) {
            // Subtle Warwickshire Flemish-bond brickwork mortar texture
            ctx.fillStyle = 'rgba(40, 15, 10, 0.22)';
            for (let by = y + 6; by < y + h - 4; by += 7) {
                ctx.fillRect(x + 2, by, w - 4, 1);
                const off = ((by - y) / 7) % 2 === 0 ? 0 : 7;
                for (let bx = x + 4 + off; bx < x + w - 4; bx += 14) {
                    ctx.fillRect(bx, by - 6, 1, 6);
                }
            }
        }
        else {
            // Ashlar Cotswold limestone blocks
            ctx.fillStyle = 'rgba(90, 72, 48, 0.14)';
            for (let by = y + 12; by < y + h - 4; by += 12) {
                ctx.fillRect(x + 2, by, w - 4, 1);
            }
        }
    }
    drawPitchedRoof(ctx, x, y, w, h, b) {
        // Brick Chimney stack on left roof slope!
        if (b.style !== 'theatre') {
            const chX = x + 20;
            ctx.fillStyle = '#7c3326';
            ctx.fillRect(chX, y - 14, 18, 24);
            ctx.strokeStyle = '#1f1612';
            ctx.lineWidth = 2;
            ctx.strokeRect(chX, y - 14, 18, 24);
            ctx.fillStyle = '#c4a882';
            ctx.fillRect(chX - 2, y - 16, 22, 4);
            // Twin terracotta chimney pots!
            ctx.fillStyle = '#c95c3a';
            ctx.fillRect(chX + 3, y - 22, 4, 6);
            ctx.fillRect(chX + 11, y - 22, 4, 6);
        }
        // Sloped trapezoidal gabled roof silhouette
        ctx.beginPath();
        ctx.moveTo(x + 12, y);
        ctx.lineTo(x + w - 12, y);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, b.roofHighlight);
        grad.addColorStop(0.55, b.roofColor);
        grad.addColorStop(1, b.roofShadow);
        ctx.fillStyle = grad;
        ctx.fill();
        // Scalloped hand-tiled slate / terracotta shingle courses
        ctx.save();
        ctx.clip();
        for (let ry = y + 7; ry < y + h; ry += 8) {
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(x, ry, w, 2);
            ctx.fillStyle = 'rgba(255,255,255,0.12)';
            ctx.fillRect(x, ry - 2, w, 1);
            const off = ((ry - y) / 8) % 2 === 0 ? 0 : 7;
            ctx.fillStyle = 'rgba(0,0,0,0.18)';
            for (let rx = x + off; rx < x + w; rx += 14) {
                ctx.fillRect(rx, ry - 7, 1, 7);
            }
        }
        ctx.restore();
        // Crisp roof outline + ridge cap + eave soffit shadow
        ctx.strokeStyle = '#1a1412';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Ridge beam highlight
        ctx.fillStyle = '#e2d7c5';
        ctx.fillRect(x + 12, y - 1, w - 24, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.fillRect(x + 4, y + h, w - 8, 6);
        // Ornate gable/dormer window on wider roofs!
        if (w >= 170) {
            const dx = Math.round(x + w / 2 - 14);
            const dy = y + 8;
            ctx.fillStyle = b.roofShadow;
            ctx.beginPath();
            ctx.moveTo(dx - 5, dy + 10);
            ctx.lineTo(dx + 14, dy - 6);
            ctx.lineTo(dx + 33, dy + 10);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#1a1412';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#f2e8d5';
            ctx.fillRect(dx, dy + 8, 28, 16);
            ctx.fillStyle = '#7dd3fc';
            ctx.fillRect(dx + 4, dy + 10, 20, 12);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(dx + 13, dy + 10, 2, 12);
        }
    }
    drawUpperWindow(ctx, x, y, w, h, style, isDusk) {
        // Stone lintel & sill
        ctx.fillStyle = '#e6dac5';
        ctx.fillRect(x - 2, y - 3, w + 4, 4);
        ctx.fillRect(x - 2, y + h, w + 4, 4);
        // Frame
        ctx.fillStyle = '#241812';
        rrect(ctx, x, y, w, h, style === 'theatre' ? 8 : 2);
        ctx.fill();
        // Glass
        ctx.fillStyle = isDusk ? '#fde047' : '#85c7e8';
        rrect(ctx, x + 2, y + 2, w - 4, h - 4, style === 'theatre' ? 6 : 1);
        ctx.fill();
        // Warm interior curtains
        ctx.fillStyle = isDusk ? 'rgba(180, 83, 9, 0.35)' : 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(x + 3, y + 3, 5, h - 6);
        ctx.fillRect(x + w - 8, y + 3, 5, h - 6);
        // Sash bars
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + Math.round(w / 2) - 1, y + 2, 2, h - 4);
        ctx.fillRect(x + 2, y + Math.round(h / 2) - 1, w - 4, 2);
    }
    drawAwning(ctx, x, y, w, h, c1, c2) {
        // Cast shadow beneath awning
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x + 2, y + h - 1, w - 4, 5);
        const stripeW = 8;
        for (let sx = x, i = 0; sx < x + w; sx += stripeW, i++) {
            const sw = Math.min(stripeW, x + w - sx);
            ctx.fillStyle = i % 2 === 0 ? c1 : c2;
            ctx.fillRect(sx, y, sw, h - 3);
            // Scalloped rounded fringe hem!
            ctx.beginPath();
            ctx.arc(sx + sw / 2, y + h - 3, sw / 2, 0, Math.PI);
            ctx.fill();
        }
        // Top metal bracket rod
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x, y, w, 2);
    }
    drawEntranceDoor(ctx, x, y, w, h, b, isDusk) {
        // Stone threshold step
        ctx.fillStyle = '#d6cfc2';
        ctx.fillRect(x - 3, y + h - 3, w + 6, 4);
        // Recessed porch frame
        ctx.fillStyle = '#1f140d';
        rrect(ctx, x, y, w, h - 2, 4);
        ctx.fill();
        const isGlass = b.style === 'theatre' || b.style === 'mall' || b.style === 'art_gallery';
        const doorColor = isGlass ? '#93c5fd' : b.style === 'tudor_pub' || b.style === 'victorian_pub' ? '#7a1f24' : '#734423';
        ctx.fillStyle = doorColor;
        rrect(ctx, x + 3, y + 3, w - 6, h - 6, 3);
        ctx.fill();
        // Upper glowing glass transom pane
        ctx.fillStyle = isDusk ? '#fef08a' : '#fde68a';
        ctx.fillRect(x + 6, y + 6, w - 12, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(x + 7, y + 7, 4, 10);
        // Brass knob + warm sconce lamp above door
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(x + w - 7, y + h - 13, 2, 0, Math.PI * 2);
        ctx.fill();
        // Glowing brass entrance lantern
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + w / 2 - 4, y - 6, 8, 6);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(x + w / 2 - 2, y - 5, 4, 4);
    }
    drawHangingEmblem(ctx, x, y, emblem) {
        // Wrought iron bracket & dangling wooden pub/shop plaque
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x, y, 22, 3);
        ctx.fillRect(x + 18, y, 3, 18);
        ctx.fillStyle = '#0f172a';
        rrect(ctx, x + 2, y + 4, 18, 16, 3);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        rrect(ctx, x + 4, y + 6, 14, 12, 2);
        ctx.fill();
        const col = emblem === 'crown' || emblem === 'gift' ? '#eab308' : emblem === 'leaf' ? '#16a34a' : emblem === 'book' ? '#2563eb' : '#b91c1c';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x + 11, y + 12, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    drawSignboard(ctx, x, y, w, h, text, bg, fg) {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        rrect(ctx, x + 2, y + 3, w, h, 4);
        ctx.fill();
        // Gold/Dark bevel frame
        ctx.fillStyle = '#111827';
        rrect(ctx, x, y, w, h, 4);
        ctx.fill();
        ctx.fillStyle = '#d4af37';
        rrect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 3);
        ctx.fill();
        ctx.fillStyle = bg;
        rrect(ctx, x + 3, y + 3, w - 6, h - 6, 2);
        ctx.fill();
        // Top gloss
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(x + 4, y + 3, w - 8, 4);
        ctx.fillStyle = fg;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x + w / 2, y + h / 2 + 0.5, w - 14);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }
    // =========================================================
    // HERO CUSTOM LANDMARK ARCHITECTURE (MALL, GALLERY, CHURCH, SCHOOL!)
    // =========================================================
    drawMall(ctx, b, pw, ph, doorCenterX, isDusk) {
        // Rugby Central Shopping Centre: Wide contemporary brick & vaulted-glass atrium mall!
        const roofH = Math.round(ph * 0.45);
        // Slate & glass vaulted roof deck
        ctx.fillStyle = '#334155';
        rrect(ctx, 0, 0, pw, roofH + 10, 6);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Central luminous vaulted glass atrium skylight!
        const skyX = 48;
        const skyW = pw - 96;
        const skyG = ctx.createLinearGradient(skyX, 18, skyX, roofH - 12);
        skyG.addColorStop(0, isDusk ? '#38bdf8' : '#e0f2fe');
        skyG.addColorStop(0.5, isDusk ? '#1e40af' : '#7dd3fc');
        skyG.addColorStop(1, isDusk ? '#1e3a8a' : '#38bdf8');
        ctx.fillStyle = skyG;
        rrect(ctx, skyX, 22, skyW, roofH - 36, 12);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Steel skylight ribs
        ctx.fillStyle = '#334155';
        for (let rx = skyX + 42; rx < skyX + skyW - 20; rx += 42) {
            ctx.fillRect(rx, 22, 4, roofH - 36);
        }
        // Modern Warwickshire Brick & Curtain-Glass Front Elevation
        const wallY = roofH;
        const wallH = ph - wallY;
        ctx.fillStyle = '#9e4738';
        ctx.fillRect(0, wallY, pw, wallH);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.strokeRect(1, wallY, pw - 2, wallH - 1);
        // Wide shining blue-glass curtain bays between brick columns
        for (let bx = 18; bx < pw - 36; bx += 68) {
            const bw = Math.min(54, pw - bx - 16);
            const wg = ctx.createLinearGradient(bx, wallY + 18, bx, ph - 16);
            wg.addColorStop(0, isDusk ? '#fde68a' : '#bae6fd');
            wg.addColorStop(0.5, isDusk ? '#f59e0b' : '#60a5fa');
            wg.addColorStop(1, isDusk ? '#78350f' : '#2563eb');
            ctx.fillStyle = wg;
            ctx.fillRect(bx, wallY + 20, bw, wallH - 34);
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, wallY + 20, bw, wallH - 34);
            // Glass shine
            ctx.fillStyle = 'rgba(255,255,255,0.32)';
            ctx.fillRect(bx + 4, wallY + 24, 8, wallH - 44);
        }
        // Grand entrance glass canopy & sliding double doors right at doorCenterX!
        const entX = doorCenterX - 38;
        ctx.fillStyle = '#1e3a8a';
        rrect(ctx, entX - 10, ph - 82, 108, 22, 5);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RUGBY CENTRAL', entX + 44, ph - 67);
        ctx.textAlign = 'left';
        // Double glass sliding entrance doors
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(doorCenterX - 24, ph - 52, 68, 52);
        ctx.fillStyle = isDusk ? '#fef08a' : '#bae6fd';
        ctx.fillRect(doorCenterX - 20, ph - 48, 28, 46);
        ctx.fillRect(doorCenterX + 12, ph - 48, 28, 46);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(doorCenterX + 4, ph - 30, 3, 12);
        ctx.fillRect(doorCenterX + 15, ph - 30, 3, 12);
        // Big Roof Marquee Sign
        this.drawSignboard(ctx, Math.round(pw * 0.2), roofH - 18, Math.round(pw * 0.6), 28, 'RUGBY CENTRAL SHOPPING CENTRE', '#1e3a8a', '#fde047');
    }
    drawArtGallery(ctx, b, pw, ph, doorCenterX, isDusk) {
        // Rugby Art Gallery, Museum & Library: Modern red-brick + curved glass atrium roof!
        const roofH = Math.round(ph * 0.42);
        // Curved contemporary zinc-and-glass roof
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(0, roofH + 6);
        ctx.quadraticCurveTo(pw / 2, -22, pw, roofH + 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Curved central skylight
        ctx.fillStyle = '#93c5fd';
        ctx.beginPath();
        ctx.moveTo(46, roofH);
        ctx.quadraticCurveTo(pw / 2, -6, pw - 46, roofH);
        ctx.closePath();
        ctx.fill();
        // Contemporary red-brick & cream limestone facade
        const wallY = roofH;
        const wallH = ph - wallY;
        ctx.fillStyle = '#a8493b';
        ctx.fillRect(0, wallY, pw, wallH);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(1, wallY, pw - 2, wallH - 1);
        // Cream architectural frieze band
        ctx.fillStyle = '#ede3cf';
        ctx.fillRect(2, wallY + 4, pw - 4, 24);
        // Tall exhibition glass bays showing miniature framed paintings inside!
        for (const bx of [18, 88, pw - 144, pw - 74]) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(bx, wallY + 38, 54, wallH - 52);
            ctx.fillStyle = isDusk ? '#fef08a' : '#bae6fd';
            ctx.fillRect(bx + 3, wallY + 41, 48, wallH - 58);
            // Tiny gallery art frames visible inside!
            ctx.fillStyle = '#92400e';
            ctx.fillRect(bx + 10, wallY + 52, 14, 18);
            ctx.fillRect(bx + 30, wallY + 56, 14, 14);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx + 12, wallY + 54, 10, 14);
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(bx + 32, wallY + 58, 10, 10);
        }
        // Welcoming Glass Cultural Entrance + Visitor Centre Poké-Heal Badge!
        this.drawEntranceDoor(ctx, doorCenterX - 20, ph - 46, 40, 46, b, isDusk);
        this.drawSignboard(ctx, 28, wallY + 6, pw - 56, 22, 'RUGBY ART GALLERY & MUSEUM • VISITOR CENTRE', '#312e81', '#fde047');
    }
    drawGothicChurch(ctx, b, pw, ph, doorCenterX, isDusk) {
        // St Andrew's Parish Church: Grand Gothic stone nave, buttresses, stained-glass lancets & soaring tapered spire!
        const roofH = Math.round(ph * 0.42);
        const wallY = roofH;
        const wallH = ph - wallY;
        // Pitched slate church nave roof
        this.drawPitchedRoof(ctx, 0, 8, pw, roofH - 4, b);
        // Soaring Central Gothic Stone Tower & Spire rising high above the nave!
        const tw = 96;
        const tx = Math.round(pw / 2 - tw / 2);
        ctx.fillStyle = '#8b939e';
        ctx.fillRect(tx, -12, tw, roofH + 22);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(tx, -12, tw, roofH + 22);
        // Corner tower buttresses & stone battlements
        for (let bx = tx; bx < tx + tw; bx += 16) {
            ctx.fillStyle = '#aeb6c2';
            ctx.fillRect(bx, -20, 10, 10);
            ctx.strokeRect(bx, -20, 10, 10);
        }
        // Tall soaring tapered octagonal spire!
        ctx.beginPath();
        ctx.moveTo(tx + 12, -16);
        ctx.lineTo(pw / 2, -88);
        ctx.lineTo(tx + tw - 12, -16);
        ctx.closePath();
        const sg = ctx.createLinearGradient(tx, -88, tx + tw, -16);
        sg.addColorStop(0, '#cbd5e1');
        sg.addColorStop(0.5, '#94a3b8');
        sg.addColorStop(1, '#475569');
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Golden cross finial atop spire
        ctx.fillStyle = '#facc15';
        ctx.fillRect(pw / 2 - 2, -96, 4, 12);
        ctx.fillRect(pw / 2 - 6, -92, 12, 3);
        // Rose stained-glass window in tower
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(pw / 2, 24, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isDusk ? '#fbbf24' : '#4f46e5';
        ctx.beginPath();
        ctx.arc(pw / 2, 24, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isDusk ? '#fef08a' : '#ec4899';
        ctx.beginPath();
        ctx.arc(pw / 2, 24, 6, 0, Math.PI * 2);
        ctx.fill();
        // Stone Nave Wall with Stepped Buttresses
        this.drawTexturedWall(ctx, 0, wallY, pw, wallH, b);
        for (let bx = 0; bx <= pw - 14; bx += 64) {
            ctx.fillStyle = '#737c87';
            ctx.fillRect(bx, wallY + 4, 14, wallH - 4);
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bx, wallY + 4, 14, wallH - 4);
        }
        // Jewel-toned Pointed Gothic Lancet Windows
        for (const wx of [34, 96, pw - 122, pw - 60]) {
            ctx.fillStyle = '#1e293b';
            rrect(ctx, wx, wallY + 26, 26, 46, 12);
            ctx.fill();
            ctx.fillStyle = isDusk ? '#f59e0b' : '#4338ca';
            rrect(ctx, wx + 3, wallY + 29, 20, 40, 10);
            ctx.fill();
            ctx.fillStyle = isDusk ? '#fef08a' : '#ec4899';
            ctx.fillRect(wx + 6, wallY + 36, 14, 12);
            ctx.fillStyle = isDusk ? '#fb7185' : '#38bdf8';
            ctx.fillRect(wx + 6, wallY + 51, 14, 14);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(wx + 12, wallY + 29, 2, 40);
        }
        // Grand Arched Oak Church Portal
        ctx.fillStyle = '#cbd5e1';
        rrect(ctx, doorCenterX - 24, ph - 52, 48, 52, 22);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#573923';
        rrect(ctx, doorCenterX - 18, ph - 45, 36, 45, 16);
        ctx.fill();
        ctx.fillStyle = '#2e1d11';
        ctx.fillRect(doorCenterX - 1, ph - 44, 2, 44);
        this.drawSignboard(ctx, Math.round(pw * 0.22), wallY + 2, Math.round(pw * 0.56), 21, "ST ANDREW'S PARISH CHURCH", '#334155', '#fef08a');
    }
    drawRugbySchool(ctx, b, pw, ph, doorCenterX, isDusk) {
        // Historic Rugby School Gatehouse (Founded 1567): Victorian Gothic red brick, twin octagonal turrets, battlements & ivy!
        const roofH = Math.round(ph * 0.36);
        const wallY = roofH;
        const wallH = ph - wallY;
        this.drawPitchedRoof(ctx, 0, 2, pw, roofH, b);
        this.drawTexturedWall(ctx, 0, wallY, pw, wallH, b);
        // Twin Tudor-Gothic Corner Battlement Turrets flanking the school gate!
        for (const tx of [doorCenterX - 58, doorCenterX + 34]) {
            ctx.fillStyle = '#a34637';
            ctx.fillRect(tx, -16, 24, ph + 16);
            ctx.strokeStyle = '#1e1612';
            ctx.lineWidth = 2;
            ctx.strokeRect(tx, -16, 24, ph + 16);
            // Stone turret battlements
            ctx.fillStyle = '#e8dcc6';
            ctx.fillRect(tx - 2, -22, 8, 8);
            ctx.fillRect(tx + 8, -22, 8, 8);
            ctx.fillRect(tx + 18, -22, 8, 8);
            // Narrow turret lancet slit
            ctx.fillStyle = isDusk ? '#fde047' : '#bae6fd';
            ctx.fillRect(tx + 9, 10, 6, 18);
        }
        // Lush creeping English Ivy on left & right walls!
        ctx.fillStyle = '#166534';
        for (const [ix, iy, ir] of [[14, wallY + 24, 12], [22, wallY + 42, 10], [pw - 18, wallY + 28, 12], [pw - 24, wallY + 48, 10]]) {
            ctx.beginPath();
            ctx.arc(ix, iy, ir, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#22c55e';
        for (const [ix, iy, ir] of [[11, wallY + 20, 6], [pw - 20, wallY + 24, 6]]) {
            ctx.beginPath();
            ctx.arc(ix, iy, ir, 0, Math.PI * 2);
            ctx.fill();
        }
        // Gothic Mullioned School Windows
        for (const wx of [34, 82, pw - 108, pw - 60]) {
            this.drawUpperWindow(ctx, wx, ph - 48, 26, 32, 'theatre', isDusk);
        }
        // Grand Stone-Framed Gothic Arch Portal + Royal Blue & Gold Rugby School Crest!
        ctx.fillStyle = '#e8dcc6';
        rrect(ctx, doorCenterX - 24, ph - 52, 48, 52, 18);
        ctx.fill();
        ctx.strokeStyle = '#1e1612';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#5c3b24';
        rrect(ctx, doorCenterX - 17, ph - 44, 34, 44, 14);
        ctx.fill();
        // Heraldic School Shield above Arch
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(doorCenterX - 9, ph - 72, 18, 18);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.strokeRect(doorCenterX - 9, ph - 72, 18, 18);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(doorCenterX - 2, ph - 69, 4, 12);
        ctx.fillRect(doorCenterX - 6, ph - 65, 12, 4);
        // Unobstructed Top Banner!
        this.drawSignboard(ctx, Math.round(pw * 0.2), -2, Math.round(pw * 0.6), 22, 'RUGBY SCHOOL • EST. 1567', '#1e3a8a', '#fde047');
    }
    darken(hex, amount) {
        const clean = hex.replace('#', '');
        if (clean.length !== 6)
            return hex;
        const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
        const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
        const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
        return `rgb(${r},${g},${b})`;
    }
}
