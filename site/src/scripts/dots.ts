// SLN dot visuals: the look of the Project 2030 film, for any page.
// Each <div class="dots" data-scene="…"> gets a canvas drawn live. Its state depends on how far the element has
// travelled through the screen (p, 0 to 1), plus a slow idle drift. Scrolling back plays it backwards.
// Every scene is 3D-feeling (perspective, depth by size and opacity), reversible with scroll, paused off-screen, and a
// still final frame under reduced motion. Colours come only from the palette tokens.
// Scenes: gather (people find each other: groups form, link, and blue spreads through the links), globe (dotted world, real branch pins, blue spreading out), map (the same, flat),
// network (scattered dots gather into the branches, then join into one), rings (one disc per branch, plus "Yours?"),
// merge (separate clusters become one).
import { MASK } from '../data/landmask';

type V3 = [number, number, number];
type Pin = { name: string; lon: number; lat: number };
const D = Math.PI / 180, GA = Math.PI * (3 - Math.sqrt(5)), N = 12000, TAU = Math.PI * 2;
const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sm = (a: number, b: number, v: number) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const vec = (lo: number, la: number): V3 => { lo *= D; la *= D; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
const ang = (a: V3, b: V3) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const ease = (t: number) => 1 - Math.pow(1 - cl(t), 4);

/* Colours come only from the palette tokens in global.css (read at runtime). Depth is opacity, never extra colours. */
type Theme = { ink: string; soft: string; land: string; faint: string; lit: string; pin: string; a: string; b: string; ring: string };
function theme(dark: boolean): Theme {
  const cs = getComputedStyle(document.documentElement), v = (n: string) => cs.getPropertyValue(n).trim();
  return dark
    ? { ink: v('--on-night'), soft: v('--on-night-2'), land: v('--dot'), faint: v('--ink-2'), lit: v('--blue'), pin: v('--blue'), a: v('--ink-2'), b: v('--ink'), ring: v('--ink-2') }
    : { ink: v('--ink'), soft: v('--muted'), land: v('--dot'), faint: v('--dot-2'), lit: v('--blue'), pin: v('--blue'), a: v('--white'), b: v('--line'), ring: v('--dot-2') };
}

let LAND: { v: V3; lo: number; la: number; d: number; s: number }[] | null = null;
function land() {
  if (LAND) return LAND;
  const bits = atob(MASK), r = rng(7);
  LAND = [];
  for (let i = 0; i < N; i++) if ((bits.charCodeAt(i >> 3) >> (i & 7)) & 1) {
    const la = Math.asin(1 - 2 * (i + 0.5) / N) / D, lo = ((((i * GA) / D + 180) % 360) + 360) % 360 - 180;
    LAND.push({ v: vec(lo, la), lo, la, d: r(), s: r() - 0.5 });
  }
  return LAND;
}

/* Many small circles of one colour and alpha drawn as one path; faint (far) groups first, so depth reads back to front. */
class Batch {
  g = new Map<string, number[]>();
  add(colour: string, alpha: number, x: number, y: number, r: number) {
    const q = Math.round(cl(alpha) * 10); if (q < 1 || r <= 0) return;
    const k = q + '|' + colour;
    let a = this.g.get(k); if (!a) this.g.set(k, (a = []));
    a.push(x, y, r);
  }
  flush(ctx: CanvasRenderingContext2D) {
    [...this.g.keys()].sort((x, y) => parseInt(x) - parseInt(y)).forEach((k) => {
      const a = this.g.get(k)!, i = k.indexOf('|'); ctx.fillStyle = k.slice(i + 1); ctx.globalAlpha = +k.slice(0, i) / 10; ctx.beginPath();
      for (let n = 0; n < a.length; n += 3) { ctx.moveTo(a[n] + a[n + 2], a[n + 1]); ctx.arc(a[n], a[n + 1], a[n + 2], 0, TAU); }
      ctx.fill();
    });
    this.g.clear(); ctx.globalAlpha = 1;
  }
}

/* A perspective camera: yaw about the vertical axis, pitch (positive looks down from above), distance in units. */
class Cam {
  X = 0; Y = 0; S = 1; dist = 5; cy = 1; sy = 0; cp = 1; sp = 0;
  set(X: number, Y: number, S: number, yaw: number, pitch: number, dist = 5) {
    this.X = X; this.Y = Y; this.S = S; this.dist = dist; this.cy = Math.cos(yaw); this.sy = Math.sin(yaw); this.cp = Math.cos(pitch); this.sp = Math.sin(pitch); return this;
  }
  /* screen x, screen y, depth towards the viewer (-1 far … 1 near), perspective scale */
  p(x: number, y: number, z: number, o: number[] = [0, 0, 0, 0]) {
    const x1 = x * this.cy + z * this.sy, z1 = -x * this.sy + z * this.cy, y2 = y * this.cp - z1 * this.sp, z2 = y * this.sp + z1 * this.cp;
    const k = this.dist / (this.dist - z2); o[0] = this.X + x1 * this.S * k; o[1] = this.Y - y2 * this.S * k; o[2] = z2; o[3] = k; return o;
  }
  /* how much a surface normal faces the viewer */
  face(nx: number, ny: number, nz: number) { const z1 = -nx * this.sy + nz * this.cy; return ny * this.sp + z1 * this.cp; }
}
/* evenly spread points on a unit sphere */
const fib = (k: number, n: number): V3 => { const y = 1 - (2 * (k + 0.5)) / n, r = Math.sqrt(1 - y * y), a = k * GA; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
/* the film's depth look: a dot on a surface (facing 1 = towards us) */
const faceAlpha = (f: number) => (f > 0 ? 0.35 + 0.65 * Math.min(1, f * 1.6) : 0.1 + 0.08 * f);

/* points evenly spread over a disc (sunflower) */
const disc = (k: number, n: number, R: number): [number, number] => { const r = R * Math.sqrt((k + 0.5) / n), a = k * GA; return [Math.cos(a) * r, Math.sin(a) * r]; };

type Ctx = { ctx: CanvasRenderingContext2D; W: number; H: number; p: number; sec: number; arrive: number; C: Theme; font: string; el: HTMLElement };
type Scene = (x: Ctx) => void;

/* ---------- globe and map: dotted land, real branches, links, blue spreading out from every branch ---------- */
function world(el: HTMLElement, flat: boolean): Scene {
  const pins: Pin[] = JSON.parse(el.dataset.pins || '[]');
  const pv = pins.map((p) => vec(p.lon, p.lat));
  const L = land().map((d) => ({ ...d, near: Math.min(...pv.map((v) => ang(v, d.v))) })).filter((d) => !flat || d.la > -57);
  const r = rng(19), scatter = L.map(() => [r(), r()]);
  /* each branch linked to its nearest neighbours, and the UK to the rest */
  const links: [number, number][] = [], seen = new Set<string>();
  pv.forEach((a, i) => pv.map((b, j) => [ang(a, b), j] as [number, number]).filter(([, j]) => j !== i).sort((x, y) => x[0] - y[0]).slice(0, 2)
    .forEach(([, j]) => { const k = Math.min(i, j) + '-' + Math.max(i, j); if (!seen.has(k)) { seen.add(k); links.push([i, j]); } }));
  /* the UK branches joined to the Asia-Pacific ones (Alex, 2026-12-12): every UK branch to its nearest APAC branch,
     and London to all of them */
  const uk = pins.map((q, i) => (q.lon < 5 ? i : -1)).filter((i) => i >= 0), ap = pins.map((q, i) => (q.lon > 40 ? i : -1)).filter((i) => i >= 0);
  const join = (i: number, j: number) => { const k = Math.min(i, j) + '-' + Math.max(i, j); if (!seen.has(k)) { seen.add(k); links.push([i, j]); } };
  const lon = pins.findIndex((q) => q.name === 'London');
  if (ap.length) {
    uk.forEach((i) => join(i, ap.slice().sort((x, y) => ang(pv[i], pv[x]) - ang(pv[i], pv[y]))[0]));
    if (lon >= 0) ap.forEach((j) => join(lon, j));
  }
  const arcs = links.map(([i, j]) => {
    const a = pv[i], b = pv[j], w = ang(a, b), pts: V3[] = [], n = Math.max(8, Math.round(w * 30));
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = Math.sin(w) || 1, f = Math.sin((1 - t) * w) / s, g = Math.sin(t * w) / s, h = 1.004 + Math.sin(Math.PI * t) * w * 0.1;
      pts.push([(a[0] * f + b[0] * g) * h, (a[1] * f + b[1] * g) * h, (a[2] * f + b[2] * g) * h]);
    }
    return { pts, ll: [pins[i], pins[j]], o: r() };
  });
  const lon0 = +(el.dataset.lon0 ?? 10), lon1 = +(el.dataset.lon1 ?? 70), lat0 = +(el.dataset.lat ?? 24);

  return ({ ctx, W, H, p, sec, arrive, C }) => {
    const grow = sm(0.12, 0.62, p), spread = mix(0.04, 0.95, grow), drawn = sm(0.2, 0.55, p);
    const b = new Batch();
    let proj: (v: V3, lo: number, la: number) => [number, number, number];
    let R: number, size: number;
    if (flat) {
      /* flat: equal-area-ish strip, centred between the UK and China */
      const k = Math.min(W / 300, H / 128), cx = W / 2, cy = H / 2;
      R = k * 60; size = Math.max(0.9, Math.min(2.6, k * 0.62));
      proj = (_v, lo, la) => [cx + (lo - 18) * k * (0.7 + 0.3 * Math.cos(la * D)), cy - (la - 18) * k * 1.12, 1];
    } else {
      R = Math.min(W, H) * 0.46; size = Math.max(0.9, Math.min(2.8, R * 0.0074));
      const X = W / 2, Y = H / 2, lon = (mix(lon0, lon1, sm(0, 1, p)) + Math.sin(sec * 0.1) * 6) * D, lat = lat0 * D;
      const c0 = Math.cos(lon), s0 = Math.sin(lon), ca = Math.cos(lat), sa = Math.sin(lat);
      proj = (v) => { const x = v[0] * c0 - v[2] * s0, z = v[0] * s0 + v[2] * c0, y = v[1] * ca - z * sa; return [X + x * R, Y - y * R, v[1] * sa + z * ca]; };
      const g = ctx.createRadialGradient(X - R * 0.3, Y - R * 0.4, R * 0.1, X, Y, R); g.addColorStop(0, C.a); g.addColorStop(1, C.b);
      ctx.globalAlpha = ease(arrive); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (let n = 0; n < L.length; n++) {
      const d = L[n], q = proj(d.v, d.lo, d.la); if (q[2] <= 0) continue;
      let x = q[0], y = q[1];
      if (arrive < 1) { const e = ease(arrive * 1.6 - d.d * 0.6); x = mix(scatter[n][0] * W, x, e) + Math.sin(Math.PI * e) * d.s * H * 0.3; y = mix(scatter[n][1] * H, y, e); }
      const lit = d.near < spread * (0.75 + d.d * 0.5);
      b.add(lit ? C.lit : C.land, flat ? 1 : 0.35 + 0.65 * Math.min(1, q[2] * 1.6), x, y, size * (flat ? 1 : 0.55 + 0.45 * q[2]));
    }
    b.flush(ctx);
    /* links, drawn outwards */
    ctx.strokeStyle = C.pin; ctx.lineWidth = Math.max(1, R / 380); ctx.lineCap = 'round';
    arcs.forEach((a, i) => {
      const e = cl(drawn * 1.6 - (i / arcs.length) * 0.6) * arrive; if (e <= 0) return;
      const upto = Math.floor((a.pts.length - 1) * e); let pen = false; ctx.globalAlpha = 0.65 * e; ctx.beginPath();
      for (let k = 0; k <= upto; k++) {
        let q: [number, number, number];
        if (flat) { const t = k / (a.pts.length - 1), A = proj([0, 0, 0], a.ll[0].lon, a.ll[0].lat), B = proj([0, 0, 0], a.ll[1].lon, a.ll[1].lat), lift = Math.sin(Math.PI * t) * Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.18; q = [mix(A[0], B[0], t), mix(A[1], B[1], t) - lift, 1]; }
        else q = proj(a.pts[k], 0, 0);
        if (q[2] <= 0) { pen = false; continue; }
        if (pen) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); pen = true;
      }
      ctx.stroke();
      if (e > 0.98) {
        const t = (sec * 0.2 + a.o) % 1; let q: [number, number, number];
        if (flat) { const A = proj([0, 0, 0], a.ll[0].lon, a.ll[0].lat), B = proj([0, 0, 0], a.ll[1].lon, a.ll[1].lat); q = [mix(A[0], B[0], t), mix(A[1], B[1], t) - Math.sin(Math.PI * t) * Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.18, 1]; }
        else q = proj(a.pts[Math.floor(t * (a.pts.length - 1))], 0, 0);
        if (q[2] > 0) { ctx.globalAlpha = 1; ctx.fillStyle = C.pin; ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(1.3, R * 0.006), 0, TAU); ctx.fill(); }
      }
    });
    /* the branches */
    pins.forEach((pin, i) => {
      const q = proj(pv[i], pin.lon, pin.lat); if (q[2] <= 0.02) return;
      const rr = Math.max(2.6, R * 0.016), a = ease(arrive * 1.4 - 0.4);
      ctx.fillStyle = C.pin; ctx.globalAlpha = a * 0.16; ctx.beginPath(); ctx.arc(q[0], q[1], rr * 2.3, 0, TAU); ctx.fill();
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(q[0], q[1], rr, 0, TAU); ctx.fill();
    });
    ctx.globalAlpha = 1;
  };
}

