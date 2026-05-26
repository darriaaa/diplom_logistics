"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/shared/components/CartProvider";

export function CheckoutForm() {
  const router = useRouter();
  const { count, items } = useCart();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Strip out numbers and special characters, allowing only letters, spaces, hyphens, and apostrophes
    const filtered = e.target.value.replace(/[^a-zA-Zа-яА-ЯєЄіІїЇґҐ'\-\s]/g, "");
    setCustomerName(filtered);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/\D/g, "");
    if (clean.length === 0) {
      setCustomerPhone("");
      return;
    }

    let formatted = "+380";
    const body = clean.startsWith("380") ? clean.slice(3) : clean;
    if (body.length > 0) {
      formatted += ` (${body.slice(0, 2)}`;
    }
    if (body.length > 2) {
      formatted += `) ${body.slice(2, 5)}`;
    }
    if (body.length > 5) {
      formatted += `-${body.slice(5, 7)}`;
    }
    if (body.length > 7) {
      formatted += `-${body.slice(7, 9)}`;
    }
    setCustomerPhone(formatted);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Кошик порожній. Додайте хоча б одну послугу.");
      return;
    }

    // Name validation: Must have at least 2 words (Surname and Name)
    const nameParts = customerName.trim().split(/\s+/);
    if (nameParts.length < 2 || nameParts.some((part) => part.length < 2)) {
      setError("Будь ласка, введіть повне ПІБ клієнта (Прізвище та Ім'я, тільки літери).");
      return;
    }

    // Phone validation: Must be fully entered (12 digits total)
    const phoneDigits = customerPhone.replace(/\D/g, "");
    if (phoneDigits.length !== 12) {
      setError("Номер телефону має бути повністю заповнений (+380 XX XXX XX XX).");
      return;
    }

    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: String(form.get("customerEmail") ?? ""),
      senderCity: String(form.get("senderCity") ?? ""),
      senderAddress: String(form.get("senderAddress") ?? ""),
      receiverCity: String(form.get("receiverCity") ?? ""),
      receiverAddress: String(form.get("receiverAddress") ?? ""),
      deliveryDate: String(form.get("deliveryDate") ?? ""),
      comment: String(form.get("comment") ?? ""),
      items: items.map((item) => ({
        id: item.id,
        qty: item.qty,
        selectedOptions: item.selectedOptions,
      })),
    };

    setLoading(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Не вдалося створити замовлення.");
      return;
    }
    router.push(`/payment?orderId=${data.order.id}`);
  };

  return (
    <div className="checkout-card">
      <div className="section-kicker">Оформлення (Checkout)</div>
      <h1 className="page-title">Дані замовлення</h1>
      <p className="page-lead">Заповніть контактні дані, адреси та додаткові умови доставки для оформлення заявки.</p>
      
      <form className="form" onSubmit={submit}>
        <label>
          ПІБ клієнта (Full name)
          <input
            name="customerName"
            placeholder="Петренко Іван"
            value={customerName}
            onChange={handleNameChange}
            required
          />
        </label>
        
        <label>
          Телефон (Phone)
          <input
            name="customerPhone"
            placeholder="+380 (XX) XXX-XX-XX"
            value={customerPhone}
            onChange={handlePhoneChange}
            required
          />
        </label>
        
        <label>
          Email
          <input
            name="customerEmail"
            type="email"
            placeholder="client@example.com"
            required
          />
        </label>
        
        <label>
          Місто відправлення (Sender city)
          <input
            name="senderCity"
            placeholder="Київ"
            required
          />
        </label>
        
        <label>
          Адреса відправлення (Sender address)
          <input
            name="senderAddress"
            placeholder="вул. ..."
            required
          />
        </label>
        
        <label>
          Місто отримання (Receiver city)
          <input
            name="receiverCity"
            placeholder="Львів"
            required
          />
        </label>
        
        <label>
          Адреса отримання (Receiver address)
          <input
            name="receiverAddress"
            placeholder="вул. ..."
            required
          />
        </label>
        
        <label>
          Бажана дата (Preferred date)
          <input
            name="deliveryDate"
            type="date"
          />
        </label>
        
        <label>
          Коментар (Comment)
          <textarea
            name="comment"
            placeholder="Особливі умови доставки, габарити, контакт отримувача"
          />
        </label>
        
        {error && <p className="form-error">{error}</p>}
        
        <div className="form-actions">
          <Link className="secondary" href="/catalog">Додати ще послуги</Link>
          <button className="primary" type="submit" disabled={loading || count === 0}>
            {loading ? "Створення..." : "Створити заявку та перейти до оплати"}
          </button>
        </div>
      </form>
    </div>
  );
}
