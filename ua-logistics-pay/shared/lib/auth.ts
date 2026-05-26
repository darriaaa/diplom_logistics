import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/shared/lib/prisma";

export const SESSION_COOKIE = "nexroute_session";
const SESSION_DAYS = 7;

type SafeUser = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  city: string | null;
  company: string | null;
  clientType: string;
  role: string;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function secureCookie() {
  return process.env.NODE_ENV === "production";
}

export function verifyCsrf(sessionToken: string, submittedToken: string) {
  const expected = createHash("sha256").update(`${process.env.SESSION_SECRET ?? "nexroute"}:${sessionToken}`).digest("hex");
  return expected === submittedToken;
}

export function csrfForSession(sessionToken: string) {
  return createHash("sha256").update(`${process.env.SESSION_SECRET ?? "nexroute"}:${sessionToken}`).digest("hex");
}

export async function createSession(userId: string) {
  const rawToken = randomBytes(32).toString("hex");
  const token = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { userId, token, expiresAt } });
  const store = await cookies();
  store.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookie(),
    path: "/",
    expires: expiresAt,
  });
  return rawToken;
}

export async function destroySession() {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE)?.value;
  if (rawToken) {
    await prisma.session.deleteMany({ where: { token: hashToken(rawToken) } }).catch(() => null);
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE)?.value;
  if (!rawToken) return null;
  const session = await prisma.session.findUnique({
    where: { token: hashToken(rawToken) },
    include: { user: true },
  }).catch(() => null);
  if (!session || session.expiresAt < new Date()) {
    if (session) await prisma.session.delete({ where: { id: session.id } }).catch(() => null);
    return null;
  }
  const user = session.user;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    city: user.city,
    company: user.company,
    clientType: user.clientType,
    role: user.role,
  };
}
