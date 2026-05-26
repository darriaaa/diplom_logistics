import Link from "next/link";
import { getCurrentUser } from "@/shared/lib/auth";
import { formatUAH } from "@/shared/lib/format";
import { prisma } from "@/shared/lib/prisma";

export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  CREATED: "Очікує оплати",
  PAID: "Оплачено",
  PROCESSING: "В обробці",
  IN_TRANSIT: "У дорозі",
  COMPLETED: "Виконано",
  CANCELLED: "Скасовано",
};

const statusClass: Record<string, string> = {
  CREATED: "status pending",
  PAID: "status paid",
  PROCESSING: "status transit",
  IN_TRANSIT: "status transit",
  COMPLETED: "status done",
  CANCELLED: "status pending",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main><section className="section login-required"><div className="section-kicker">Кабінет</div><h1 className="page-title">Потрібна авторизація</h1><p className="page-lead">Увійдіть, щоб переглядати історію замовлень, трек-номери, адреси та інвойси.</p><Link className="primary" href="/login">Увійти</Link></section></main>
    );
  }

  const [ordersRaw, addressesRaw] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, include: { items: { include: { service: true } }, payment: true }, orderBy: { createdAt: "desc" } }),
    prisma.address.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
  ]);
  const orders = ordersRaw as any[];
  const addresses = addressesRaw as any[];
  const paidTotal = orders.reduce((sum: number, order: any) => sum + order.totalUah, 0);
  const notifications = orders.slice(0, 3).map((order: any) => `${order.orderNumber}: ${statusLabel[order.status]} · ${order.trackingNumber}`);

  return (
    <main>
      <section className="section account-hero">
        <div><div className="section-kicker">Кабінет (Account)</div><h1 className="page-title">Особистий кабінет клієнта</h1><p className="page-lead">Замовлення, активні відправлення, інвойси, адреси та основні дії користувача зберігаються в PostgreSQL.</p></div>
        <div className="profile-mini-card"><div className="avatar">{user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div><div><strong>{user.name}</strong><span>{user.email}</span></div><Link className="secondary small" href="/profile">Профіль</Link></div>
      </section>
      <section className="dashboard-grid">
        <article className="metric-card"><span>Активні заявки</span><strong>{orders.length}</strong><p>Active orders</p></article>
        <article className="metric-card"><span>Сума інвойсів</span><strong>{formatUAH(paidTotal)}</strong><p>Invoice amount</p></article>
        <article className="metric-card"><span>Збережені адреси</span><strong>{addresses.length}</strong><p>Saved addresses</p></article>
      </section>
      <section className="account-layout section">
        <div className="panel wide-panel"><div className="panel-heading"><div><div className="section-kicker">Замовлення (Orders)</div><h2>Історія відправлень</h2></div><Link className="primary small" href="/catalog">Нове замовлення</Link></div>
          {orders.length === 0 ? <div className="empty-state"><p>Замовлень ще немає. Додайте послугу до кошика та оформіть заявку.</p><Link className="primary small" href="/catalog">До каталогу</Link></div> : <div className="orders-table"><div className="table-row table-head"><span>№</span><span>Маршрут</span><span>Послуги</span><span>Статус</span><span>Сума</span></div>{orders.map((order: any) => <div className="table-row" key={order.id}><span><strong>{order.orderNumber}</strong><small>{order.createdAt.toLocaleDateString("uk-UA")}</small></span><span>{order.senderCity} → {order.receiverCity}<small>{order.trackingNumber}</small></span><span>{order.items.map((item: any) => item.service.titleUa).join(", ")}</span><span><b className={statusClass[order.status]}>{statusLabel[order.status]}</b></span><span>{formatUAH(order.totalUah)}</span></div>)}</div>}
        </div>
        <aside className="side-column"><div className="panel"><div className="section-kicker">Адреси (Addresses)</div><h2>Збережені адреси</h2><div className="simple-list">{addresses.length ? addresses.map((address: any) => <span key={address.id}>{address.title}: {address.city}, {address.address}</span>) : <span>Адреси зʼявляться після оформлення замовлень.</span>}</div></div><div className="panel"><div className="section-kicker">Сповіщення (Notifications)</div><h2>Оновлення</h2><div className="simple-list">{notifications.length ? notifications.map((item: string) => <span key={item}>{item}</span>) : <span>Нових сповіщень немає.</span>}</div></div></aside>
      </section>
    </main>
  );
}