/* ---------- network: scattered dots gather into each branch, then every branch joins up ---------- */
function network(el: HTMLElement): Scene {
  const names: string[] = JSON.parse(el.dataset.names || '[]'), M = 64, r = rng(31);
  const dots = names.flatMap((_, i) => Array.from({ length: M }, (_, k) => ({ i, k, x: r(), y: r(), d: r(), s: r() - 0.5 })));
  const pairs: [number, number][] = []; names.forEach((_, i) => names.forEach((_, j) => { if (j > i) pairs.push([i, j]); }));
  return ({ ctx, W, H, p, sec, C, font }) => {
    const tall = W < H * 1.1, n = names.length;
    const rx = tall ? W * 0.36 : Math.min(W * 0.4, H * 0.9), ry = tall ? H * 0.37 : H * 0.36, cx = W / 2, cy = H / 2;
    const node = (i: number): [number, number] => { const a = -Math.PI / 2 + (i / n) * TAU; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; };
    const R = Math.max(10, Math.min(W, H) * (tall ? 0.05 : 0.045)), gather = p, join = sm(0.26, 0.5, p);
    /* links between every pair of branches */
    ctx.strokeStyle = C.pin; ctx.lineWidth = 1;
    pairs.forEach(([i, j], k) => {
      const e = cl(join * 1.5 - (k / pairs.length) * 0.5); if (e <= 0) return;
      const A = node(i), B = node(j); ctx.globalAlpha = 0.28 * e; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(mix(A[0], B[0], e), mix(A[1], B[1], e)); ctx.stroke();
      if (e > 0.98) { const t = (sec * 0.16 + k * 0.137) % 1; ctx.globalAlpha = 0.9; ctx.fillStyle = C.pin; ctx.beginPath(); ctx.arc(mix(A[0], B[0], t), mix(A[1], B[1], t), 1.6, 0, TAU); ctx.fill(); }
    });
    ctx.globalAlpha = 1;
    const b = new Batch();
    dots.forEach((d) => {
      const e = ease(sm(0.04, 0.32, gather) * 1.5 - d.d * 0.5), [nx, ny] = node(d.i), [ox, oy] = disc(d.k, M, R);
      const bow = Math.sin(Math.PI * e) * d.s * H * 0.25;
      const x = mix(d.x * W, nx + ox, e) + bow, y = mix(d.y * H, ny + oy, e) - Math.abs(bow) * 0.3;
      b.add(e > 0.6 ? C.lit : C.land, mix(0.55, 1, e), x, y, mix(1.3, Math.max(1.4, R * 0.085), e));
    });
    b.flush(ctx);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = '500 ' + Math.max(12, Math.min(15, W / 70)) + 'px ' + font; ctx.fillStyle = C.ink;
    ctx.globalAlpha = sm(0.22, 0.36, p);
    names.forEach((nm, i) => { const [x, y] = node(i); ctx.fillText(nm, x, y + R + 8); });
    ctx.globalAlpha = 1;
  };
}

