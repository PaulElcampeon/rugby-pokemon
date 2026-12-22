import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Usage: node tools/extract_sprites.mjs <mode: sprite|tile> <inPath> <outPath> <maxW> <maxH>
const [, , mode, inPath, outPath, maxWStr, maxHStr] = process.argv;
const maxW = Number(maxWStr) || 256;
const maxH = Number(maxHStr) || 256;

if (!mode || !inPath || !outPath) {
  console.error('Usage: node tools/extract_sprites.mjs <sprite|tile> <in> <out> <maxW> <maxH>');
  process.exit(1);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });

if (mode === 'tile') {
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', inPath,
    '-vf', `scale=${maxW}:${maxH}:flags=lanczos`,
    outPath
  ]);
  console.log(`TILE OK: ${outPath} (${maxW}x${maxH})`);
  process.exit(0);
}

// Probe exact source dimensions using ffprobe
const probeOut = execFileSync('ffprobe', [
  '-v', 'error', '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', inPath
], { encoding: 'utf8' }).trim();
const [w, h] = probeOut.split('x').map(Number);

// Decode JPG/PNG to raw RGBA buffer via ffmpeg
const rgba = execFileSync('ffmpeg', [
  '-v', 'error', '-i', inPath, '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'
], { maxBuffer: 64 * 1024 * 1024 });

// Sample corner background color (pure magenta #FF00FF)
const sample = (x, y) => {
  const i = (y * w + x) * 4;
  return [rgba[i], rgba[i + 1], rgba[i + 2]];
};
const corners = [sample(2, 2), sample(w - 3, 2), sample(2, h - 3), sample(w - 3, h - 3)];
const bgR = Math.round(corners.reduce((s, c) => s + c[0], 0) / 4);
const bgG = Math.round(corners.reduce((s, c) => s + c[1], 0) / 4);
const bgB = Math.round(corners.reduce((s, c) => s + c[2], 0) / 4);

const isBg = (idx) => {
  const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2], a = rgba[idx + 3];
  if (a < 16) return true;
  const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
  if (dist < 105) return true;
  // Catch JPEG-compressed magenta edge bleed near pure #FF00FF
  if (bgR > 180 && bgB > 180 && bgG < 90) {
    if (r > 150 && b > 140 && g < Math.min(r, b) - 48) return true;
  }
  return false;
};

// Border-seeded BFS flood-fill (never eats interior pink flowers or brickwork!)
const visited = new Uint8Array(w * h);
const queue = new Int32Array(w * h);
let qHead = 0, qTail = 0;

const pushIfBg = (x, y) => {
  const pos = y * w + x;
  if (visited[pos]) return;
  if (isBg(pos * 4)) {
    visited[pos] = 1;
    queue[qTail++] = pos;
  }
};

for (let x = 0; x < w; x++) { pushIfBg(x, 0); pushIfBg(x, h - 1); }
for (let y = 0; y < h; y++) { pushIfBg(0, y); pushIfBg(w - 1, y); }

while (qHead < qTail) {
  const pos = queue[qHead++];
  const cx = pos % w;
  const cy = (pos / w) | 0;
  if (cx > 0) pushIfBg(cx - 1, cy);
  if (cx < w - 1) pushIfBg(cx + 1, cy);
  if (cy > 0) pushIfBg(cx, cy - 1);
  if (cy < h - 1) pushIfBg(cx, cy + 1);
}

for (let p = 0; p < w * h; p++) {
  const idx = p * 4;
  if (visited[p]) {
    rgba[idx] = 0; rgba[idx + 1] = 0; rgba[idx + 2] = 0; rgba[idx + 3] = 0;
  } else {
    // Also remove enclosed pure-magenta holes (e.g. between tree branches or railing gaps!)
    const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2];
    if (bgR > 180 && bgB > 180 && bgG < 90 && r > 185 && b > 175 && g < 85 && g < Math.min(r, b) - 95) {
      rgba[idx] = 0; rgba[idx + 1] = 0; rgba[idx + 2] = 0; rgba[idx + 3] = 0;
    }
  }
}

// 2-pass anti-halo edge de-fringe for ultra-crisp dark outlines (zero pink halo!)
for (let pass = 0; pass < 2; pass++) {
  const toClear = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      const idx = p * 4;
      if (rgba[idx + 3] === 0) continue;
      const adjTransparent =
        rgba[((y - 1) * w + x) * 4 + 3] === 0 ||
        rgba[((y + 1) * w + x) * 4 + 3] === 0 ||
        rgba[(y * w + x - 1) * 4 + 3] === 0 ||
        rgba[(y * w + x + 1) * 4 + 3] === 0;
      if (!adjTransparent) continue;
      const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2];
      if (r > g + 35 && b > g + 30 && r + b > 200) {
        toClear.push(idx);
      } else if (r > g + 16 && b > g + 14) {
        // Desaturate magenta fringe into crisp dark charcoal outline
        const lum = Math.max(18, Math.min(72, g));
        rgba[idx] = lum; rgba[idx + 1] = lum; rgba[idx + 2] = lum;
      }
    }
  }
  for (const idx of toClear) {
    rgba[idx] = 0; rgba[idx + 1] = 0; rgba[idx + 2] = 0; rgba[idx + 3] = 0;
  }
}

// Tight bounding box crop
let minX = w, minY = h, maxX = -1, maxY = -1;
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    if (rgba[(y * w + x) * 4 + 3] > 20) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

const cw = maxX - minX + 1;
const ch = maxY - minY + 1;
const cropped = Buffer.allocUnsafe(cw * ch * 4);
for (let y = 0; y < ch; y++) {
  const srcStart = ((minY + y) * w + minX) * 4;
  rgba.copy(cropped, y * cw * 4, srcStart, srcStart + cw * 4);
}

const scale = Math.min(maxW / cw, maxH / ch, 1);
const outW = Math.max(1, Math.round(cw * scale));
const outH = Math.max(1, Math.round(ch * scale));

execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${cw}x${ch}`, '-i', 'pipe:0',
  '-vf', `scale=${outW}:${outH}:flags=lanczos`,
  outPath
], { input: cropped });

console.log(`SPRITE OK: ${outPath} (${outW}x${outH} from ${cw}x${ch})`);
