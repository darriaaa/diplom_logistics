export type OrderStatus = "Оплачено" | "У дорозі" | "Очікує оплати" | "Виконано";

export type ClientOrder = {
  id: string;
  route: string;
  service: string;
  status: OrderStatus;
  amount: number;
  date: string;
  tracking: string;
};

export const profile = {
  name: "Дар'я Безкровна",
  email: "client@nexroute.ua",
  phone: "+380 67 123 45 67",
  company: "NexRoute Client",
  city: "Київ",
};

export const orders: ClientOrder[] = [
  { id: "NR-260501", route: "Київ → Львів", service: "Регіональне вантажне перевезення", status: "У дорозі", amount: 1680, date: "25.05.2026", tracking: "NX-8472-1904" },
  { id: "NR-260417", route: "Одеса → Київ", service: "Пакування та страхування", status: "Виконано", amount: 540, date: "17.04.2026", tracking: "NX-5520-7713" },
  { id: "NR-260402", route: "Київ → Варшава", service: "Міжнародна доставка документів", status: "Оплачено", amount: 3100, date: "02.04.2026", tracking: "NX-1039-6402" },
];

export const savedAddresses = [
  "Київ, вул. Хрещатик, 22",
  "Львів, просп. Свободи, 15",
  "Одеса, вул. Дерибасівська, 8",
];

export const notifications = [
  "Інвойс NR-260501 підтверджено платіжним шлюзом.",
  "Відправлення NX-8472-1904 передано кур'єру.",
  "Для маршруту Київ → Львів доступне оновлення статусу.",
];
