"use client";

import Link from "next/link";
import { useCart } from "@/shared/components/CartProvider";
import { formatUAH } from "@/shared/lib/format";
import { optionMetadata } from "@/shared/lib/catalog";

type CartSummaryProps = {
  compact?: boolean;
};

export function CartSummary({ compact }: CartSummaryProps) {
  const { items, total, increaseQty, decreaseQty, removeFromCart, clearCart } = useCart();

  return (
    <aside className={compact ? "cart-card compact" : "cart-card"}>
      <div className="section-kicker">Кошик (Cart)</div>
      <h2>Замовлення</h2>
      {items.length === 0 ? (
        <div className="empty-state">
          <p>Кошик порожній. Додайте послуги з каталогу, щоб сформувати заявку.</p>
          <Link className="secondary" href="/catalog">До каталогу</Link>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) => (
              <div className="cart-row" key={item.cartItemId}>
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  <strong>{item.titleUa}</strong>
                  <span>{item.qty} × {formatUAH(item.price)}</span>
                  {item.selectedOptions && item.selectedOptions.length > 0 && (
                    <div className="cart-item-options" style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "2px" }}>
                      {item.selectedOptions.map((opt) => (
                        <span
                          key={opt}
                          className="cart-option-badge"
                          style={{
                            fontSize: "10px",
                            background: "var(--primary-soft)",
                            color: "var(--primary-dark)",
                            padding: "2px 6px",
                            borderRadius: "999px",
                            fontWeight: 850
                          }}
                        >
                          +{optionMetadata[opt]?.labelUa || opt}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="qty-actions">
                  <button type="button" onClick={() => decreaseQty(item.cartItemId)} aria-label="Зменшити кількість">−</button>
                  <button type="button" onClick={() => increaseQty(item.cartItemId)} aria-label="Збільшити кількість">+</button>
                  <button type="button" onClick={() => removeFromCart(item.cartItemId)} aria-label="Видалити">×</button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-total"><span>Разом (Total)</span><strong>{formatUAH(total)}</strong></div>
          <div className="cart-actions">
            <button className="secondary button-like" type="button" onClick={clearCart}>Очистити</button>
            {!compact && <Link className="primary" href="/payment">До оплати</Link>}
          </div>
        </>
      )}
    </aside>
  );
}
