import { CartSummary } from "@/shared/components/CartSummary";
import { CheckoutForm } from "@/shared/components/CheckoutForm";

export default function CheckoutPage() {
  return (
    <main>
      <section className="checkout-grid section">
        <CheckoutForm />
        <CartSummary />
      </section>
    </main>
  );
}
