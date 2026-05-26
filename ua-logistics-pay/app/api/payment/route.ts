import { NextResponse } from "next/server";
import { getCurrentUser } from "@/shared/lib/auth";
import { prisma } from "@/shared/lib/prisma";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Потрібно увійти в систему." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const orderId = String(body?.orderId ?? "");
  const method = String(body?.method ?? "card");
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id }, include: { payment: true } });
  if (!order) return NextResponse.json({ error: "Замовлення не знайдено." }, { status: 404 });

  const feeUah = Math.max(12, Math.round(order.totalUah * 0.012));
  const invoiceId = order.payment?.invoiceId ?? `WP-${order.orderNumber}-${Date.now().toString().slice(-4)}`;
  const payment = await prisma.payment.upsert({
    where: { orderId: order.id },
    update: { method, amountUah: order.totalUah, feeUah, status: "PAID", paidAt: new Date() },
    create: { orderId: order.id, invoiceId, method, amountUah: order.totalUah, feeUah, status: "PAID", paidAt: new Date() },
  });
  await prisma.order.update({ where: { id: order.id }, data: { status: "PAID" } });
  return NextResponse.json({ ok: true, payment, order: { ...order, status: "PAID" }, totalToPay: order.totalUah + feeUah });
}