/* ---------- rings: one disc per branch, then "Yours?" ---------- */
function rings(el: HTMLElement): Scene {
  const names: string[] = JSON.parse(el.dataset.names || '[]'), extra = el.dataset.extra || 'Yours?', M = 90, r = rng(43);
  const dots = names.flatMap((_, i) => Array.from({ length: M }, (_, k) => ({ i, k, x: r(), y: r(), d: r(), s: r() - 0.5 })));
  return ({ ctx, W, H, p, sec, C, font }) => {
    const n = names.length + 1, cols = W < 560 ? 5 : n, rows = Math.ceil(n / cols), f = Math.max(12, Math.min(15, W / 70));
    const cw = W / cols, R = Math.min(cw * 0.34, (H / rows - f * 2.6) * 0.42), ch = R * 2 + f * 2.6;
    const top = (H - rows * ch) / 2 + R;
    const cell = (i: number): [number, number] => [cw * (i % cols) + cw / 2, top + Math.floor(i / cols) * ch];
    const b = new Batch();
    dots.forEach((d) => {
      const e = ease(sm(0.08, 0.45, p) * 1.5 - d.d * 0.5), [cx, cy] = cell(d.i), [ox, oy] = disc(d.k, M, R * 0.98);
      const bow = Math.sin(Math.PI * e) * d.s * H * 0.4;
      b.add(e > 0.6 ? C.lit : C.land, mix(0.5, 1, e), mix(d.x * W, cx + ox, e) + bow, mix(d.y * H, cy + oy, e) - Math.abs(bow) * 0.3, mix(1.2, Math.max(1.2, R / Math.sqrt(M) * 0.8), e));
    });
    b.flush(ctx);
    const o = sm(0.35, 0.5, p), [yx, yy] = cell(names.length);
    ctx.strokeStyle = C.pin; ctx.lineWidth = 2.5; ctx.globalAlpha = o; ctx.beginPath(); ctx.arc(yx, yy, R, 0, TAU); ctx.stroke();
    const pr = (sec * 0.55) % 1; ctx.lineWidth = 1.5; ctx.globalAlpha = o * (1 - pr) * 0.7; ctx.beginPath(); ctx.arc(yx, yy, R * (1 + pr * 0.35), 0, TAU); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = C.ink;
    ctx.globalAlpha = o; ctx.font = '500 ' + f + 'px ' + font;
    names.forEach((nm, i) => { const [x, y] = cell(i); ctx.fillText(nm, x, y + R + f * 0.6); });
    ctx.font = '700 ' + f + 'px ' + font; ctx.fillText(extra, yx, yy + R + f * 0.6);
    ctx.globalAlpha = 1;
  };
}

