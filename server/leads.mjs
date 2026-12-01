import http from "node:http";
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const db = new DatabaseSync(process.env.LEADS_DB || "/var/lib/chlorella-leads/leads.sqlite3");
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) throw new Error("Missing admin credentials");
const origin = process.env.SITE_ORIGIN || "https://chlorella-delo.ru";
db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', payload TEXT NOT NULL);`);
const sessions = new Map();
const ttl = 8 * 60 * 60 * 1000;
const cookie = "__Host-chlorella-session";
const hash = (value) => createHash("sha256").update(value).digest();
const sources = new Set(["cta", "callback", "quiz", "webinar", "lead_magnet_pdf", "lead_magnet_excel"]);
const limits = {name:100, phone:50, email:254, city:150, comment:3000, quiz_region:100, quiz_direction:100, quiz_budget:100};
const bad = (code) => Object.assign(new Error("Request rejected"), {code});
async function json(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") throw bad(415);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 16384) throw bad(413);
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString());
    if (!data || typeof data !== "object" || Array.isArray(data)) throw bad(400);
    return data;
  } catch { throw bad(400); }
}

function validatedLead(body) {
  if (!sources.has(body.source) || !/^[a-f0-9-]{36}$/.test(body.requestId)) throw bad(400);
  const lead = {source: body.source};
  for (const [field, max] of Object.entries(limits)) {
    const v = body[field];
    if (v == null) continue;
    if (typeof v !== "string" || v.length > max) throw bad(400);
    lead[field] = v.trim();
  }
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) throw bad(400);
  if (["cta","callback","quiz"].includes(lead.source) ? !lead.phone || !lead.name : !lead.email) throw bad(400);
  if (lead.source === "quiz" && body.quiz_result) {
    lead.quiz_result = {};
    for (const k of ["revenue","margin","payback"]) {
      const v = body.quiz_result[k];
      if (typeof v !== "string" || v.length > 100) throw bad(400);
      lead.quiz_result[k] = v;
    }
  }
  return JSON.stringify(lead);
}

const server = http.createServer(async (req, res) => {
  function send(status, value = {}, headers = {}) {
    res.writeHead(status, {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store", ...headers});
    res.end(JSON.stringify(value));
  }
  try {
    const path = req.url;
    const method = req.method;
    if (method !== "GET" && req.headers.origin !== origin) return send(403);
    if (method === "POST" && path === "/api/leads") {
      const body = await json(req);
      const payload = validatedLead(body);
      const info = db.prepare("INSERT INTO leads(id,created_at,payload) VALUES(?,?,?) ON CONFLICT(id) DO NOTHING").run(body.requestId,new Date().toISOString(),payload);
      if (!info.changes && db.prepare("SELECT payload FROM leads WHERE id=?").get(body.requestId)?.payload !== payload) return send(409);
      return send(201, {ok:true});
    }
    const token = (req.headers.cookie || "").split(/;\s*/).find(v=>v.startsWith(cookie+"="))?.slice(cookie.length+1);
    const authenticated = (sessions.get(token) || 0) > Date.now();
    const cookieHeader = (v, age) => ({ "Set-Cookie": cookie+"="+v+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+age });
    if (method === "POST" && path === "/api/admin/login") {
      const data = await json(req);
      if (data.email !== email || typeof data.password !== "string" || !timingSafeEqual(hash(data.password),hash(password))) return send(401);
      const id = randomBytes(32).toString("hex");
      sessions.set(id,Date.now()+ttl);
      return send(200,{ok:true},cookieHeader(id,ttl/1000));
    }
    if (method === "GET" && path === "/api/admin/session") return send(200,{authenticated});
    if (method === "POST" && path === "/api/admin/logout") {
      sessions.delete(token);
      return send(200,{ok:true},cookieHeader("",0));
    }
    if (!authenticated) return send(401);
    if (method === "GET" && path === "/api/admin/leads") {
      const rows = db.prepare("SELECT * FROM leads ORDER BY created_at DESC").all();
      return send(200, rows.map(({payload,...row})=>({...JSON.parse(payload),...row})));
    }
    const match = /^\/api\/admin\/leads\/([a-f0-9-]{36})$/.exec(path);
    if (match && method === "PATCH") {
      const {status} = await json(req);
      if (!["new","contacted","closed"].includes(status)) return send(400);
      return send(db.prepare("UPDATE leads SET status=? WHERE id=?").run(status,match[1]).changes ? 200 : 404);
    }
    if (match && method === "DELETE") return send(db.prepare("DELETE FROM leads WHERE id=?").run(match[1]).changes ? 200 : 404);
    send(404);
  } catch (e) { send(typeof e.code === "number" ? e.code : 500); }
});
setInterval(() => { for (const [k,v] of sessions) if (v <= Date.now()) sessions.delete(k); }, 60000).unref();
server.listen(Number(process.env.PORT || 3461),"127.0.0.1");
