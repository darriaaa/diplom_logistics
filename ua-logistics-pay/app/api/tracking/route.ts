import { NextResponse } from "next/server";
import { prisma } from "@/shared/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = String(searchParams.get("code") ?? "").trim();
  if (!code) return NextResponse.json({ error: "Вкажіть трек-номер." }, { status: 400 });
  const order = await prisma.order.findFirst({
    where: { trackingNumber: code },
    include: { items: { include: { service: true } }, payment: true },
  });
  if (!order) return NextResponse.json({ error: "Відправлення не знайдено." }, { status: 404 });
  return NextResponse.json({ order });
}
