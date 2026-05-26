import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const services = [
  {
    "id": "express-documents",
    "titleUa": "Експрес-доставка документів",
    "titleEn": "Express document delivery",
    "category": "express",
    "descriptionUa": "Забір документів у відправника та доставка одержувачу в межах міста з підтвердженням вручення.",
    "descriptionEn": "Door-to-door document delivery with proof of receipt.",
    "price": 213,
    "etaUa": "1–3 години",
    "weightClass": "light",
    "speed": "today",
    "options": [
      "courier",
      "proof",
      "insurance",
      "tracking"
    ],
    "badges": [
      "документи",
      "сьогодні",
      "підпис"
    ],
    "icon": "📄",
    "accent": "blue"
  },
  {
    "id": "express-city",
    "titleUa": "Експрес-доставка по місту",
    "titleEn": "City express delivery",
    "category": "express",
    "descriptionUa": "Швидка доставка посилок малого та середнього розміру з онлайн-відстеженням маршруту.",
    "descriptionEn": "Fast parcel delivery with live route tracking.",
    "price": 501,
    "etaUa": "2–4 години",
    "weightClass": "medium",
    "speed": "today",
    "options": [
      "courier",
      "tracking",
      "insurance"
    ],
    "badges": [
      "місто",
      "відстеження",
      "курʼєр"
    ],
    "icon": "🏙️",
    "accent": "cyan"
  },
  {
    "id": "night-express",
    "titleUa": "Нічна експрес-доставка",
    "titleEn": "Night express delivery",
    "category": "express",
    "descriptionUa": "Термінова доставка у вечірній та нічний час для критичних відправлень.",
    "descriptionEn": "Urgent evening and night delivery for critical shipments.",
    "price": 317,
    "etaUa": "до ранку",
    "weightClass": "medium",
    "speed": "today",
    "options": [
      "night",
      "courier",
      "priority"
    ],
    "badges": [
      "нічна",
      "термінова",
      "пріоритет"
    ],
    "icon": "🌙",
    "accent": "navy"
  },
  {
    "id": "same-day-parcel",
    "titleUa": "Доставка посилки день-у-день",
    "titleEn": "Same-day parcel delivery",
    "category": "express",
    "descriptionUa": "Оформлення посилки з доставкою в той самий день у межах міста або агломерації.",
    "descriptionEn": "Same-day parcel service within a city or metropolitan area.",
    "price": 642,
    "etaUa": "до 8 годин",
    "weightClass": "medium",
    "speed": "today",
    "options": [
      "tracking",
      "courier",
      "sms"
    ],
    "badges": [
      "день-у-день",
      "SMS",
      "маршрут"
    ],
    "icon": "⚡",
    "accent": "orange"
  },
  {
    "id": "regional-cargo",
    "titleUa": "Регіональне вантажне перевезення",
    "titleEn": "Regional cargo shipping",
    "category": "cargo",
    "descriptionUa": "Перевезення коробів, меблів, техніки та габаритних відправлень між областями України.",
    "descriptionEn": "Regional shipping for boxes, furniture, equipment and oversized cargo.",
    "price": 1680,
    "etaUa": "1–2 дні",
    "weightClass": "heavy",
    "speed": "tomorrow",
    "options": [
      "insurance",
      "tracking",
      "packing"
    ],
    "badges": [
      "вантаж",
      "страхування",
      "області"
    ],
    "icon": "🚚",
    "accent": "blue"
  },
  {
    "id": "pallet-line",
    "titleUa": "Палетне перевезення",
    "titleEn": "Pallet line shipping",
    "category": "cargo",
    "descriptionUa": "Доставка палетованих вантажів для бізнесу з фіксацією ваги, обʼєму та маршруту.",
    "descriptionEn": "Palletized B2B cargo delivery with route and weight control.",
    "price": 2890,
    "etaUa": "1–3 дні",
    "weightClass": "pallet",
    "speed": "scheduled",
    "options": [
      "pallet",
      "insurance",
      "loading"
    ],
    "badges": [
      "палети",
      "B2B",
      "завантаження"
    ],
    "icon": "📦",
    "accent": "green"
  },
  {
    "id": "oversized-cargo",
    "titleUa": "Негабаритне відправлення",
    "titleEn": "Oversized cargo delivery",
    "category": "cargo",
    "descriptionUa": "Перевезення великогабаритних вантажів із попереднім погодженням маршруту та часу подачі транспорту.",
    "descriptionEn": "Oversized cargo service with route and vehicle scheduling.",
    "price": 4270,
    "etaUa": "за маршрутом",
    "weightClass": "heavy",
    "speed": "scheduled",
    "options": [
      "loading",
      "insurance",
      "route"
    ],
    "badges": [
      "негабарит",
      "маршрут",
      "контроль"
    ],
    "icon": "🏗️",
    "accent": "orange"
  },
  {
    "id": "temperature-route",
    "titleUa": "Температурний маршрут",
    "titleEn": "Temperature-controlled route",
    "category": "cargo",
    "descriptionUa": "Доставка товарів, що потребують контрольованого температурного режиму та пріоритетного моніторингу.",
    "descriptionEn": "Delivery for goods requiring temperature control and monitoring.",
    "price": 2350,
    "etaUa": "за графіком",
    "weightClass": "medium",
    "speed": "scheduled",
    "options": [
      "temperature",
      "monitoring",
      "priority"
    ],
    "badges": [
      "температура",
      "моніторинг",
      "пріоритет"
    ],
    "icon": "❄️",
    "accent": "cyan"
  },
  {
    "id": "courier-pickup",
    "titleUa": "Курʼєрський забір відправлення",
    "titleEn": "Courier pickup",
    "category": "courier",
    "descriptionUa": "Курʼєр прибуває за вказаною адресою, приймає відправлення та передає його в обробку.",
    "descriptionEn": "Courier pickup from a specified address for further processing.",
    "price": 180,
    "etaUa": "30–90 хв",
    "weightClass": "light",
    "speed": "today",
    "options": [
      "courier",
      "sms"
    ],
    "badges": [
      "забір",
      "курʼєр",
      "швидко"
    ],
    "icon": "🛵",
    "accent": "blue"
  },
  {
    "id": "door-delivery",
    "titleUa": "Доставка до дверей",
    "titleEn": "Door delivery",
    "category": "courier",
    "descriptionUa": "Фінальна доставка відправлення до дверей клієнта з дзвінком перед прибуттям.",
    "descriptionEn": "Final-mile delivery to the recipient door with arrival notification.",
    "price": 245,
    "etaUa": "у день прибуття",
    "weightClass": "medium",
    "speed": "today",
    "options": [
      "courier",
      "sms",
      "proof"
    ],
    "badges": [
      "до дверей",
      "дзвінок",
      "підтвердження"
    ],
    "icon": "🚪",
    "accent": "green"
  },
  {
    "id": "return-documents",
    "titleUa": "Повернення документів",
    "titleEn": "Document return",
    "category": "courier",
    "descriptionUa": "Організація повернення підписаних документів від одержувача до відправника.",
    "descriptionEn": "Return of signed documents from recipient to sender.",
    "price": 310,
    "etaUa": "1 день",
    "weightClass": "light",
    "speed": "tomorrow",
    "options": [
      "proof",
      "courier",
      "tracking"
    ],
    "badges": [
      "документи",
      "повернення",
      "підпис"
    ],
    "icon": "↩️",
    "accent": "navy"
  },
  {
    "id": "warehouse-week",
    "titleUa": "Складське зберігання 7 днів",
    "titleEn": "7-day warehouse storage",
    "category": "warehouse",
    "descriptionUa": "Відповідальне зберігання вантажу на складі з контролем статусу та фотофіксацією.",
    "descriptionEn": "Responsible storage with status control and photo confirmation.",
    "price": 920,
    "etaUa": "до 7 днів",
    "weightClass": "heavy",
    "speed": "scheduled",
    "options": [
      "warehouse",
      "photo",
      "monitoring"
    ],
    "badges": [
      "склад",
      "7 днів",
      "фото"
    ],
    "icon": "🏬",
    "accent": "blue"
  },
  {
    "id": "fulfillment-start",
    "titleUa": "Фулфілмент для малого бізнесу",
    "titleEn": "Small business fulfillment",
    "category": "warehouse",
    "descriptionUa": "Приймання товарів, коротке зберігання, пакування та передача замовлень у доставку.",
    "descriptionEn": "Goods receiving, short storage, packing and dispatch.",
    "price": 1490,
    "etaUa": "щоденно",
    "weightClass": "medium",
    "speed": "scheduled",
    "options": [
      "warehouse",
      "packing",
      "tracking"
    ],
    "badges": [
      "фулфілмент",
      "пакування",
      "бізнес"
    ],
    "icon": "🧾",
    "accent": "green"
  },
  {
    "id": "secure-storage",
    "titleUa": "Зберігання з охороною",
    "titleEn": "Secure storage",
    "category": "warehouse",
    "descriptionUa": "Складське розміщення цінних відправлень із посиленим контролем доступу.",
    "descriptionEn": "Secure storage for valuable shipments with restricted access control.",
    "price": 2760,
    "etaUa": "від 1 дня",
    "weightClass": "medium",
    "speed": "scheduled",
    "options": [
      "warehouse",
      "security",
      "insurance"
    ],
    "badges": [
      "охорона",
      "страхування",
      "контроль"
    ],
    "icon": "🔐",
    "accent": "navy"
  },
  {
    "id": "corporate-month",
    "titleUa": "Корпоративний пакет на місяць",
    "titleEn": "Monthly corporate package",
    "category": "corporate",
    "descriptionUa": "Абонентський пакет для регулярних відправлень компанії з пріоритетною підтримкою.",
    "descriptionEn": "Monthly logistics package for regular business shipments.",
    "price": 5200,
    "etaUa": "за договором",
    "weightClass": "pallet",
    "speed": "scheduled",
    "options": [
      "business",
      "priority",
      "tracking"
    ],
    "badges": [
      "корпоративна",
      "місяць",
      "SLA"
    ],
    "icon": "🏢",
    "accent": "blue"
  },
  {
    "id": "retail-network",
    "titleUa": "Логістика для торгової мережі",
    "titleEn": "Retail network logistics",
    "category": "corporate",
    "descriptionUa": "Планування регулярних рейсів між магазинами, складами та пунктами видачі.",
    "descriptionEn": "Scheduled logistics between stores, warehouses and pickup points.",
    "price": 7400,
    "etaUa": "за графіком",
    "weightClass": "pallet",
    "speed": "scheduled",
    "options": [
      "business",
      "route",
      "monitoring"
    ],
    "badges": [
      "мережа",
      "рейси",
      "планування"
    ],
    "icon": "🛣️",
    "accent": "cyan"
  },
  {
    "id": "intl-documents",
    "titleUa": "Міжнародна доставка документів",
    "titleEn": "International documents",
    "category": "international",
    "descriptionUa": "Відправлення документів за кордон із підготовкою супровідної інформації та трекінгом.",
    "descriptionEn": "International document shipping with tracking.",
    "price": 3100,
    "etaUa": "3–7 днів",
    "weightClass": "light",
    "speed": "international",
    "options": [
      "customs",
      "tracking",
      "priority"
    ],
    "badges": [
      "міжнародна",
      "документи",
      "трекінг"
    ],
    "icon": "✈️",
    "accent": "orange"
  },
  {
    "id": "intl-cargo",
    "titleUa": "Міжнародне вантажне відправлення",
    "titleEn": "International cargo shipment",
    "category": "international",
    "descriptionUa": "Міжнародне перевезення вантажу з митним супроводом, страхуванням і контролем маршруту.",
    "descriptionEn": "International cargo shipping with customs support and insurance.",
    "price": 8900,
    "etaUa": "5–14 днів",
    "weightClass": "pallet",
    "speed": "international",
    "options": [
      "customs",
      "insurance",
      "tracking",
      "route"
    ],
    "badges": [
      "експорт",
      "митниця",
      "страхування"
    ],
    "icon": "🌍",
    "accent": "green"
  }
];