/* ---------- merge: separate clusters, then one ---------- */
function merge(el: HTMLElement): Scene {
  const names: string[] = JSON.parse(el.dataset.names || '[]'), M = 150, r = rng(57);
  const dots = names.flatMap((_, i) => Array.from({ length: M }, (_, k) => ({ i, k, d: r(), s: r() - 0.5 })));
  const total = dots.length;
  return ({ ctx, W, H, p, sec, C, font, arrive }) => {
    const n = names.length, f = Math.max(12, Math.min(15, W / 40));
    const cols = 2, rows = Math.ceil(n / cols), cw = W / cols, chh = H / rows;
    const r0 = Math.min(cw, chh - f * 3) * 0.3, R1 = Math.min(W, H) * 0.4;
    const cell = (i: number): [number, number] => [cw * (i % cols) + cw / 2, chh * Math.floor(i / cols) + chh / 2 - f];
    const m = sm(0.4, 0.66, p), breathe = 1 + Math.sin(sec * 1.2) * 0.015 * m;
    const b = new Batch();
    dots.forEach((d, g) => {
      const e = ease(m * 1.6 - d.d * 0.6), [cx, cy] = cell(d.i), [ax, ay] = disc(d.k, M, r0), [bx, by] = disc(g, total, R1 * breathe);
      const a0 = ease(arrive * 1.5 - d.d * 0.5), bow = Math.sin(Math.PI * e) * d.s * H * 0.3;
      b.add(e > 0.55 ? C.lit : C.ink, mix(0.75, 1, e) * a0, mix(cx + ax * a0, W / 2 + bx, e) + bow, mix(cy + ay * a0, H / 2 + by, e) - Math.abs(bow) * 0.3, mix(Math.max(1.2, r0 / Math.sqrt(M) * 0.78), Math.max(1.2, R1 / Math.sqrt(total) * 0.78), e));
    });
    b.flush(ctx);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = '600 ' + f + 'px ' + font; ctx.fillStyle = C.ink;
    ctx.globalAlpha = (1 - sm(0.4, 0.5, p)) * arrive;
    names.forEach((nm, i) => { const [x, y] = cell(i); ctx.fillText(nm, x, y + r0 + f * 0.7); });
    ctx.globalAlpha = 1;
  };
}


