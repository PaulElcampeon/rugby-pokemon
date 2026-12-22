function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    return [c, ctx];
}
// =========================================================
// HEARTGOLD / MINISH-CAP ANATOMICAL CHIBI CHARACTER RENDERER
// =========================================================
export function renderHeartGoldCharacter(kind, dir, stepFrame) {
    const f = stepFrame % 4;
    const [c, ctx] = makeCanvas(36, 48);
    const palettes = {
        player: { hair: '#2e1f17', hairHi: '#593e30', hat: '#dc2626', coat: '#2563eb', coatDark: '#1d4ed8', shirt: '#f8fafc', pants: '#1e293b', skin: '#f7d3a8', eye: '#1d4ed8' },
        shopkeeper: { hair: '#4a321f', hairHi: '#785538', coat: '#16a34a', coatDark: '#15803d', shirt: '#fef08a', pants: '#334155', skin: '#f2c89b', eye: '#15803d' },
        barista: { hair: '#3b2416', hairHi: '#6b452d', hat: '#292524', coat: '#78350f', coatDark: '#572409', shirt: '#f5f5f4', pants: '#1c1917', skin: '#e8b98b', eye: '#78350f' },
        landlord: { hair: '#94a3b8', hairHi: '#cbd5e1', coat: '#991b1b', coatDark: '#7f1d1d', shirt: '#fde68a', pants: '#27272a', skin: '#f2c394', eye: '#334155' },
        bookseller: { hair: '#57534e', hairHi: '#8a847e', coat: '#854d0e', coatDark: '#633809', shirt: '#ecfccb', pants: '#3f3f46', skin: '#f7d3a8', eye: '#422006' },
        cobbler: { hair: '#27272a', hairHi: '#52525b', coat: '#b45309', coatDark: '#853c06', shirt: '#fed7aa', pants: '#1e293b', skin: '#e8b485', eye: '#1e293b' },
        vicar: { hair: '#cbd5e1', hairHi: '#f1f5f9', coat: '#18181b', coatDark: '#09090b', shirt: '#ffffff', pants: '#09090b', skin: '#f7d3a8', eye: '#334155' },
        curator: { hair: '#581c87', hairHi: '#9333ea', coat: '#4f46e5', coatDark: '#3730a3', shirt: '#e0e7ff', pants: '#1e1b4b', skin: '#ebba8f', eye: '#4f46e5' },
        coach: { hair: '#451a03', hairHi: '#78350f', hat: '#1e3a8a', coat: '#1e3a8a', coatDark: '#172554', shirt: '#facc15', pants: '#f8fafc', skin: '#f0c090', eye: '#1e3a8a' },
        trader: { hair: '#7c2d12', hairHi: '#b45309', hat: '#15803d', coat: '#16a34a', coatDark: '#166534', shirt: '#fef9c3', pants: '#334155', skin: '#f2c89b', eye: '#166534' },
        townsperson_a: { hair: '#b45309', hairHi: '#f59e0b', coat: '#ec4899', coatDark: '#be185d', shirt: '#fce7f3', pants: '#334155', skin: '#f7d3a8', eye: '#be185d' },
        townsperson_b: { hair: '#1e293b', hairHi: '#475569', coat: '#0d9488', coatDark: '#0f766e', shirt: '#ccfbf1', pants: '#1e293b', skin: '#c68642', eye: '#0f172a' },
        student: { hair: '#78350f', hairHi: '#b45309', coat: '#1e3a8a', coatDark: '#172554', shirt: '#ef4444', pants: '#334155', skin: '#f7d3a8', eye: '#1e3a8a' },
        walker: { hair: '#475569', hairHi: '#94a3b8', coat: '#ca8a04', coatDark: '#a16207', shirt: '#fef9c3', pants: '#3f3f46', skin: '#e8b98b', eye: '#334155' },
        artist: { hair: '#1f2937', hairHi: '#4b5563', hat: '#7e22ce', coat: '#9333ea', coatDark: '#6b21a8', shirt: '#f3e8ff', pants: '#1e293b', skin: '#f7d3a8', eye: '#7e22ce' }
    };
    const p = palettes[kind];
    const bob = f === 1 || f === 3 ? -2 : 0;
    const cx = 18;
    // Soft elliptical contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    ctx.ellipse(cx, 43, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Animated Legs & Trainers/Shoes
    const leftSwing = f === 1 ? -2.5 : f === 3 ? 1.5 : 0;
    const rightSwing = f === 3 ? -2.5 : f === 1 ? 1.5 : 0;
    const drawLeg = (lx, ly) => {
        ctx.fillStyle = p.pants;
        ctx.beginPath();
        ctx.roundRect(lx, ly, 5.5, 7, 2);
        ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Shoe with white trainer sole
        ctx.fillStyle = kind === 'player' ? '#dc2626' : '#334155';
        ctx.beginPath();
        ctx.roundRect(lx - 0.5, ly + 5.5, 6.5, 4, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(lx, ly + 8, 5, 1.3);
    };
    drawLeg(cx - 6.5, 34 + leftSwing);
    drawLeg(cx + 1, 34 + rightSwing);
    // Sculpted Jacket Torso (rounded chibi proportions, NOT boxy!)
    const torsoY = 23 + bob;
    ctx.fillStyle = p.coat;
    ctx.beginPath();
    ctx.roundRect(cx - 8, torsoY, 16, 13, 5);
    ctx.fill();
    // Coat shadow along bottom edge
    ctx.fillStyle = p.coatDark;
    ctx.fillRect(cx - 7, torsoY + 9, 14, 3);
    // Inner shirt + collar V
    if (dir !== 'up') {
        ctx.fillStyle = p.shirt;
        ctx.beginPath();
        ctx.moveTo(cx - 3.5, torsoY + 1);
        ctx.lineTo(cx + 3.5, torsoY + 1);
        ctx.lineTo(cx + 2.5, torsoY + 11);
        ctx.lineTo(cx - 2.5, torsoY + 11);
        ctx.closePath();
        ctx.fill();
    }
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 8, torsoY, 16, 13, 5);
    ctx.stroke();
    // Swinging Rounded Arms & Hands
    const drawArm = (ax, ay) => {
        ctx.fillStyle = p.coat;
        ctx.beginPath();
        ctx.roundRect(ax, ay, 4.5, 8.5, 2.5);
        ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = p.skin;
        ctx.beginPath();
        ctx.arc(ax + 2.2, ay + 8.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    };
    drawArm(cx - 11.5, torsoY + 1 - leftSwing * 0.6);
    drawArm(cx + 7, torsoY + 1 - rightSwing * 0.6);
    // Trainer Backpack when facing away!
    if (dir === 'up' && kind === 'player') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(cx - 6.5, torsoY + 2, 13, 9.5, 3);
        ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - 4.5, torsoY + 4.5, 9, 2);
    }
    // Sculpted Oval Anime/HeartGold Head
    const headY = 14 + bob;
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.ellipse(cx, headY, 9.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Subtle chin warmth shadow
    ctx.fillStyle = 'rgba(180, 100, 60, 0.18)';
    ctx.beginPath();
    ctx.arc(cx, headY + 3, 7, 0.2, Math.PI - 0.2);
    ctx.fill();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(cx, headY, 9.5, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Layered Hair & Hats
    if (dir === 'up') {
        ctx.fillStyle = p.hair;
        ctx.beginPath();
        ctx.arc(cx, headY - 1, 9.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.hairHi;
        ctx.beginPath();
        ctx.ellipse(cx, headY - 5, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, headY - 1, 9.8, 0, Math.PI * 2);
        ctx.stroke();
    }
    else if (dir === 'down') {
        // Expressive Pokémon eyes with iris & specular shine!
        for (const ex of [cx - 3.8, cx + 3.8]) {
            ctx.fillStyle = '#111827';
            ctx.beginPath();
            ctx.ellipse(ex, headY + 1.5, 1.9, 2.6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = p.eye;
            ctx.fillRect(ex - 1, headY + 1.8, 2, 1.5);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ex - 1, headY - 0.2, 1.3, 1.4);
        }
        // Rosy cheeks + tiny smile
        ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
        ctx.fillRect(cx - 7, headY + 3.8, 2.5, 1.5);
        ctx.fillRect(cx + 4.5, headY + 3.8, 2.5, 1.5);
        // Swept hair bangs
        ctx.fillStyle = p.hair;
        ctx.beginPath();
        ctx.arc(cx, headY - 2, 10, Math.PI * 0.92, Math.PI * 2.08);
        ctx.lineTo(cx + 7, headY - 1);
        ctx.lineTo(cx + 3, headY - 4);
        ctx.lineTo(cx, headY - 1);
        ctx.lineTo(cx - 4, headY - 4);
        ctx.lineTo(cx - 8, headY - 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.4;
        ctx.stroke();
    }
    else {
        const faceSign = dir === 'right' ? 1 : -1;
        // Side profile eye
        const ex = cx + faceSign * 4.5;
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.ellipse(ex, headY + 1.5, 1.7, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex + (faceSign > 0 ? 0 : -1), headY - 0.2, 1.2, 1.4);
        // Swept side hair
        ctx.fillStyle = p.hair;
        ctx.beginPath();
        ctx.arc(cx - faceSign * 2, headY - 1.5, 9.5, 0, Math.PI * 2);
        ctx.fill();
        // Carve face cheek cleanly
        ctx.fillStyle = p.skin;
        ctx.beginPath();
        ctx.arc(cx + faceSign * 4, headY + 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        // Re-draw eye on top
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.ellipse(ex, headY + 1.5, 1.7, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex + (faceSign > 0 ? 0 : -1), headY - 0.2, 1.2, 1.3);
    }
    // Sculpted Trainer Cap / Hat with Visor & Poké-Emblem!
    if (p.hat) {
        ctx.fillStyle = p.hat;
        ctx.beginPath();
        ctx.arc(cx, headY - 4.5, 10.2, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Cap visor bill
        const vx = dir === 'left' ? cx - 13 : dir === 'right' ? cx - 1 : cx - 8;
        const vw = dir === 'left' || dir === 'right' ? 14 : 16;
        ctx.fillStyle = p.hat;
        ctx.beginPath();
        ctx.roundRect(vx, headY - 6, vw, 4, 2);
        ctx.fill();
        ctx.stroke();
        if (dir === 'down') {
            // Crisp white half-moon Trainer emblem on front of cap!
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx, headY - 6.5, 3.2, Math.PI, Math.PI * 2);
            ctx.fill();
        }
    }
    return c;
}
// =========================================================
// CEL-SHADED 128x128 SUGIMORI-STYLE WARWICKSHIRE CRITTERS!
// =========================================================
export function renderSugimoriCritter(species) {
    const [c, ctx] = makeCanvas(128, 128);
    const p = species.primaryColor;
    const s = species.secondaryColor;
    const a = species.accentColor;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Soft contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(64, 112, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    const outline = (w = 3.5) => {
        ctx.strokeStyle = '#1e1b18';
        ctx.lineWidth = w;
        ctx.stroke();
    };
    const drawAnimeEye = (x, y, r = 6.5) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(x, y, r * 0.85, r, 0, 0, Math.PI * 2);
        ctx.fill();
        outline(2.2);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(x + 0.5, y + 0.5, r * 0.55, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x - 1.5, y - 2, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
    };
    switch (species.id) {
        case 'scrumling': {
            // Dynamic fierce-cute Rugby Bear/Terrier Cub clutching a laced Gilbert Rugby Ball!
            // Ears
            for (const [ex, rot] of [[38, -0.35], [86, 0.35]]) {
                ctx.save();
                ctx.translate(ex, 26);
                ctx.rotate(rot);
                ctx.fillStyle = p;
                ctx.beginPath();
                ctx.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2);
                ctx.fill();
                outline();
                ctx.fillStyle = a;
                ctx.beginPath();
                ctx.ellipse(0, 2, 6, 9, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            // Legs
            for (const lx of [46, 78]) {
                ctx.fillStyle = '#78350f';
                ctx.beginPath();
                ctx.ellipse(lx, 102, 12, 10, 0, 0, Math.PI * 2);
                ctx.fill();
                outline();
            }
            // Muscular cub body with cream & crimson Rugby jersey chest!
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(62, 78, 30, 26, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            ctx.fillStyle = s;
            ctx.beginPath();
            ctx.ellipse(62, 80, 20, 18, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = a; // Rugby jersey stripes!
            ctx.fillRect(46, 74, 32, 7);
            ctx.fillRect(48, 86, 28, 5);
            // Rounded expressive head
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(62, 46, 28, 23, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            // Cream snout + cute dark nose + confident grin
            ctx.fillStyle = s;
            ctx.beginPath();
            ctx.ellipse(62, 54, 15, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#1e1b18';
            ctx.beginPath();
            ctx.ellipse(62, 50, 5, 3.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#1e1b18';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(62, 54, 6, 0.2, Math.PI - 0.2);
            ctx.stroke();
            drawAnimeEye(49, 43, 6.5);
            drawAnimeEye(75, 43, 6.5);
            // Left arm raised in cheer, right arm clutching oval Gilbert Rugby Ball!
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(31, 70, 10, 14, -0.5, 0, Math.PI * 2);
            ctx.fill();
            outline();
            // Oval laced Gilbert Leather Rugby Ball!
            ctx.save();
            ctx.translate(94, 72);
            ctx.rotate(-0.3);
            ctx.fillStyle = '#d97706';
            ctx.beginPath();
            ctx.ellipse(0, 0, 21, 13, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(-10, -2, 20, 4);
            for (let lx = -6; lx <= 6; lx += 4)
                ctx.fillRect(lx, -5, 2, 10);
            ctx.restore();
            break;
        }
        case 'clockhoot': {
            // Majestic Golden Victorian Clock-Tower Owl!
            // Spread wings
            for (const [wx, rot] of [[24, 0.35], [104, -0.35]]) {
                ctx.save();
                ctx.translate(wx, 66);
                ctx.rotate(rot);
                ctx.fillStyle = a;
                ctx.beginPath();
                ctx.ellipse(0, 0, 16, 30, 0, 0, Math.PI * 2);
                ctx.fill();
                outline();
                ctx.restore();
            }
            // Plump golden owl body
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(64, 64, 34, 42, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            // Ear feather tufts
            ctx.fillStyle = a;
            ctx.beginPath();
            ctx.moveTo(36, 34);
            ctx.lineTo(28, 12);
            ctx.lineTo(50, 24);
            ctx.closePath();
            ctx.fill();
            outline();
            ctx.beginPath();
            ctx.moveTo(92, 34);
            ctx.lineTo(100, 12);
            ctx.lineTo(78, 24);
            ctx.closePath();
            ctx.fill();
            outline();
            // Ornate Victorian Clock-Face Chest!
            ctx.fillStyle = '#eab308';
            ctx.beginPath();
            ctx.arc(64, 76, 22, 0, Math.PI * 2);
            ctx.fill();
            outline(2.8);
            ctx.fillStyle = s;
            ctx.beginPath();
            ctx.arc(64, 76, 17, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(64, 76);
            ctx.lineTo(64, 63);
            ctx.moveTo(64, 76);
            ctx.lineTo(75, 76);
            ctx.stroke();
            drawAnimeEye(50, 44, 8);
            drawAnimeEye(78, 44, 8);
            // Curved golden beak
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(58, 48);
            ctx.lineTo(70, 48);
            ctx.lineTo(64, 58);
            ctx.closePath();
            ctx.fill();
            outline(2.2);
            // Talons
            for (const tx of [50, 78]) {
                ctx.fillStyle = '#f59e0b';
                ctx.beginPath();
                ctx.ellipse(tx, 106, 9, 5, 0, 0, Math.PI * 2);
                ctx.fill();
                outline(2.2);
            }
            break;
        }
        case 'spirefox': {
            // Sleek Warwickshire Red-Brick Fox with blazing flame plume tail!
            // Fiery curving tail
            ctx.fillStyle = a;
            ctx.beginPath();
            ctx.moveTo(76, 82);
            ctx.bezierCurveTo(116, 78, 122, 26, 92, 22);
            ctx.bezierCurveTo(86, 42, 92, 58, 72, 70);
            ctx.closePath();
            ctx.fill();
            outline();
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(98, 46, 10, 16, 0.3, 0, Math.PI * 2);
            ctx.fill();
            // Fox body + cream ruff
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(58, 82, 28, 22, -0.1, 0, Math.PI * 2);
            ctx.fill();
            outline();
            ctx.fillStyle = s;
            ctx.beginPath();
            ctx.ellipse(48, 74, 15, 16, 0.2, 0, Math.PI * 2);
            ctx.fill();
            // Tall pointed fox ears
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.moveTo(32, 42);
            ctx.lineTo(24, 10);
            ctx.lineTo(48, 28);
            ctx.closePath();
            ctx.fill();
            outline();
            ctx.beginPath();
            ctx.moveTo(64, 34);
            ctx.lineTo(76, 10);
            ctx.lineTo(74, 42);
            ctx.closePath();
            ctx.fill();
            outline();
            // Fox head
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(50, 48, 24, 20, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            ctx.fillStyle = s;
            ctx.beginPath();
            ctx.ellipse(46, 56, 16, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(41, 53, 4, 0, Math.PI * 2);
            ctx.fill();
            drawAnimeEye(40, 44, 6);
            drawAnimeEye(60, 44, 6);
            for (const lx of [42, 70]) {
                ctx.fillStyle = '#7c2d12';
                ctx.beginPath();
                ctx.roundRect(lx - 6, 94, 12, 16, 5);
                ctx.fill();
                outline(2.5);
            }
            break;
        }
        case 'bramblehog': {
            // Adorable lush Caldecott Park Hedgerow Hedgehog with flowers & blackberries!
            // Scalloped leafy back quills
            ctx.fillStyle = '#14532d';
            ctx.beginPath();
            ctx.ellipse(64, 62, 46, 38, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            ctx.fillStyle = p;
            for (const [qx, qy, qr] of [[34, 48, 16], [52, 34, 18], [76, 34, 18], [94, 50, 16], [64, 54, 26]]) {
                ctx.beginPath();
                ctx.arc(qx, qy, qr, 0, Math.PI * 2);
                ctx.fill();
            }
            // Wild berries & blossoms nestled in quills!
            for (const [bx, by, bc] of [[42, 38, '#ec4899'], [66, 26, '#facc15'], [88, 42, '#fb7185'], [54, 44, '#a855f7']]) {
                ctx.fillStyle = bc;
                ctx.beginPath();
                ctx.arc(bx, by, 6, 0, Math.PI * 2);
                ctx.fill();
                outline(2);
            }
            // Soft cream face & belly
            ctx.fillStyle = s;
            ctx.beginPath();
            ctx.ellipse(64, 78, 30, 22, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            drawAnimeEye(50, 74, 6.5);
            drawAnimeEye(78, 74, 6.5);
            ctx.fillStyle = a;
            ctx.beginPath();
            ctx.ellipse(64, 82, 6, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            outline(2);
            for (const lx of [44, 84]) {
                ctx.fillStyle = a;
                ctx.beginPath();
                ctx.ellipse(lx, 102, 10, 7, 0, 0, Math.PI * 2);
                ctx.fill();
                outline(2.5);
            }
            break;
        }
        case 'avondrake': {
            // Sleek River Avon Pond Drake!
            ctx.fillStyle = a;
            ctx.beginPath();
            ctx.moveTo(84, 82);
            ctx.quadraticCurveTo(118, 72, 114, 46);
            ctx.quadraticCurveTo(96, 62, 80, 68);
            ctx.closePath();
            ctx.fill();
            outline();
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(60, 78, 30, 24, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            ctx.fillStyle = s;
            ctx.beginPath();
            ctx.ellipse(58, 82, 20, 15, 0, 0, Math.PI * 2);
            ctx.fill();
            // Emerald dorsal fin crest
            ctx.fillStyle = a;
            ctx.beginPath();
            ctx.moveTo(52, 24);
            ctx.lineTo(64, 10);
            ctx.lineTo(74, 28);
            ctx.closePath();
            ctx.fill();
            outline();
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(60, 44, 24, 21, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            drawAnimeEye(48, 42, 6.5);
            drawAnimeEye(72, 42, 6.5);
            for (const lx of [44, 76]) {
                ctx.fillStyle = p;
                ctx.beginPath();
                ctx.ellipse(lx, 103, 11, 7, 0, 0, Math.PI * 2);
                ctx.fill();
                outline(2.5);
            }
            break;
        }
        default: {
            // WEBBKIT — Legendary Golden-and-Navy Electric Terrier Spirit!
            // Crackling lightning bolt tail!
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.moveTo(82, 76);
            ctx.lineTo(106, 54);
            ctx.lineTo(96, 54);
            ctx.lineTo(116, 26);
            ctx.lineTo(90, 48);
            ctx.lineTo(100, 48);
            ctx.lineTo(78, 66);
            ctx.closePath();
            ctx.fill();
            outline(2.8);
            // Body + Rugby School Navy & Gold scarf!
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(58, 78, 28, 22, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            ctx.fillStyle = a;
            ctx.beginPath();
            ctx.roundRect(36, 58, 44, 14, 6);
            ctx.fill();
            outline(2.5);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(42, 63, 32, 4);
            // Pointy terrier ears
            ctx.fillStyle = a;
            ctx.beginPath();
            ctx.moveTo(36, 38);
            ctx.lineTo(28, 12);
            ctx.lineTo(50, 26);
            ctx.closePath();
            ctx.fill();
            outline();
            ctx.beginPath();
            ctx.moveTo(80, 38);
            ctx.lineTo(88, 12);
            ctx.lineTo(66, 26);
            ctx.closePath();
            ctx.fill();
            outline();
            // Golden head
            ctx.fillStyle = p;
            ctx.beginPath();
            ctx.ellipse(58, 44, 25, 20, 0, 0, Math.PI * 2);
            ctx.fill();
            outline();
            drawAnimeEye(47, 42, 6.5);
            drawAnimeEye(69, 42, 6.5);
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.ellipse(58, 50, 4.5, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            for (const lx of [44, 72]) {
                ctx.fillStyle = a;
                ctx.beginPath();
                ctx.roundRect(lx - 6, 94, 12, 16, 5);
                ctx.fill();
                outline(2.5);
            }
            break;
        }
    }
    return c;
}