async function main() {
  for (const service of services) {
    await prisma.logisticsService.upsert({
      where: { id: service.id },
      update: {
        titleUa: service.titleUa, titleEn: service.titleEn, category: service.category, descriptionUa: service.descriptionUa, descriptionEn: service.descriptionEn, priceUah: service.price, etaUa: service.etaUa, weightClass: service.weightClass, speed: service.speed, options: service.options, badges: service.badges, icon: service.icon, accent: service.accent
      },
      create: {
        id: service.id, titleUa: service.titleUa, titleEn: service.titleEn, category: service.category, descriptionUa: service.descriptionUa, descriptionEn: service.descriptionEn, priceUah: service.price, etaUa: service.etaUa, weightClass: service.weightClass, speed: service.speed, options: service.options, badges: service.badges, icon: service.icon, accent: service.accent
      }
    });
  }

  const passwordHash = await bcrypt.hash("nexroute2026", 12);
  const user = await prisma.user.upsert({
    where: { email: "client@nexroute.ua" },
    update: { name: "Дарʼя Безкровна", phone: "+380 67 123 45 67", city: "Київ", company: "NexRoute Client", clientType: "Фізична особа" },
    create: { email: "client@nexroute.ua", name: "Дарʼя Безкровна", passwordHash, phone: "+380 67 123 45 67", city: "Київ", company: "NexRoute Client", clientType: "Фізична особа" }
  });

  await prisma.address.createMany({
    data: [
      { userId: user.id, title: "Офіс", city: "Київ", address: "вул. Хрещатик, 22" },
      { userId: user.id, title: "Склад партнера", city: "Львів", address: "просп. Свободи, 15" },
      { userId: user.id, title: "Пункт прийому", city: "Одеса", address: "вул. Дерибасівська, 8" }
    ],
    skipDuplicates: true
  });

  const hasOrders = await prisma.order.count({ where: { userId: user.id } });
  if (hasOrders === 0) {
    const sample = [
      { number: "NR-260501", tracking: "NX-8472-1904", serviceId: "regional-cargo", route: ["Київ", "Львів"], status: "IN_TRANSIT" },
      { number: "NR-260417", tracking: "NX-5520-7713", serviceId: "fulfillment-start", route: ["Одеса", "Київ"], status: "COMPLETED" },
      { number: "NR-260402", tracking: "NX-1039-6402", serviceId: "intl-documents", route: ["Київ", "Варшава"], status: "PAID" }
    ];
    for (const item of sample) {
      const service = services.find((s) => s.id === item.serviceId);
      if (!service) continue;
      await prisma.order.create({
        data: {
          orderNumber: item.number, trackingNumber: item.tracking, userId: user.id, customerName: user.name, customerPhone: user.phone || "", customerEmail: user.email, senderCity: item.route[0], senderAddress: `${item.route[0]}, вул. Центральна, 12`, receiverCity: item.route[1], receiverAddress: `${item.route[1]}, відділення отримувача`, totalUah: service.price, status: item.status,
          items: { create: [{ serviceId: service.id, qty: 1, priceUah: service.price }] },
          payment: { create: { invoiceId: `WP-${item.number}`, method: "card", amountUah: service.price, feeUah: Math.max(12, Math.round(service.price * 0.012)), status: "PAID", paidAt: new Date() } }
        }
      });
    }
  }

  console.log("Seed completed. Login: client@nexroute.ua / nexroute2026");
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(async () => prisma.$disconnect());
