import { NextResponse } from "next/server";
import { getCurrentUser } from "@/shared/lib/auth";
import { prisma } from "@/shared/lib/prisma";
import { optionMetadata } from "@/shared/lib/catalog";

type CartPayloadItem = {
  id: string;
  qty: number;
  selectedOptions?: string[];
};

function orderNumber() {
  return `NR-${new Date().getFullYear().toString().slice(-2)}${String(Date.now()).slice(-6)}`;
}

function trackingNumber() {
  return `NX-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Потрібно увійти в систему." }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { include: { service: true } }, payment: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Перед оформленням замовлення увійдіть у профіль." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const items = (body?.items ?? []) as CartPayloadItem[];

  if (!items.length) return NextResponse.json({ error: "Кошик порожній." }, { status: 400 });

  const serviceIds = items.map((item) => item.id);
  const services: any[] = await prisma.logisticsService.findMany({ where: { id: { in: serviceIds } } });
  if (!services.length) return NextResponse.json({ error: "Послуги не знайдено в базі даних." }, { status: 400 });

  const normalized = items
    .map((item) => {
      const service = services.find((s: any) => s.id === item.id);
      if (!service) return null;
      const qty = Math.max(1, Math.min(99, Number(item.qty) || 1));
      
      // Calculate selected options prices
      let optionsPrice = 0;
      const selectedOptions = item.selectedOptions || [];
      selectedOptions.forEach((opt) => {
        optionsPrice += optionMetadata[opt]?.price || 0;
      });

      return {
        service,
        qty,
        priceUah: service.priceUah + optionsPrice,
        selectedOptions,
      };
    })
    .filter(Boolean) as { service: typeof services[number]; qty: number; priceUah: number; selectedOptions: string[] }[];

  const totalUah = normalized.reduce((sum, item) => sum + item.priceUah * item.qty, 0);

  // Build comment appending selected options
  let finalComment = String(body?.comment ?? "").trim();
  const optionsSummaryParts = normalized
    .filter((item) => item.selectedOptions && item.selectedOptions.length > 0)
    .map((item) => {
      const optionsNames = item.selectedOptions
        .map((opt) => optionMetadata[opt]?.labelUa || opt)
        .join(", ");
      return `[${item.service.titleUa}]: + доп. опції (${optionsNames})`;
    });

  if (optionsSummaryParts.length > 0) {
    const addonsSection = `\n\n--- Додаткові опції ---\n${optionsSummaryParts.join("\n")}`;
    finalComment += addonsSection;
  }

  const order = await prisma.order.create({
    data: {
      orderNumber: orderNumber(),
      trackingNumber: trackingNumber(),
      userId: user.id,
      customerName: String(body?.customerName ?? user.name).trim(),
      customerPhone: String(body?.customerPhone ?? user.phone ?? "").trim(),
      customerEmail: String(body?.customerEmail ?? user.email).trim(),
      senderCity: String(body?.senderCity ?? "").trim(),
      senderAddress: String(body?.senderAddress ?? "").trim(),
      receiverCity: String(body?.receiverCity ?? "").trim(),
      receiverAddress: String(body?.receiverAddress ?? "").trim(),
      deliveryDate: String(body?.deliveryDate ?? "").trim(),
      comment: finalComment,
      totalUah,
      items: {
        create: normalized.map((item) => ({
          serviceId: item.service.id,
          qty: item.qty,
          priceUah: item.priceUah,
        })),
      },
    },
    include: { items: { include: { service: true } } },
  });

  return NextResponse.json({ ok: true, order });
}