/* ---------- sizes: organisations of every size; at first only the largest have it, then every one does ---------- */
function sizes(): Scene {
  const RAD = [0.42, 0.7, 1, 0.34, 0.58, 0.26, 0.84, 0.48], r = rng(71), PER = 260;
  const area = RAD.reduce((a, x) => a + x * x, 0);
  const dots: { i: number; k: number; n: number; d: number; s: number; x: number; y: number }[] = [];
  RAD.forEach((rr, i) => { const n = Math.max(24, Math.round((PER * RAD.length * rr * rr) / area)); for (let k = 0; k < n; k++) dots.push({ i, k, n, d: r(), s: r() - 0.5, x: r(), y: r() }); });
  const big = new Set([2, 6]);
  return ({ ctx, W, H, p, C }) => {
    const tall = W < 640, cols = tall ? 4 : RAD.length, rows = Math.ceil(RAD.length / cols), cw = W / cols, unit = Math.min(cw * 0.46, (H / rows) * 0.42);
    const cell = (i: number): [number, number] => [cw * (i % cols) + cw / 2, (H / rows) * (Math.floor(i / cols) + 0.5)];
    const fill = sm(0.12, 0.42, p);
    RAD.forEach((rr, i) => { const [x, y] = cell(i); ctx.strokeStyle = C.ring; ctx.lineWidth = 1.4; ctx.globalAlpha = 1 - (big.has(i) ? 1 : fill); ctx.beginPath(); ctx.arc(x, y, rr * unit, 0, TAU); ctx.stroke(); });
    ctx.globalAlpha = 1;
    const b = new Batch();
    dots.forEach((d) => {
      const [cx, cy] = cell(d.i), R = RAD[d.i] * unit, [ox, oy] = disc(d.k, d.n, R * 0.95), dotR = Math.max(1, (R / Math.sqrt(d.n)) * 0.52);
      if (big.has(d.i)) { b.add(C.lit, 1, cx + ox, cy + oy, dotR); return; }
      /* the small ones fill from the big ones */
      const src = cell(d.i % 2 ? 6 : 2), e = ease(fill * 1.6 - d.d * 0.6), bow = Math.sin(Math.PI * e) * d.s * H * 0.3; if (e <= 0) return;
      b.add(C.lit, e, mix(src[0], cx + ox, e) + bow * 0.4, mix(src[1], cy + oy, e) - Math.abs(bow) * 0.4, dotR);
    });
    b.flush(ctx);
  };
}

