import { NextResponse } from "next/server";
import { getCurrentUser } from "@/shared/lib/auth";
import { prisma } from "@/shared/lib/prisma";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Потрібно увійти в систему." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: String(body?.name ?? user.name).trim(),
      phone: String(body?.phone ?? "").trim(),
      city: String(body?.city ?? "").trim(),
      company: String(body?.company ?? "").trim(),
      clientType: String(body?.clientType ?? "Фізична особа").trim(),
    },
  });
  return NextResponse.json({ ok: true, user: { id: updated.id, email: updated.email, name: updated.name } });
}
