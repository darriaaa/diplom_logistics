"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/shared/components/CartProvider";
import { formatDateUk, formatUAH } from "@/shared/lib/format";

type PaymentGatewayProps = {
  amount: number;
  orderId?: string;
  disabled?: boolean;
};

type PaymentMethod = "card" | "privat24" | "mono" | "iban";
type Step = "init" | "pay" | "done";

type Receipt = {
  id: string;
  method: PaymentMethod;
  amount: number;
  createdAt: Date;
  status: "paid";
  payerInfo: string;
};

const methodLabels: Record<PaymentMethod, { ua: string; en: string; icon: string }> = {
  card: { ua: "Банківська картка", en: "Bank card", icon: "💳" },
  privat24: { ua: "Приват24", en: "Privat24", icon: "🏦" },
  mono: { ua: "mono", en: "mono", icon: "◼" },
  iban: { ua: "Рахунок IBAN", en: "IBAN invoice", icon: "▣" },
};

const stepLabels: { id: Step; ua: string }[] = [
  { id: "init", ua: "Реквізити" },
  { id: "pay", ua: "Оплата" },
  { id: "done", ua: "Завершено" },
];

export function PaymentGateway({ amount, orderId, disabled }: PaymentGatewayProps) {
  const { clearCart, items } = useCart();
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [receiptItems, setReceiptItems] = useState<typeof items>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("");

  // Card form states
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardholderName, setCardholderName] = useState("");

  // Phone state (for Mono/Privat24)
  const [phoneNumber, setPhoneNumber] = useState("");

  // IBAN state
  const [payerName, setPayerName] = useState("");
  const [payerTin, setPayerTin] = useState("");

  // Validation errors
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const serviceFee = useMemo(() => (amount > 0 ? Math.max(12, Math.round(amount * 0.012)) : 0), [amount]);
  const totalToPay = amount + serviceFee;
  const currentStep: Step = receipt ? "done" : isLoading ? "pay" : "init";

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    const matches = value.match(/\d{1,4}/g);
    const formatted = matches ? matches.join(" ") : "";
    setCardNumber(formatted);
    if (validationErrors.cardNumber) {
      setValidationErrors((prev) => ({ ...prev, cardNumber: "" }));
    }
  };

  const handleCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    let formatted = value;
    if (value.length > 2) {
      formatted = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
    }
    setCardExpiry(formatted);
    if (validationErrors.cardExpiry) {
      setValidationErrors((prev) => ({ ...prev, cardExpiry: "" }));
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/\D/g, "");
    if (clean.length === 0) {
      setPhoneNumber("");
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
    setPhoneNumber(formatted);
    if (validationErrors.phoneNumber) {
      setValidationErrors((prev) => ({ ...prev, phoneNumber: "" }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (method === "card") {
      if (cardNumber.replace(/\s/g, "").length !== 16) {
        errors.cardNumber = "Номер картки повинен містити 16 цифр";
      }
      const expiryReg = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
      if (!expiryReg.test(cardExpiry)) {
        errors.cardExpiry = "Термін дії має бути у форматі MM/YY";
      }
      if (cardCvv.length !== 3) {
        errors.cardCvv = "CVV повинен містити 3 цифри";
      }
      if (!cardholderName.trim()) {
        errors.cardholderName = "Введіть ім'я власника картки";
      }
    } else if (method === "mono" || method === "privat24") {
      const phoneDigits = phoneNumber.replace(/\D/g, "");
      if (phoneDigits.length !== 12) {
        errors.phoneNumber = "Формат телефону: +380 (XX) XXX-XX-XX";
      }
    } else if (method === "iban") {
      if (!payerName.trim()) {
        errors.payerName = "Введіть ПІБ платника";
      }
      if (payerTin.length !== 10 && payerTin.length !== 8) {
        errors.payerTin = "Повинно бути 10 цифр (ІПН) або 8 (ЄДРПОУ)";
      }
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const processPayment = async () => {
    if (!amount || disabled || !orderId) {
      setError("Спочатку створіть заявку на сторінці оформлення.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setError("");
    setValidationErrors({});
    setIsLoading(true);

    const steps = [
      "З'єднання з безпечним шлюзом WitePay...",
      "Перевірка платіжних реквізитів...",
      "Очікування підтвердження 3D-Secure...",
      "Авторизація транзакції банком-емітентом...",
      "Фіналізація та формування квитанції...",
    ];

    for (let i = 0; i < steps.length; i++) {
      setLoadingStatus(steps[i]);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    const res = await fetch("/api/payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, method }),
    });

    const data = await res.json().catch(() => ({}));
    setIsLoading(false);
    setLoadingStatus("");

    if (!res.ok) {
      setError(data.error ?? "Оплату не підтверджено.");
      return;
    }

    // Capture items snapshot right before clearing
    setReceiptItems([...items]);

    let info = "";
    if (method === "card") {
      info = `Картка **** ${cardNumber.replace(/\s/g, "").slice(-4)}`;
    } else if (method === "mono" || method === "privat24") {
      info = `Мобільний ${phoneNumber}`;
    } else if (method === "iban") {
      info = `IBAN (${payerName}, Код: ${payerTin})`;
    }

    setReceipt({
      id: data.payment.invoiceId,
      method,
      amount: data.totalToPay,
      createdAt: new Date(),
      status: "paid",
      payerInfo: info,
    });
    clearCart();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="witepay-shell" id="payment">
      <div className="witepay-left">
        <div className="witepay-logo"><span>wite</span>pay</div>
        <div className="invoice-card">
          <div className="invoice-brand">witepay</div>
          <div className="invoice-title">Інвойс (Invoice)</div>
          <div className="invoice-row"><span>Точка продажу</span><strong>NexRoute</strong></div>
          <div className="invoice-row"><span>Номер замовлення</span><strong>{orderId ? orderId.slice(-8).toUpperCase() : "не створено"}</strong></div>
          <div className="invoice-row"><span>Номер інвойсу</span><strong>{receipt?.id ?? "після оплати"}</strong></div>
          <div className="invoice-total"><span>Сума інвойсу:</span><strong>{formatUAH(totalToPay)}</strong></div>
        </div>
        <div className="pay-links"><span>◉ Платіж у UAH</span><span>› Квитанція після сплати</span></div>
      </div>

      <div className="witepay-right">
        <div className="stepper" aria-label="Етапи оплати">
          {stepLabels.map((step, index) => {
            const active = step.id === currentStep;
            const completed = step.id === "init" && currentStep !== "init" || (receipt && step.id !== "pay");
            return <div className={active ? "step active" : completed ? "step completed" : "step"} key={step.id}><span>{index + 1}</span><small>{step.ua}</small></div>;
          })}
        </div>

        {receipt ? (
          <div className="official-receipt-box print-receipt-only">
            <div className="receipt-watermark">NexRoute</div>
            <div className="receipt-header">
              <div className="receipt-brand-row">
                <div className="receipt-brand">NexRoute Logistics</div>
                <div className="receipt-status-stamp">ОПЛАЧЕНО</div>
              </div>
              <h3 className="receipt-title">ОФІЦІЙНА КВИТАНЦІЯ ПРО ОПЛАТУ</h3>
              <p className="receipt-subtitle">Платіж успішно проведено через шлюз WitePay</p>
            </div>

            <div className="receipt-body">
              <div className="receipt-grid-info">
                <div><span>Квитанція №:</span><strong>{receipt.id}</strong></div>
                <div><span>Дата транзакції:</span><strong>{formatDateUk(receipt.createdAt)}</strong></div>
                <div><span>Замовлення №:</span><strong>{orderId ? orderId.slice(-8).toUpperCase() : ""}</strong></div>
                <div><span>Метод оплати:</span><strong>{receipt.payerInfo || methodLabels[receipt.method].ua}</strong></div>
              </div>

              <div className="receipt-items-table">
                <div className="table-header-row">
                  <span>Послуга</span>
                  <span>К-ть</span>
                  <span>Ціна</span>
                </div>
                {receiptItems.map((item) => (
                  <div className="table-item-row" key={item.id}>
                    <span className="item-name">{item.titleUa}<small>{item.titleEn}</small></span>
                    <span>{item.qty}</span>
                    <span>{formatUAH(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="receipt-totals-box">
                <div><span>Сума послуг:</span><span>{formatUAH(receipt.amount - serviceFee)}</span></div>
                <div><span>Комісія шлюзу:</span><span>{formatUAH(serviceFee)}</span></div>
                <div className="receipt-final-total"><span>Загалом сплачено:</span><strong>{formatUAH(receipt.amount)}</strong></div>
              </div>
            </div>

            <div className="receipt-footer">
              <div className="receipt-stamp-area">
                <div className="official-seal">
                  <svg viewBox="0 0 120 120" width="80" height="80">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(21, 89, 232, 0.45)" strokeWidth="2.5" strokeDasharray="4,4" />
                    <circle cx="60" cy="60" r="45" fill="none" stroke="rgba(21, 89, 232, 0.45)" strokeWidth="1" />
                    <text x="60" y="45" fill="rgba(21, 89, 232, 0.45)" fontSize="8" fontWeight="bold" textAnchor="middle">NEXROUTE</text>
                    <text x="60" y="60" fill="rgba(21, 89, 232, 0.45)" fontSize="6.5" textAnchor="middle">ТОВ "НЕКСРОУТ"</text>
                    <text x="60" y="72" fill="rgba(21, 89, 232, 0.45)" fontSize="6.5" textAnchor="middle">ДЛЯ КВИТАНЦІЙ</text>
                    <path d="M30 85 Q60 98 90 85" fill="none" stroke="rgba(21, 89, 232, 0.45)" strokeWidth="1.5" />
                  </svg>
                </div>
                <div className="signature-area">
                  <span>Касир: <em>Електронний підпис</em></span>
                  <small>Згенеровано автоматично NexRoute</small>
                </div>
              </div>
              <p className="legal-notice">Ця квитанція є офіційним підтвердженням здійснення платежу в системі NexRoute. Зберігайте цей документ для підтвердження оплати.</p>
            </div>

            <div className="receipt-actions no-print">
              <button className="primary small" type="button" onClick={handlePrint}>Друкувати квитанцію</button>
              <button className="secondary small" type="button" onClick={() => window.location.href = "/catalog"}>Повернутись до каталогу</button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="payment-loading-panel">
            <div className="payment-spinner-container">
              <div className="payment-spinner"></div>
            </div>
            <h3>Обробка транзакції...</h3>
            <p className="loading-status-text">{loadingStatus}</p>
          </div>
        ) : (
          <div className="payment-form-panel">
            <h2>Оберіть платіжний метод та валюту</h2>
            <p>Платіжний інвойс формується для створеного замовлення та зберігається в базі даних.</p>
            
            <label className="select-label">
              <span>Платіжний метод (Payment method)</span>
              <select value={method} onChange={(event) => { setMethod(event.target.value as PaymentMethod); setValidationErrors({}); }}>
                {(Object.keys(methodLabels) as PaymentMethod[]).map((key) => (
                  <option key={key} value={key}>{methodLabels[key].ua}</option>
                ))}
              </select>
            </label>

            <label className="select-label">
              <span>Валюта</span>
              <select value="UAH" disabled>
                <option value="UAH">Гривня UAH</option>
              </select>
            </label>

            <div className="payment-method-card">
              <span>{methodLabels[method].icon}</span>
              <div>
                <strong>{methodLabels[method].ua}</strong>
                <small>{methodLabels[method].en}</small>
              </div>
            </div>

            {/* Dynamic input fields based on payment method */}
            <div className="payment-inputs-container">
              {method === "card" && (
                <div className="payment-inputs-grid">
                  <label className="form-input-label">
                    <span>Номер картки</span>
                    <input
                      type="text"
                      className={validationErrors.cardNumber ? "error" : ""}
                      placeholder="4441 1111 2222 3333"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      maxLength={19}
                    />
                    {validationErrors.cardNumber && <span className="field-error">{validationErrors.cardNumber}</span>}
                  </label>
                  
                  <div className="input-row-half">
                    <label className="form-input-label">
                      <span>Термін дії</span>
                      <input
                        type="text"
                        className={validationErrors.cardExpiry ? "error" : ""}
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={handleCardExpiryChange}
                        maxLength={5}
                      />
                      {validationErrors.cardExpiry && <span className="field-error">{validationErrors.cardExpiry}</span>}
                    </label>
                    <label className="form-input-label">
                      <span>CVV2</span>
                      <input
                        type="password"
                        className={validationErrors.cardCvv ? "error" : ""}
                        placeholder="***"
                        value={cardCvv}
                        onChange={(e) => {
                          setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 3));
                          if (validationErrors.cardCvv) setValidationErrors(prev => ({ ...prev, cardCvv: "" }));
                        }}
                        maxLength={3}
                      />
                      {validationErrors.cardCvv && <span className="field-error">{validationErrors.cardCvv}</span>}
                    </label>
                  </div>
                  
                  <label className="form-input-label">
                    <span>Власник картки</span>
                    <input
                      type="text"
                      className={validationErrors.cardholderName ? "error" : ""}
                      placeholder="IVAN IVANOV"
                      value={cardholderName}
                      onChange={(e) => {
                        setCardholderName(e.target.value.toUpperCase().replace(/[^A-Z\s]/g, ""));
                        if (validationErrors.cardholderName) setValidationErrors(prev => ({ ...prev, cardholderName: "" }));
                      }}
                    />
                    {validationErrors.cardholderName && <span className="field-error">{validationErrors.cardholderName}</span>}
                  </label>
                </div>
              )}

              {(method === "mono" || method === "privat24") && (
                <div className="payment-inputs-grid">
                  <label className="form-input-label">
                    <span>Номер телефону (Mono/Privat24 аккаунт)</span>
                    <input
                      type="text"
                      className={validationErrors.phoneNumber ? "error" : ""}
                      placeholder="+380 (99) 123-45-67"
                      value={phoneNumber}
                      onChange={handlePhoneChange}
                      maxLength={19}
                    />
                    {validationErrors.phoneNumber && <span className="field-error">{validationErrors.phoneNumber}</span>}
                  </label>
                </div>
              )}

              {method === "iban" && (
                <div className="payment-inputs-grid">
                  <label className="form-input-label">
                    <span>ПІБ Платника</span>
                    <input
                      type="text"
                      className={validationErrors.payerName ? "error" : ""}
                      placeholder="Іванов Іван Іванович"
                      value={payerName}
                      onChange={(e) => {
                        setPayerName(e.target.value);
                        if (validationErrors.payerName) setValidationErrors(prev => ({ ...prev, payerName: "" }));
                      }}
                    />
                    {validationErrors.payerName && <span className="field-error">{validationErrors.payerName}</span>}
                  </label>
                  <label className="form-input-label">
                    <span>ІПН / ЄДРПОУ</span>
                    <input
                      type="text"
                      className={validationErrors.payerTin ? "error" : ""}
                      placeholder="1234567890"
                      value={payerTin}
                      onChange={(e) => {
                        setPayerTin(e.target.value.replace(/\D/g, "").slice(0, 10));
                        if (validationErrors.payerTin) setValidationErrors(prev => ({ ...prev, payerTin: "" }));
                      }}
                      maxLength={10}
                    />
                    {validationErrors.payerTin && <span className="field-error">{validationErrors.payerTin}</span>}
                  </label>
                </div>
              )}
            </div>

            <div className="payment-amount-box">
              <span>Сума до сплати</span>
              <strong>{formatUAH(totalToPay)}</strong>
            </div>

            <div className="payment-lines">
              <div>
                <span>Послуги</span>
                <strong>{formatUAH(amount)}</strong>
              </div>
              <div>
                <span>Сервісний збір</span>
                <strong>{formatUAH(serviceFee)}</strong>
              </div>
            </div>

            {error && <p className="form-error">{error}</p>}
            
            <button
              className="pay-button"
              type="button"
              onClick={processPayment}
              disabled={isLoading || disabled || amount === 0}
            >
              Оплатити
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
