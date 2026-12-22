import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, 'public');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

copyRecursive(path.join(root, 'index.html'), path.join(out, 'index.html'));
copyRecursive(path.join(root, 'src', 'styles.css'), path.join(out, 'src', 'styles.css'));
copyRecursive(path.join(root, 'dist'), path.join(out, 'dist'));
copyRecursive(path.join(root, 'assets', 'sprites'), path.join(out, 'assets', 'sprites'));

console.log('Built clean Cloudflare static bundle in ./public');
