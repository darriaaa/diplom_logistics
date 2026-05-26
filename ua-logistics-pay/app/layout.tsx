import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/shared/components/CartProvider";
import { SiteFooter } from "@/shared/components/SiteFooter";
import { SiteHeader } from "@/shared/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexRoute — логістичні послуги",
  description: "Багатосторінкова система замовлення логістичних послуг, кабінету клієнта та оплати у гривні.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="uk">
      <body>
        <CartProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
