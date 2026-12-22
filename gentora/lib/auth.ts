/**
 * Admin authentication — email + password, stored in D1.
 * Passwords: PBKDF2-SHA256 (100k iterations, random salt). Sessions: random id in an
 * httpOnly cookie, looked up in the sessions table (7-day expiry).
 */
import { cookies } from "next/headers";
import { getDB, requireDB } from "@/lib/db";

export const SESSION_COOKIE = "vs_admin";
const SESSION_DAYS = 7;
const ITERATIONS = 100_000;

const hex = (b: ArrayBuffer | Uint8Array) => Array.from(b instanceof Uint8Array ? b : new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
const randomHex = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));

export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: ITERATIONS }, key, 256);
  return hex(bits);
}

/** constant-time comparison */
const same = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};

export async function adminCount() {
  const db = await getDB();
  if (!db) return -1;
  try {
    const r = await db.prepare("SELECT COUNT(*) AS n FROM admins").first<{ n: number }>();
    return Number(r?.n ?? 0);
  } catch {
    return -1;
  }
}

export async function createAdmin(email: string, name: string, password: string) {
  const db = await requireDB();
  const salt = randomHex(16);
  await db
    .prepare("INSERT INTO admins (id, email, name, password_hash, salt) VALUES (?, ?, ?, ?, ?)")
    .bind(randomHex(12), email.trim().toLowerCase(), name.trim(), await hashPassword(password, salt), salt)
    .run();
}

export async function verifyLogin(email: string, password: string) {
  const db = await requireDB();
  const row = await db.prepare("SELECT id, password_hash, salt FROM admins WHERE email = ?").bind(email.trim().toLowerCase()).first<{ id: string; password_hash: string; salt: string }>();
  if (!row) {
    await hashPassword(password, "timing-equaliser"); // keep timing similar for unknown emails
    return null;
  }
  return same(await hashPassword(password, row.salt), row.password_hash) ? row.id : null;
}

export async function startSession(adminId: string) {
  const db = await requireDB();
  const id = randomHex(32);
  const expires = Date.now() + SESSION_DAYS * 86400_000;
  await db.prepare("INSERT INTO sessions (id, admin_id, expires_at) VALUES (?, ?, ?)").bind(id, adminId, expires).run();
  await db.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(Date.now()).run();
  (await cookies()).set(SESSION_COOKIE, id, { httpOnly: true, secure: true, sameSite: "lax", path: "/", expires: new Date(expires) });
}

export async function endSession() {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (id) {
    const db = await getDB();
    await db?.prepare("DELETE FROM sessions WHERE id = ?").bind(id).run();
  }
  jar.delete(SESSION_COOKIE);
}

export async function currentAdmin() {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const db = await getDB();
  if (!db) return null;
  try {
    return await db
      .prepare("SELECT a.id, a.email, a.name FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.id = ? AND s.expires_at > ?")
      .bind(id, Date.now())
      .first<{ id: string; email: string; name: string | null }>();
  } catch {
    return null;
  }
}
