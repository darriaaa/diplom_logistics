import Link from "next/link";
import { TrackingLookup } from "@/shared/components/TrackingLookup";

export default function TrackingPage() {
  return (
    <main>
      <section className="section tracking-card panel">
        <div className="section-kicker">Відстеження (Tracking)</div>
        <h1 className="page-title">Перевірка статусу відправлення</h1>
        <p className="page-lead">Введіть трек-номер, щоб отримати маршрут, поточний статус і склад послуг із бази даних.</p>
        <TrackingLookup />
        <Link className="secondary" href="/account">Повернутися до кабінету</Link>
      </section>
    </main>
  );
}
