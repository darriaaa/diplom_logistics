"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/shared/components/CartProvider";
import { formatUAH } from "@/shared/lib/format";

const links = [
  { href: "/", label: "Головна" },
  { href: "/catalog", label: "Каталог" },
  { href: "/checkout", label: "Оформлення" },
  { href: "/payment", label: "Оплата" },
  { href: "/tracking", label: "Трекінг" },
  { href: "/account", label: "Кабінет" },
  { href: "/profile", label: "Профіль" },
];

type HeaderUser = { name: string; email: string } | null;

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, total } = useCart();
  const [user, setUser] = useState<HeaderUser>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="NexRoute home">
        <Image src="/logo.png" width={132} height={70} alt="NexRoute logo" priority />
      </Link>
      <nav className="main-nav" aria-label="Основна навігація">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? "nav-link active" : "nav-link"}>
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="header-actions">
        {user ? (
          <button className="login-pill" type="button" onClick={logout}>Вийти · {user.name.split(" ")[0]}</button>
        ) : (
          <Link className="login-pill" href="/login">Вхід</Link>
        )}
        <Link className="cart-pill" href="/checkout"><span>{formatUAH(total)}</span><strong>🛒 {count}</strong></Link>
      </div>
    </header>
  );
}
