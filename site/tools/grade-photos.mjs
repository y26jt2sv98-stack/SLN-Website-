// One grade for every photo on the site (system doc, "Colour direction: ONE palette").
// Reads src/assets/photos/**, writes graded copies to src/assets/photos-graded/** (same relative paths).
//   1. White balance: neutral to slightly cool (grey-world on the midtones, partly applied, then a small cool shift).
//   2. Saturation about -30%, with strong reds, oranges, greens and purples pulled further to neutral.
//      Skin tones (warm hues at moderate saturation) are protected: they lose much less.
//   3. Contrast: black point to --ink (#0b0b10), white point just under paper white, no crushed blacks or haze.
// Usage: node tools/grade-photos.mjs [only-matching-substring ...]
import sharp from 'sharp';
import { readdir, mkdir, stat } from 'node:fs/promises';
import { join, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'src/assets/photos'), OUT = join(root, 'src/assets/photos-graded');
const only = process.argv.slice(2);

// Tuning (first pass on community/fire, friends, hands, greet, cm-crowd, cities/china, developer-blue, earth-day; then adjusted:
// the grey-world balance was clamped after it warmed blue-lit photos, and saturated cyans and blues are calmed too, so SLN blue stays the only strong blue)
const T = {
  wb: 0.5,           // share of the grey-world correction applied
  wbMax: 0.035,      // ...clamped to ±3.5% per channel
  cool: 0.012,       // extra cool shift (blue up, red down), as a fraction
  sat: 0.70,         // global saturation multiplier (-30%)
  loud: 0.42,        // multiplier for strong reds / oranges / greens / purples
  skin: 0.88,        // multiplier for skin tones
  black: 11, white: 246, // output black / white points (ink, near paper)
  lo: 0.002, hi: 0.997,  // input percentiles mapped to them
};

async function files(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await files(p)));
    else if (/\.(webp|jpe?g|png)$/i.test(e.name)) out.push(p);
  }
  return out;
}

function hue(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 1e-6) return [0, 0];
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60; if (h < 0) h += 360;
  return [h, d / (mx + 1e-6)];
}
const band = (h, a, b, f = 12) => {   // soft membership of hue h in [a, b] (degrees, may wrap)
  const inr = (x) => (a <= b ? x >= a && x <= b : x >= a || x <= b);
  if (inr(h)) return 1;
  const dist = Math.min(...[a, b].map((e) => Math.min(Math.abs(h - e), 360 - Math.abs(h - e))));
  return Math.max(0, 1 - dist / f);
};

async function grade(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height, px = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) px[i] = data[i] / 255;

  // 1. white balance from the midtones
  let sr = 0, sg = 0, sb = 0, c = 0;
  for (let i = 0; i < n; i++) {
    const r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2], l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (l > 0.15 && l < 0.85) { sr += r; sg += g; sb += b; c++; }
  }
  const m = (sr + sg + sb) / 3 / (c || 1);
  // partial grey-world, clamped (a blue-lit room must not swing warm), then a small cool shift; red never raised
  const wbk = (mean) => 1 + Math.max(-T.wbMax, Math.min(T.wbMax, (m / (mean / (c || 1)) - 1) * T.wb));
  const kr = Math.min(1, wbk(sr)) - T.cool, kg = wbk(sg), kb = wbk(sb) + T.cool;

  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let r = px[i * 3] * kr, g = px[i * 3 + 1] * kg, b = px[i * 3 + 2] * kb;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // 2. saturation, by hue
    const [h, s] = hue(r, g, b);
    const skin = band(h, 8, 40, 10) * (s > 0.12 && s < 0.62 ? 1 : 0.25) * (l > 0.12 && l < 0.92 ? 1 : 0.3);
    const loud = Math.max(band(h, 340, 15), band(h, 15, 48) * (1 - skin), band(h, 75, 165), band(h, 255, 335), band(h, 170, 215) * 0.85, band(h, 215, 250) * 0.6) * Math.min(1, s * 2.2);
    let k = T.sat * (1 - loud) + T.sat * T.loud * loud;
    k = k * (1 - skin) + T.skin * skin;
    r = l + (r - l) * k; g = l + (g - l) * k; b = l + (b - l) * k;
    px[i * 3] = r; px[i * 3 + 1] = g; px[i * 3 + 2] = b; lum[i] = l;
  }

  // 3. contrast: map the percentiles of luminance to ink and near-white
  const hist = new Uint32Array(1024);
  for (let i = 0; i < n; i++) hist[Math.max(0, Math.min(1023, Math.round(lum[i] * 1023)))]++;
  const pct = (q) => { let acc = 0; for (let i = 0; i < 1024; i++) { acc += hist[i]; if (acc >= q * n) return i / 1023; } return 1; };
  const lo = pct(T.lo), hi = Math.max(lo + 0.2, pct(T.hi));
  const B = T.black / 255, Wt = T.white / 255;
  const out = Buffer.alloc(n * 3);
  for (let i = 0; i < n * 3; i++) {
    let v = (px[i] - lo) / (hi - lo);
    v = B + Math.max(0, v) * (Wt - B);
    out[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }
  const dest = join(OUT, relative(SRC, file));
  await mkdir(dirname(dest), { recursive: true });
  const img = sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
  const ext = extname(dest).toLowerCase();
  await (ext === '.webp' ? img.webp({ quality: 90 }) : ext === '.png' ? img.png() : img.jpeg({ quality: 90 })).toFile(dest);
  return dest;
}

const all = (await files(SRC)).filter((f) => !only.length || only.some((o) => f.includes(o)));
for (const f of all) {
  const t = Date.now(); const d = await grade(f);
  console.log(relative(root, d), (await stat(d)).size >> 10, 'KB', Date.now() - t, 'ms');
}