/* ---------- reach: from one source to many organisations ---------- */
function reach(): Scene {
  const r = rng(83), N = 42;
  const orgs = Array.from({ length: N }, (_, i) => { const a = i * GA, rr = Math.sqrt((i + 3.5) / (N + 3)); return { a, rr, d: r(), j: r() }; }).sort((x, y) => x.rr - y.rr);
  return ({ ctx, W, H, p, sec, C }) => {
    const cx = W / 2, cy = H / 2, RX = W * 0.47, RY = H * 0.45, R0 = Math.min(W, H) * 0.07, ro = Math.max(5, Math.min(W, H) * 0.022), go = sm(0.15, 0.62, p);
    const at = (o: (typeof orgs)[0]): [number, number] => [cx + Math.cos(o.a) * o.rr * RX, cy + Math.sin(o.a) * o.rr * RY];
    ctx.lineWidth = 1; ctx.strokeStyle = C.pin;
    orgs.forEach((o, i) => {
      const e = cl(go * 1.8 - (i / N) * 0.8), [x, y] = at(o);
      if (e > 0) { ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mix(cx, x, e), mix(cy, y, e)); ctx.stroke(); }
      if (e >= 1) { const t = (sec * 0.25 + o.j) % 1; ctx.globalAlpha = 1; ctx.fillStyle = C.pin; ctx.beginPath(); ctx.arc(mix(cx, x, t), mix(cy, y, t), 1.6, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.strokeStyle = e >= 1 ? C.pin : C.ring; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, ro, 0, TAU); ctx.stroke(); ctx.strokeStyle = C.pin; ctx.lineWidth = 1;
      if (e >= 1) { ctx.fillStyle = C.lit; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(x, y, ro * 0.62, 0, TAU); ctx.fill(); }
    });
    const b = new Batch();
    for (let k = 0; k < 160; k++) { const [x, y] = disc(k, 160, R0); b.add(C.lit, 1, cx + x, cy + y, Math.max(1.2, R0 / 13 * 0.75)); }
    b.flush(ctx);
    ctx.globalAlpha = 1;
  };
}


