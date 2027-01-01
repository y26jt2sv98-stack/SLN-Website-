// Student Leadership Network site on Cloudflare Workers (the 2026-12 rebuild).
// Serves the Astro build from ../site/dist with clean addresses (/advocacy), sends every address the old site used
// to its new home, stores form submissions in D1 exactly as before, and keeps the password-protected page that reads
// them (/admin/submissions). The form handling and admin page are unchanged from the live Worker.

const APEX = "studentleadershipnetwork.co.uk";
const FORMS = {
  "get-involved": ["route", "name", "email", "location", "age", "message", "consent"],
  "app-waitlist": ["journey", "name", "email", "location", "organisation", "consent"],
};
const MAX_FIELD = 4000;

// Addresses from the old site (and its own older redirects) and where they now live. With or without .html.
const MOVED = {
  "/about": "/",
  "/team": "/leadership",
  "/technology": "/",
  "/agents": "/",
  "/app": "/",
  "/join": "/get-involved",
  "/strategy-2027": "/project-2030",
  "/ecosystem": "/",
  "/global-leadership": "/leadership",
  "/events": "/community",
  "/event-formats": "/community",
};

// Sent on every response the Worker writes itself (the admin page, form replies, redirects, errors). Pages and files
// get the same set from site/public/_headers, and each page carries its own script policy (site/scripts/secure.mjs).
const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};
// The Worker's own pages run no scripts and load nothing from anywhere.
const LOCKED_CSP = "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

const FORM_LIMIT = { max: 5, minutes: 10 };    // form posts per visitor
const LOGIN_LIMIT = { max: 5, minutes: 15 };   // wrong admin passwords per visitor before a lockout
const MAX_BODY = 64 * 1024;                    // bytes; a real form post is a few hundred

export default {
  async fetch(request, env, ctx) {
    let res;
    try {
      res = await handle(request, env, ctx);
    } catch (e) {
      console.error(e);
      res = new Response("Something went wrong", { status: 500 });
    }
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(k)) out.headers.set(k, v);
    if (!out.headers.has("Content-Security-Policy") && !(out.headers.get("content-type") || "").includes("text/html")) {
      out.headers.set("Content-Security-Policy", LOCKED_CSP);
    }
    return out;
  },
};

async function handle(request, env, ctx) {
  {
    const url = new URL(request.url);
    if (!["GET", "HEAD", "POST"].includes(request.method)) {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD, POST" } });
    }

    // Always the secure address: a plain http request is sent to https (1 Jan 2027).
    // Both signs must say http, so a local test server (which reports http) can never be caught in a loop.
    if (url.protocol === "http:" && request.headers.get("x-forwarded-proto") === "http" && (url.hostname === APEX || url.hostname === "www." + APEX)) {
      url.protocol = "https:";
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }

    // www is an alias: send it to the main address.
    if (url.hostname === "www." + APEX) {
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/admin/submissions" || url.pathname === "/admin/submissions.csv") {
      return admin(request, env, url, ctx);
    }

    if (request.method === "POST") return submit(request, env, ctx);

    // Old addresses: one permanent redirect each, keeping any #section from MOVED.
    const bare = url.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    if (MOVED[bare]) return Response.redirect(new URL(MOVED[bare], url).toString(), 301);

    // Clean addresses: html_handling "drop-trailing-slash" serves /advocacy from advocacy.html and sends
    // /advocacy.html (the old site's canonical form) to /advocacy. Missing pages get 404.html.
    return env.ASSETS.fetch(request);
  }
}

// ── Shared protections ──────────────────────────────────────────────────────────────────────────────────────────────

// A post must come from our own pages. Browsers always send Origin on a POST, so another site cannot post on a
// visitor's behalf (cross-site request forgery), and a script with no Origin at all is turned away.
function sameOrigin(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const o = new URL(origin), here = new URL(request.url);
    return o.host === here.host || o.hostname === APEX || o.hostname === "www." + APEX;
  } catch { return false; }
}

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

