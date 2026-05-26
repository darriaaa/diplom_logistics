import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/shared/lib/auth";
import { prisma } from "@/shared/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const name = String(body?.name ?? "").trim();
  const password = String(body?.password ?? "");

  if (!email || !name || password.length < 8) {
    return NextResponse.json({ error: "Вкажіть імʼя, email і пароль від 8 символів." }, { status: 400 });
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: "Користувач із таким email уже існує." }, { status: 409 });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, name, passwordHash, clientType: "Фізична особа", city: "Київ" },
  });
  await createSession(user.id);
  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
}
