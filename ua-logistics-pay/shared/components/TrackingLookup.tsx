"use client";

import { FormEvent, useState } from "react";
import { formatUAH } from "@/shared/lib/format";

type TrackingOrder = {
  orderNumber: string;
  trackingNumber: string;
  status: string;
  senderCity: string;
  receiverCity: string;
  totalUah: number;
  items: { service: { titleUa: string } }[];
};

const labels: Record<string, string> = {
  CREATED: "Заявку створено",
  PAID: "Інвойс оплачено",
  PROCESSING: "В обробці",
  IN_TRANSIT: "Передано курʼєру",
  COMPLETED: "Доставлено отримувачу",
  CANCELLED: "Скасовано",
};

const steps = ["CREATED", "PAID", "PROCESSING", "IN_TRANSIT", "COMPLETED"];

export function TrackingLookup() {
  const [code, setCode] = useState("NX-8472-1904");
  const [order, setOrder] = useState<TrackingOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch(`/api/tracking?code=${encodeURIComponent(code)}`, { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setOrder(null);
      setError(data.error ?? "Відправлення не знайдено.");
      return;
    }
    setOrder(data.order);
  };

  const currentIndex = order ? Math.max(0, steps.indexOf(order.status)) : 2;

  return (
    <div>
      <form className="tracking-form" onSubmit={submit}>
        <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Наприклад: NX-8472-1904" />
        <button className="primary" type="submit" disabled={loading}>{loading ? "Пошук..." : "Перевірити"}</button>
      </form>
      {error && <p className="form-error tracking-error">{error}</p>}
      {order && (
        <div className="tracking-result">
          <div className="tracking-summary"><strong>{order.orderNumber}</strong><span>{order.senderCity} → {order.receiverCity}</span><span>{formatUAH(order.totalUah)}</span></div>
          <div className="tracking-timeline">
            {steps.map((step, index) => <span key={step} className={index < currentIndex ? "done" : index === currentIndex ? "active" : ""}>{labels[step]}</span>)}
          </div>
          <div className="simple-list">{order.items.map((item, index) => <span key={`${item.service.titleUa}-${index}`}>{item.service.titleUa}</span>)}</div>
        </div>
      )}
    </div>
  );
}