// A visitor fingerprint for counting only: a salted hash of the address that changes every day. The address itself
// is never stored, and the hash cannot be turned back into it.
async function fingerprint(request, env) {
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const day = new Date().toISOString().slice(0, 10);
  const salt = env.DATA_KEY || env.ADMIN_PASSWORD || "sln";
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}|${day}|${ip}`));
  return b64(hash).slice(0, 22);
}

// Counts one event against a limit. Returns true while the visitor is within it.
async function allow(env, ctx, key, limit, count = true) {
  const w = Math.floor(Date.now() / (limit.minutes * 60000));
  if (count) {
    await env.DB.prepare("INSERT INTO rate (k, w, n) VALUES (?, ?, 1) ON CONFLICT (k, w) DO UPDATE SET n = n + 1").bind(key, w).run();
  }
  const row = await env.DB.prepare("SELECT n FROM rate WHERE k = ? AND w = ?").bind(key, w).first();
  // Old counters are cleared now and then, after the reply has gone.
  if (Math.random() < 0.02) ctx.waitUntil(env.DB.prepare("DELETE FROM rate WHERE w < ?").bind(w - 200).run());
  return (row?.n || 0) <= limit.max;
}

// ── Encryption of what people send us ───────────────────────────────────────────────────────────────────────────────
// Each submission is sealed with AES-256-GCM before it is stored, with a fresh random nonce, and bound to its form
// name so a row cannot be moved between forms. The key is the Worker secret DATA_KEY (32 random bytes, base64); it is
// never in this code, the repository or the database. Until DATA_KEY is set, rows are stored as before.
async function dataKey(env) {
  if (!env.DATA_KEY) return null;
  return crypto.subtle.importKey("raw", unb64(env.DATA_KEY), "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function seal(env, form, text) {
  const key = await dataKey(env);
  if (!key) return text;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(form) }, key, new TextEncoder().encode(text));
  return `enc:v1:${b64(iv)}:${b64(ct)}`;
}
async function unseal(env, form, stored) {
  if (!stored.startsWith("enc:v1:")) return stored;
  const key = await dataKey(env);
  if (!key) return JSON.stringify({ name: "[encrypted: key not set]" });
  const [, , iv, ct] = stored.split(":");
  try {
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv), additionalData: new TextEncoder().encode(form) }, key, unb64(ct));
    return new TextDecoder().decode(pt);
  } catch { return JSON.stringify({ name: "[could not be decrypted]" }); }
}

async function submit(request, env, ctx) {
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY) return new Response("Too large", { status: 413 });
  if (!(await allow(env, ctx, "form:" + (await fingerprint(request, env)), FORM_LIMIT))) {
    return new Response("Too many requests. Please try again in a few minutes.", { status: 429, headers: { "Retry-After": String(FORM_LIMIT.minutes * 60) } });
  }
  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/x-www-form-urlencoded") && !type.includes("multipart/form-data")) {
    return new Response("Unsupported", { status: 415 });
  }
  const body = await request.formData();
  const form = String(body.get("form-name") || "");
  const fields = FORMS[form];
  if (!fields) return new Response("Unknown form", { status: 400 });

  // Honeypot: real people leave this hidden field empty. Pretend success to bots.
  if (String(body.get("company") || "").trim()) return new Response("OK");

  const data = {};
  for (const f of fields) {
    const v = body.get(f);
    if (v != null) data[f] = String(v).slice(0, MAX_FIELD);
  }
  if (!data.name || !data.email || data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return new Response("Name and a valid email are required", { status: 422 });
  }

  await env.DB.prepare("INSERT INTO submissions (form, data, country) VALUES (?, ?, ?)")
    .bind(form, await seal(env, form, JSON.stringify(data)), request.cf?.country || null)
    .run();
  return new Response("OK");
}

function unauthorized() {
  return new Response("Sign in required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="SLN submissions", charset="UTF-8"', "Cache-Control": "no-store" },
  });
}

function timingSafeEqual(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

async function admin(request, env, url, ctx) {
  if (!env.ADMIN_PASSWORD) return new Response("Not configured", { status: 503 });
  const who = await fingerprint(request, env);
  const country = request.cf?.country || null;
  const log = (action, ok) => env.DB.prepare("INSERT INTO admin_log (action, ok, who, country) VALUES (?, ?, ?, ?)").bind(action, ok ? 1 : 0, who, country).run();

  // Locked out after too many wrong passwords, whether or not this attempt is right.
  if (!(await allow(env, ctx, "login:" + who, LOGIN_LIMIT, false))) {
    return new Response("Too many attempts. Try again later.", { status: 429, headers: { "Retry-After": String(LOGIN_LIMIT.minutes * 60), "Cache-Control": "no-store" } });
  }
  const auth = request.headers.get("authorization") || "";
  const [scheme, encoded] = auth.split(" ");
  if (scheme !== "Basic" || !encoded) return unauthorized();
  let pass = "";
  try { pass = atob(encoded).split(":").slice(1).join(":"); } catch { return unauthorized(); }
  if (!timingSafeEqual(pass, env.ADMIN_PASSWORD)) {
    await allow(env, ctx, "login:" + who, LOGIN_LIMIT);
    await log("sign-in failed", false);
    return unauthorized();
  }
  if (request.method === "POST") {
    // One-off: seal any rows stored before encryption was switched on.
    if (url.pathname !== "/admin/submissions" || !sameOrigin(request)) return new Response("Forbidden", { status: 403 });
    if (!env.DATA_KEY) return new Response("DATA_KEY is not set", { status: 503 });
    const { results: plain } = await env.DB.prepare("SELECT id, form, data FROM submissions WHERE data NOT LIKE 'enc:v1:%'").all();
    for (const r of plain) {
      await env.DB.prepare("UPDATE submissions SET data = ? WHERE id = ?").bind(await seal(env, r.form, r.data), r.id).run();
    }
    await log(`sealed ${plain.length} older rows`, true);
    return Response.redirect(new URL("/admin/submissions", url).toString(), 303);
  }

  const { results } = await env.DB.prepare(
    "SELECT id, form, created_at, data, country FROM submissions ORDER BY id DESC LIMIT 5000"
  ).all();
  const rows = [];
  for (const r of results) rows.push({ ...r, sealed: r.data.startsWith("enc:v1:"), data: JSON.parse(await unseal(env, r.form, r.data)) });
  const unsealed = rows.filter((r) => !r.sealed).length;
  const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Content-Security-Policy": LOCKED_CSP };
  await log(url.pathname.endsWith(".csv") ? "exported csv" : "viewed", true);

  if (url.pathname.endsWith(".csv")) {
    const cols = ["id", "form", "created_at", "country", ...new Set(Object.values(FORMS).flat())];
    // A leading = + - @ would run as a formula when the file is opened in a spreadsheet, so it is defused.
    const cell = (v) => `"${String(v ?? "").replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(c in r ? r[c] : r.data[c])).join(","))].join("\n");
    return new Response(csv, {
      headers: { ...noStore, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="sln-submissions.csv"' },
    });
  }

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const section = (form) => {
    const list = rows.filter((r) => r.form === form);
    const cols = FORMS[form];
    return `<h2>${esc(form)} <span>${list.length}</span></h2>` + (list.length
      ? `<table><tr><th>Received</th>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>${list
          .map((r) => `<tr><td>${esc(r.created_at.replace("T", " ").slice(0, 16))}</td>${cols.map((c) => `<td>${esc(r.data[c])}</td>`).join("")}</tr>`)
          .join("")}</table>`
      : "<p>None yet.</p>");
  };
  const { results: recent } = await env.DB.prepare("SELECT at, action, country FROM admin_log ORDER BY id DESC LIMIT 30").all();
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Form submissions · SLN</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:32px;color:#111}h1{font-size:22px}h2{font-size:17px;margin-top:32px}h2 span{color:#888;font-weight:400}
table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border-bottom:1px solid #e5e5e5;padding:8px;text-align:left;vertical-align:top}th{background:#f6f6f6;font-weight:600}
a{color:#0a58ca}</style></head><body><h1>Form submissions</h1><p><a href="/admin/submissions.csv">Download all as CSV</a></p>
<p>${env.DATA_KEY ? (unsealed ? `${unsealed} older entries are not yet encrypted. <form method="post" action="/admin/submissions" style="display:inline"><button>Encrypt them now</button></form>` : "Every entry is stored encrypted.") : "Encryption is not switched on yet (DATA_KEY is not set)."}</p>
${Object.keys(FORMS).map(section).join("")}
<h2>Recent access <span>last 30</span></h2><table><tr><th>When</th><th>What</th><th>Country</th></tr>${recent.map((l) => `<tr><td>${esc(l.at.replace("T", " ").slice(0, 16))}</td><td>${esc(l.action)}</td><td>${esc(l.country)}</td></tr>`).join("")}</table>
</body></html>`;
  return new Response(html, { headers: { ...noStore, "Content-Type": "text/html; charset=utf-8" } });
}
