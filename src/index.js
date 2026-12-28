import { DEFAULT_SITE, DEFAULT_POSTS } from "./defaults.js";
import { renderHome, renderList, renderPost, render404 } from "./render.js";

const COOKIE = "kk_oturum";
const GUN = 60 * 60 * 24;

const htmlRes = (body, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

async function getSite(env) {
  const s = await env.CONTENT.get("site", "json");
  return s ? { ...DEFAULT_SITE, ...s } : DEFAULT_SITE;
}
async function getPosts(env) {
  const p = await env.CONTENT.get("posts", "json");
  const list = Array.isArray(p) ? p : DEFAULT_POSTS;
  return [...list].sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

// ---------- Oturum
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
function esit(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function kullanicilar(env) {
  const out = {};
  String(env.ADMIN_PASSWORDS || "").split(",").forEach((pair) => {
    const i = pair.indexOf(":");
    if (i > 0) out[pair.slice(0, i).trim().toLowerCase()] = pair.slice(i + 1).trim();
  });
  return out;
}
async function oturumAc(env, user) {
  const exp = Math.floor(Date.now() / 1000) + 30 * GUN;
  const data = `${user}|${exp}`;
  const sig = await hmac(env.SESSION_SECRET, data);
  return `${COOKIE}=${encodeURIComponent(data + "|" + sig)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${30 * GUN}`;
}
async function oturum(req, env) {
  if (!env.SESSION_SECRET) return null;
  const c = (req.headers.get("cookie") || "").split(/;\s*/).find((x) => x.startsWith(COOKIE + "="));
  if (!c) return null;
  const [user, exp, sig] = decodeURIComponent(c.slice(COOKIE.length + 1)).split("|");
  if (!user || !exp || !sig || Number(exp) < Date.now() / 1000) return null;
  if (!esit(sig, await hmac(env.SESSION_SECRET, `${user}|${exp}`))) return null;
  if (!(user in kullanicilar(env))) return null;
  return user;
}

// ---------- Doğrulama
const str = (v, max = 5000) => String(v ?? "").slice(0, max);
function slugify(t) {
  const map = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  return String(t || "").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (c) => map[c]).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "yazi";
}
function temizPost(p) {
  return {
    slug: slugify(p.slug || p.title),
    title: str(p.title, 200),
    date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : new Date().toISOString().slice(0, 10),
    paragraphs: (Array.isArray(p.paragraphs) ? p.paragraphs : []).map((x) => str(x)).filter((x) => x.trim()),
    question: str(p.question, 500),
    source: str(p.source, 500),
    image: str(p.image, 300),
  };
}

// ---------- API
async function api(req, env, url) {
  const yol = url.pathname;
  if (yol === "/api/login" && req.method === "POST") {
    const { user, password } = await req.json().catch(() => ({}));
    const u = String(user || "").trim().toLowerCase();
    const users = kullanicilar(env);
    await new Promise((r) => setTimeout(r, 400));
    if (!env.SESSION_SECRET || !u || !(u in users) || !esit(String(password || ""), users[u]))
      return json({ hata: "Kullanıcı adı ya da şifre hatalı." }, 401);
    return new Response(JSON.stringify({ user: u }), { headers: { "content-type": "application/json", "set-cookie": await oturumAc(env, u) } });
  }
  if (yol === "/api/logout" && req.method === "POST")
    return new Response("{}", { headers: { "content-type": "application/json", "set-cookie": `${COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict` } });

  const user = await oturum(req, env);
  if (!user) return json({ hata: "Oturum açman gerekiyor." }, 401);

  if (yol === "/api/me") return json({ user });
  if (yol === "/api/site" && req.method === "GET") return json(await getSite(env));
  if (yol === "/api/site" && req.method === "PUT") {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ hata: "Geçersiz veri." }, 400);
    const txt = JSON.stringify(body);
    if (txt.length > 200000) return json({ hata: "İçerik çok büyük." }, 400);
    await env.CONTENT.put("site", txt);
    return json({ ok: true });
  }
  if (yol === "/api/posts" && req.method === "GET") return json(await getPosts(env));
  if (yol === "/api/posts" && req.method === "PUT") {
    const body = await req.json().catch(() => null);
    if (!Array.isArray(body)) return json({ hata: "Geçersiz veri." }, 400);
    const posts = body.map(temizPost).filter((p) => p.title);
    const seen = new Set();
    for (const p of posts) {
      let s = p.slug, n = 2;
      while (seen.has(s)) s = `${p.slug}-${n++}`;
      p.slug = s; seen.add(s);
    }
    await env.CONTENT.put("posts", JSON.stringify(posts));
    return json({ ok: true, posts });
  }
  if (yol === "/api/media" && req.method === "POST") {
    const form = await req.formData().catch(() => null);
    const file = form && form.get("file");
    if (!file || typeof file === "string") return json({ hata: "Dosya bulunamadı." }, 400);
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return json({ hata: "Sadece JPG, PNG, WEBP ya da GIF yükleyebilirsin." }, 400);
    if (file.size > 5 * 1024 * 1024) return json({ hata: "Görsel 5 MB'tan küçük olmalı." }, 400);
    const id = crypto.randomUUID().slice(0, 12) + "." + file.type.split("/")[1].replace("jpeg", "jpg");
    await env.CONTENT.put("media:" + id, await file.arrayBuffer(), { metadata: { type: file.type } });
    return json({ url: "/media/" + id });
  }
  return json({ hata: "Bulunamadı." }, 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const yol = url.pathname;

    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (yol.startsWith("/api/")) return api(req, env, url);

    if (yol.startsWith("/media/")) {
      const { value, metadata } = await env.CONTENT.getWithMetadata("media:" + yol.slice(7), "arrayBuffer");
      if (!value) return new Response("Bulunamadı", { status: 404 });
      return new Response(value, { headers: { "content-type": metadata?.type || "application/octet-stream", "cache-control": "public, max-age=31536000, immutable" } });
    }
    if (yol === "/admin") return Response.redirect(url.origin + "/admin/", 301);

    const site = await getSite(env);
    const posts = await getPosts(env);

    if (yol === "/" || yol === "/index.html") return htmlRes(renderHome(site, posts));
    if (yol === "/yazilar" ) return Response.redirect(url.origin + "/yazilar/", 301);
    if (yol === "/yazilar/") return htmlRes(renderList(site, posts));
    const m = /^\/yazilar\/([^/]+)\/?$/.exec(yol);
    if (m) {
      const i = posts.findIndex((p) => p.slug === decodeURIComponent(m[1]));
      if (i >= 0) {
        if (!yol.endsWith("/")) return Response.redirect(url.origin + yol + "/", 301);
        return htmlRes(renderPost(site, posts, i));
      }
    }
    return htmlRes(render404(site), 404);
  },
};
