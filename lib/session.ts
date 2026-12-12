import { cookies } from "next/headers";
import crypto from "crypto";

const SECRET = process.env.SESSION_SECRET!;

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export function setClientSession(orderId: string) {
  const payload = Buffer.from(
    JSON.stringify({ orderId, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 })
  ).toString("base64url");
  const token = `${payload}.${sign(payload)}`;
  cookies().set("rs_client", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function getClientSession(): string | null {
  const raw = cookies().get("rs_client")?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig || sign(payload) !== sig) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (data.exp < Date.now()) return null;
    return data.orderId as string;
  } catch {
    return null;
  }
}

export function clearClientSession() {
  cookies().delete("rs_client");
}
