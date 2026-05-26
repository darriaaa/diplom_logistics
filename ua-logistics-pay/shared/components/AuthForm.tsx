"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "login" | "register";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Не вдалося виконати дію.");
      return;
    }
    router.push("/account");
    router.refresh();
  };

  return (
    <div className="auth-card panel">
      <div className="auth-switch" role="tablist" aria-label="Авторизація">
        <button className={mode === "login" ? "active" : ""} type="button" onClick={() => setMode("login")}>Вхід</button>
        <button className={mode === "register" ? "active" : ""} type="button" onClick={() => setMode("register")}>Реєстрація</button>
      </div>
      <form className="form auth-form" onSubmit={submit}>
        {mode === "register" && <label>ПІБ<input name="name" placeholder="Імʼя та прізвище" required /></label>}
        <label>Email<input name="email" type="email" placeholder="client@nexroute.ua" defaultValue={mode === "login" ? "client@nexroute.ua" : ""} required /></label>
        <label>Пароль<input name="password" type="password" placeholder="мінімум 8 символів" defaultValue={mode === "login" ? "nexroute2026" : ""} minLength={8} required /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary" type="submit" disabled={loading}>{loading ? "Зачекайте..." : mode === "login" ? "Увійти" : "Створити акаунт"}</button>
      </form>
      <p className="auth-hint">Для перевірки: <strong>client@nexroute.ua</strong> / <strong>nexroute2026</strong></p>
    </div>
  );
}
