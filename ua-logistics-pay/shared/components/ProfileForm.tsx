"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Props = { user: { name: string; email: string; phone: string | null; company: string | null; city: string | null; clientType: string } };

export function ProfileForm({ user }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    setLoading(true);
    const res = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setMessage(data.error ?? "Не вдалося зберегти профіль.");
      return;
    }
    setMessage("Зміни збережено.");
    router.refresh();
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>ПІБ (Full name)<input name="name" defaultValue={user.name} required /></label>
      <label>Email<input defaultValue={user.email} disabled /></label>
      <label>Телефон (Phone)<input name="phone" defaultValue={user.phone ?? ""} /></label>
      <label>Компанія (Company)<input name="company" defaultValue={user.company ?? ""} /></label>
      <label>Місто (City)<input name="city" defaultValue={user.city ?? ""} /></label>
      <label>Тип клієнта (Client type)<select name="clientType" defaultValue={user.clientType}><option>Фізична особа</option><option>ФОП</option><option>Компанія</option><option>Корпоративний клієнт</option></select></label>
      {message && <p className={message.includes("збережено") ? "form-success" : "form-error"}>{message}</p>}
      <div className="form-actions"><button className="primary" type="submit" disabled={loading}>{loading ? "Збереження..." : "Зберегти зміни"}</button><button className="secondary" type="button" onClick={() => router.push("/account")}>Скасувати</button></div>
    </form>
  );
}