/* ---------- gather (Community): people finding each other ----------
   Grey people wander a wide floor seen in perspective. As the scene scrolls in they drift together into small groups
   (each group a dotted sphere), the groups link up, and SLN blue spreads from one group through the links to the rest.
   A few people stay grey and apart: the world not yet involved. */
function gather(): Scene {
  const r = rng(101), M = 280, FREE = 520;
  /* group centres on the floor (x, z) and the links between them; blue starts at group 2 */
  const G: [number, number][] = [[-1.12, 0.36], [-0.62, -0.42], [-0.04, 0.3], [0.48, -0.4], [0.92, 0.42], [1.22, -0.5], [-0.12, -0.98]];
  const LINKS: [number, number][] = [[2, 0], [2, 1], [2, 3], [1, 0], [3, 4], [3, 6], [4, 5]];
  const hop = G.map(() => 9); hop[2] = 0;
  for (let k = 0; k < 4; k++) LINKS.forEach(([a, b]) => { hop[b] = Math.min(hop[b], hop[a] + 1); hop[a] = Math.min(hop[a], hop[b] + 1); });
  const litAt = (g: number) => 0.44 + hop[g] * 0.065;
  const rad = 0.21;
  const floor = () => [(r() * 2 - 1) * 1.65, (r() * 2 - 1) * 1.2] as [number, number];
  type P = { g: number; u: V3; x: number; z: number; d: number; s: number; ph: number };
  const dots: P[] = [];
  G.forEach((_, g) => { for (let k = 0; k < M; k++) { const [x, z] = floor(); dots.push({ g, u: fib(k, M), x, z, d: r(), s: r() - 0.5, ph: r() * TAU }); } });
  for (let k = 0; k < FREE; k++) { const [x, z] = floor(); dots.push({ g: -1, u: [0, 1, 0], x, z, d: r(), s: r() - 0.5, ph: r() * TAU }); }
  const cam = new Cam(), o = [0, 0, 0, 0], o2 = [0, 0, 0, 0];
  const arcs = LINKS.map(([a, b]) => { const from = hop[a] <= hop[b] ? a : b, to = from === a ? b : a; return { from, to, o: r() }; });
  return ({ ctx, W, H, p, sec, C, arrive }) => {
    const tall = W < H;
    const S = tall ? Math.min(W / 2.6, H / 3.4) : Math.min(W / 3.1, H / 1.5);
    cam.set(W / 2, H * (tall ? 0.5 : 0.53), S, (tall ? Math.PI / 2 : 0) + Math.sin(sec * 0.07) * 0.08 + (p - 0.5) * 0.35, tall ? 0.95 : 0.64, 6);
    const meet = sm(0.06, 0.4, p), base = Math.max(0.9, Math.min(2.6, S * 0.0082));
    const b = new Batch();
    /* links: drawn outwards from the group that is already blue, as the blue travels */
    ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, S / 330); ctx.strokeStyle = C.pin;
    arcs.forEach((l) => {
      const e = sm(litAt(l.from), litAt(l.to), p); if (e <= 0) return;
      const A = G[l.from], B = G[l.to], n = 24, upto = Math.round(n * e);
      ctx.globalAlpha = 0.55; ctx.beginPath();
      for (let k = 0; k <= upto; k++) {
        const t = k / n, lift = Math.sin(Math.PI * t) * 0.16;
        cam.p(mix(A[0], B[0], t), rad + lift, mix(A[1], B[1], t), o);
        if (k) ctx.lineTo(o[0], o[1]); else ctx.moveTo(o[0], o[1]);
      }
      ctx.stroke();
      if (e >= 1 && sec) {
        const t = (sec * 0.18 + l.o) % 1; cam.p(mix(A[0], B[0], t), rad + Math.sin(Math.PI * t) * 0.16, mix(A[1], B[1], t), o);
        ctx.globalAlpha = 1; ctx.fillStyle = C.pin; ctx.beginPath(); ctx.arc(o[0], o[1], Math.max(1.3, S * 0.006), 0, TAU); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
    const spin = sec * 0.12;
    for (const d of dots) {
      /* wandering on the floor */
      const wx = d.x + Math.sin(sec * 0.21 + d.ph) * 0.07, wz = d.z + Math.cos(sec * 0.17 + d.ph * 1.3) * 0.05;
      const a0 = ease(arrive * 1.5 - d.d * 0.5);
      if (d.g < 0) {
        cam.p(wx, 0, wz, o); const t = cl((o[2] + 1.3) / 2.6);
        b.add(C.land, (0.25 + 0.55 * t) * a0, o[0], o[1], base * (0.6 + 0.4 * t) * o[3]); continue;
      }
      const e = ease(meet * 1.5 - d.d * 0.5), c = G[d.g];
      const cs = Math.cos(spin), sn = Math.sin(spin), ux = d.u[0] * cs - d.u[2] * sn, uz = d.u[0] * sn + d.u[2] * cs;
      const tx = c[0] + ux * rad, ty = rad + d.u[1] * rad, tz = c[1] + uz * rad;
      const lift = Math.sin(Math.PI * e) * 0.22 * (0.5 + d.s);
      cam.p(mix(wx, tx, e), mix(0, ty, e) + lift, mix(wz, tz, e), o);
      const t = cl((o[2] + 1.3) / 2.6), loose = (0.25 + 0.55 * t), set = faceAlpha(cam.face(ux, d.u[1], uz));
      const lit = e > 0.9 && p > litAt(d.g) + d.d * 0.05;
      b.add(lit ? C.lit : C.land, mix(loose, set, e) * a0, o[0], o[1], base * mix(0.6 + 0.4 * t, 0.55 + 0.45 * Math.max(0, cam.face(ux, d.u[1], uz)), e) * o[3] * mix(1, 0.85, e));
    }
    b.flush(ctx);
    void o2;
  };
}

const SCENES: Record<string, (el: HTMLElement) => Scene> = { globe: (el) => world(el, false), map: (el) => world(el, true), network, rings, merge, sizes, reach, gather };

type Inst = { el: HTMLElement; cv: HTMLCanvasElement; ctx: CanvasRenderingContext2D; draw: Scene; W: number; H: number; dpr: number; p: number; t0: number | null; on: boolean; C: Theme; font: string };
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const all: Inst[] = [];
let raf = 0, last = 0;

function progress(el: HTMLElement) {
  const r = el.getBoundingClientRect(), vh = window.innerHeight;
  /* 0 as it enters at the bottom, 0.5 when its middle is mid-screen, 1 as it leaves at the top */
  return cl((vh - r.top) / (vh + r.height));
}
function size(s: Inst) {
  const r = s.cv.getBoundingClientRect(); s.W = Math.round(r.width); s.H = Math.round(r.height); s.dpr = Math.min(window.devicePixelRatio || 1, 2);
  s.cv.width = s.W * s.dpr; s.cv.height = s.H * s.dpr;
}
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; raf = 0;
  all.forEach((s) => {
    if (!s.on || !s.W) return;
    if (s.t0 === null) s.t0 = now;
    const want = s.el.dataset.hold != null ? +s.el.dataset.hold : reduce ? 0.8 : progress(s.el);
    s.p = reduce ? want : Math.abs(want - s.p) < 0.0005 ? want : s.p + (want - s.p) * (1 - Math.exp(-dt * 6));
    s.ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); s.ctx.clearRect(0, 0, s.W, s.H);
    s.draw({ ctx: s.ctx, W: s.W, H: s.H, p: s.p, sec: reduce ? 0 : now / 1000, arrive: reduce ? 1 : cl((now - s.t0) / 1600), C: s.C, font: s.font, el: s.el });
  });
  /* reduced motion: one still frame of the final state, redrawn only on resize */
  if (!reduce && all.some((s) => s.on)) raf = requestAnimationFrame(frame);
}
function wake() { if (!raf) raf = requestAnimationFrame(frame); }

function init() {
  const io = new IntersectionObserver((en) => en.forEach((e) => { const s = all.find((x) => x.el === e.target); if (s) { s.on = e.isIntersecting; if (s.on) wake(); } }), { rootMargin: '100px' });
  const ro = new ResizeObserver((en) => en.forEach((e) => { const s = all.find((x) => x.cv === e.target); if (s) { size(s); if (reduce) wake(); } }));
  document.querySelectorAll<HTMLElement>('.dots[data-scene]').forEach((el) => {
    const cv = el.querySelector('canvas'), make = SCENES[el.dataset.scene || '']; if (!cv || !make) return;
    const s: Inst = { el, cv, ctx: cv.getContext('2d')!, draw: make(el), W: 0, H: 0, dpr: 1, p: progress(el), t0: null, on: false,
      C: theme(el.dataset.theme === 'dark'), font: getComputedStyle(el).fontFamily };
    all.push(s); size(s); io.observe(el); ro.observe(cv);
  });
}
init();
