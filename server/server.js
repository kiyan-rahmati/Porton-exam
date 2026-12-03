import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { initializeStore, readCollection, writeCollection } from "./lib/store.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || "0.0.0.0";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map();
const attempts = new Map();
const MIME = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".svg":"image/svg+xml", ".ico":"image/x-icon" };

function send(res, status, payload) {
  res.writeHead(status, { "content-type":"application/json; charset=utf-8", "cache-control":"no-store", "x-content-type-options":"nosniff" });
  res.end(JSON.stringify(payload));
}
function nationalCodeValid(value) {
  const code = String(value || "").replace(/\D/g, "");
  if (!/^\d{10}$/.test(code) || /^(\d)\1{9}$/.test(code)) return false;
  const check = Number(code[9]);
  const sum = code.slice(0,9).split("").reduce((total, digit, index) => total + Number(digit) * (10-index), 0) % 11;
  return sum < 2 ? check === sum : check === 11 - sum;
}
function nationalCodeDigest(code) {
  const secret = process.env.PROTON_ID_SECRET;
  if (!secret) throw new Error("PROTON_ID_SECRET is not configured");
  return crypto.createHmac("sha256", secret).update(String(code)).digest("hex");
}
function passwordHash(password, salt = crypto.randomBytes(16).toString("hex")) {
  return new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (err, key) => err ? reject(err) : resolve(`${salt}:${key.toString("hex")}`)));
}
async function passwordMatches(password, stored) {
  const [salt, keyHex] = String(stored || "").split(":");
  if (!salt || !keyHex) return false;
  const actual = await passwordHash(password, salt);
  const a = Buffer.from(actual.split(":")[1], "hex"), b = Buffer.from(keyHex, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
async function bodyJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20_000) throw new Error("Request body is too large.");
  }
  try { return JSON.parse(raw || "{}"); } catch { throw new Error("Invalid request format."); }
}
function clientIp(req) { return req.socket.remoteAddress || "unknown"; }
function rateLimit(req) {
  const key = clientIp(req), now = Date.now(), entry = attempts.get(key) || { count:0, start:now };
  if (now - entry.start > 10 * 60 * 1000) { entry.count = 0; entry.start = now; }
  entry.count++; attempts.set(key, entry);
  return entry.count <= 30;
}
function publicUser(user) {
  const { passwordHash: _password, nationalCodeHash: _national, ...safe } = user;
  return safe;
}
function getSession(req) {
  const token = (req.headers.cookie || "").split(";").map(x=>x.trim()).find(x=>x.startsWith("proton_session="))?.slice("proton_session=".length);
  const session = token && sessions.get(token);
  if (!session || session.expires < Date.now()) { if (token) sessions.delete(token); return null; }
  return session;
}
async function handleApi(req, res, url) {
  if (!rateLimit(req)) return send(res, 429, { error:"Too many requests. Please try again later." });
  if (req.method === "GET" && url.pathname === "/api/bootstrap") {
    const users = await readCollection("users");
    return send(res, 200, { initialized: users.length > 0, registrationOpen: true, firstAccountRole: users.length === 0 ? "admin" : "student" });
  }
  if (req.method === "POST" && url.pathname === "/api/register") {
    const input = await bodyJson(req);
    const name = String(input.name || "").trim();
    const username = String(input.username || "").trim().toLowerCase();
    const password = String(input.password || "");
    const nationalCode = String(input.nationalCode || "").replace(/\D/g, "");
    if (name.length < 3 || name.length > 70) return send(res, 400, { error:"Name must be between 3 and 70 characters." });
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) return send(res, 400, { error:"Username must be 3–30 characters and may contain letters, numbers, dots, underscores, and hyphens." });
    if (password.length < 10 || password.length > 128) return send(res, 400, { error:"Password must be at least 10 characters." });
    if (!nationalCodeValid(nationalCode)) return send(res, 400, { error:"Invalid national ID number." });
    const nationalCodeHash = nationalCodeDigest(nationalCode);
    const users = await readCollection("users");
    if (users.some(u => u.username === username)) return send(res, 409, { error:"This username is already registered." });
    if (users.some(u => u.nationalCodeHash === nationalCodeHash)) return send(res, 409, { error:"An account already exists for this national ID." });
    const user = { id:crypto.randomUUID(), name, username, role:users.length === 0 ? "admin" : "student", active:true, nationalCodeHash, passwordHash:await passwordHash(password), createdAt:new Date().toISOString() };
    users.push(user); await writeCollection("users", users);
    return send(res, 201, { message:"Account created successfully.", user:publicUser(user) });
  }
  if (req.method === "POST" && url.pathname === "/api/login") {
    const input = await bodyJson(req), username = String(input.username || "").trim().toLowerCase();
    const users = await readCollection("users"), user = users.find(u=>u.username===username && u.active!==false);
    if (!user || !(await passwordMatches(String(input.password || ""), user.passwordHash))) return send(res, 401, { error:"Incorrect username or password." });
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, { userId:user.id, expires:Date.now()+SESSION_TTL_MS });
    res.setHeader("set-cookie", `proton_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_MS/1000}`);
    return send(res, 200, { user:publicUser(user) });
  }
  if (req.method === "POST" && url.pathname === "/api/logout") {
    const token = (req.headers.cookie || "").split(";").map(x=>x.trim()).find(x=>x.startsWith("proton_session="))?.slice("proton_session=".length);
    if (token) sessions.delete(token);
    res.setHeader("set-cookie", "proton_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0");
    return send(res, 200, { message:"Signed out." });
  }
  if (req.method === "GET" && url.pathname === "/api/me") {
    const session = getSession(req);
    if (!session) return send(res, 401, { error:"Please sign in first." });
    const user = (await readCollection("users")).find(u=>u.id===session.userId);
    return user ? send(res, 200, { user:publicUser(user) }) : send(res, 401, { error:"Account not found." });
  }
  if (req.method === "GET" && url.pathname === "/api/health") return send(res, 200, { status:"ok", app:"Proton Exam", mode:"local-network-json" });
  return send(res, 404, { error:"API route not found." });
}
async function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const target = path.resolve(ROOT, `.${pathname}`);
  if (!target.startsWith(ROOT + path.sep) && target !== path.join(ROOT,"index.html")) return send(res,403,{error:"Forbidden"});
  try {
    const stat = await fs.stat(target);
    if (!stat.isFile()) return send(res,404,{error:"File not found"});
    const data = await fs.readFile(target);
    res.writeHead(200, { "content-type":MIME[path.extname(target)] || "application/octet-stream", "x-content-type-options":"nosniff" });
    res.end(data);
  } catch { res.writeHead(404); res.end("Not found"); }
}
await initializeStore();
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) await handleApi(req,res,url);
    else await serveStatic(req,res,url);
  } catch (error) {
    console.error(error);
    send(res, 500, { error:"Internal server error." });
  }
});
server.listen(PORT, HOST, () => {
  console.log(`Proton Exam is running: http://localhost:${PORT}`);
  console.log(`LAN access: http://<THIS-COMPUTER-LAN-IP>:${PORT}`);
  console.log("Set PROTON_ID_SECRET before starting the server.");
});
