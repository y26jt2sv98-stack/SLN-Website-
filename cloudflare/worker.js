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
  "/agents": "/technology#agents",
  "/app": "/technology#app",
  "/join": "/get-involved",
  "/strategy-2027": "/project-2030",
  "/ecosystem": "/",
  "/global-leadership": "/leadership",
  "/events": "/community",
  "/event-formats": "/community",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // www is an alias: send it to the main address.
    if (url.hostname === "www." + APEX) {
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/admin/submissions" || url.pathname === "/admin/submissions.csv") {
      return admin(request, env, url);
    }

    if (request.method === "POST") return submit(request, env);

    // Old addresses: one permanent redirect each, keeping any #section from MOVED.
    const bare = url.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    if (MOVED[bare]) return Response.redirect(new URL(MOVED[bare], url).toString(), 301);

    // Clean addresses: html_handling "drop-trailing-slash" serves /advocacy from advocacy.html and sends
    // /advocacy.html (the old site's canonical form) to /advocacy. Missing pages get 404.html.
    return env.ASSETS.fetch(request);
  },
};

async function submit(request, env) {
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
  if (!data.name || !data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return new Response("Name and a valid email are required", { status: 422 });
  }

  await env.DB.prepare("INSERT INTO submissions (form, data, country) VALUES (?, ?, ?)")
    .bind(form, JSON.stringify(data), request.cf?.country || null)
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

async function admin(request, env, url) {
  if (!env.ADMIN_PASSWORD) return new Response("Not configured", { status: 503 });
  const auth = request.headers.get("authorization") || "";
  const [scheme, encoded] = auth.split(" ");
  if (scheme !== "Basic" || !encoded) return unauthorized();
  let pass = "";
  try { pass = atob(encoded).split(":").slice(1).join(":"); } catch { return unauthorized(); }
  if (!timingSafeEqual(pass, env.ADMIN_PASSWORD)) return unauthorized();

  const { results } = await env.DB.prepare(
    "SELECT id, form, created_at, data, country FROM submissions ORDER BY id DESC LIMIT 5000"
  ).all();
  const rows = results.map((r) => ({ ...r, data: JSON.parse(r.data) }));
  const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

  if (url.pathname.endsWith(".csv")) {
    const cols = ["id", "form", "created_at", "country", ...new Set(Object.values(FORMS).flat())];
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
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
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Form submissions · SLN</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:32px;color:#111}h1{font-size:22px}h2{font-size:17px;margin-top:32px}h2 span{color:#888;font-weight:400}
table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border-bottom:1px solid #e5e5e5;padding:8px;text-align:left;vertical-align:top}th{background:#f6f6f6;font-weight:600}
a{color:#0a58ca}</style></head><body><h1>Form submissions</h1><p><a href="/admin/submissions.csv">Download all as CSV</a></p>
${Object.keys(FORMS).map(section).join("")}</body></html>`;
  return new Response(html, { headers: { ...noStore, "Content-Type": "text/html; charset=utf-8" } });
}
