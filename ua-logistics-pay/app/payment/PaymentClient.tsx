"use client";

import Link from "next/link";
import { CartSummary } from "@/shared/components/CartSummary";
import { PaymentGateway } from "@/shared/components/PaymentGateway";
import { useCart } from "@/shared/components/CartProvider";

export function PaymentClient({ orderId }: { orderId?: string }) {
  const { total, count } = useCart();
  return (
    <main>
      <section className="section payment-intro">
        <div><div className="section-kicker">Оплата (Payment)</div><h1 className="page-title">Оплата замовлення</h1><p className="page-lead">Перевірте склад кошика та підтвердьте оплату інвойсу у гривні.</p></div>
        <Link className="secondary" href="/checkout">Повернутися до заявки</Link>
      </section>
      <section className="payment-layout"><CartSummary compact /><PaymentGateway amount={total} orderId={orderId} disabled={count === 0 || !orderId} /></section>
    </main>
  );
}
