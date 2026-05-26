import Link from "next/link";
import { Box3D } from "@/shared/components/Box3D";
import { Tilt3D } from "@/shared/components/Tilt3D";

const advantages = [
  ["Швидка експрес-доставка", "Доставляємо документи та посилки по місту від 30 хвилин, а вантажі між містами — впродовж доби."],
  ["Надійне страхування", "Кожне відправлення застраховане, а наші стандарти пакування гарантують цілісність ваших речей."],
  ["Цілодобовий трекінг", "Стежте за переміщенням вантажу в реальному часі на інтерактивній карті у вашому кабінеті."],
  ["Гнучкі тарифи B2C & B2B", "Оптимальні ціни для приватних відправлень та спеціальні пакетні SLA-пропозиції для бізнесу."],
];

export default function Home() {
  return (
    <main>
      <section className="hero premium-hero">
        <div className="hero-copy">
          <div className="section-kicker">NexRoute logistics</div>
          <h1>Доставка нового рівня для клієнтів і бізнесу</h1>
          <p>Повноцінна багатосторінкова система для вибору логістичних послуг, створення заявки, оплати інвойсу, роботи з профілем і відстеження відправлень.</p>
          <div className="hero-actions">
            <Link className="primary" href="/catalog">Обрати послугу</Link>
            <Link className="secondary" href="/tracking">Відстежити відправлення</Link>
          </div>
          <div className="hero-trust-row">
            <span>Експрес</span>
            <span>Страхування</span>
            <span>Курʼєр</span>
            <span>B2B послуги</span>
          </div>
        </div>
        <div className="hero-visual-card">
          <Box3D />
        </div>
      </section>

      <section className="metrics" aria-label="Ключові можливості">
        <Tilt3D>
          <article style={{ height: "100%", margin: 0 }}>
            <strong>18</strong>
            <span>логістичних послуг</span>
          </article>
        </Tilt3D>
        <Tilt3D>
          <article style={{ height: "100%", margin: 0 }}>
            <strong>99.4%</strong>
            <span>доставки вчасно</span>
          </article>
        </Tilt3D>
        <Tilt3D>
          <article style={{ height: "100%", margin: 0 }}>
            <strong>UAH</strong>
            <span>ціни та інвойси</span>
          </article>
        </Tilt3D>
        <Tilt3D>
          <article style={{ height: "100%", margin: 0 }}>
            <strong>24/7</strong>
            <span>трекінг статусів</span>
          </article>
        </Tilt3D>
      </section>

      <section className="section process-section">
        <div className="section-heading compact-heading">
          <div>
            <div className="section-kicker">Сценарій роботи</div>
            <h2>Оформлення замовлення без зайвих кроків</h2>
          </div>
          <Link className="secondary small" href="/catalog">Перейти до каталогу</Link>
        </div>
        <div className="process-grid">
          <article>
            <span>01</span>
            <h3>Вхід або реєстрація</h3>
            <p>Сесія користувача створюється після перевірки пароля та використовується для захисту кабінету.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Вибір послуги</h3>
            <p>Категорії, пошук, фільтри за вагою, ціном, терміном і додатковими опціями.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Заявка і оплата</h3>
            <p>Замовлення створюється в БД, після чого інвойс підтверджується через WitePay.</p>
          </article>
          <article>
            <span>04</span>
            <h3>Кабінет і трекінг</h3>
            <p>Клієнт бачить статуси, трек-номери, історію відправлень і збережені адреси.</p>
          </article>
        </div>
      </section>

      <section className="section feature-showcase">
        <div>
          <div className="section-kicker">Переваги сервісу</div>
          <h2>Чому клієнти обирають NexRoute</h2>
          <p>Ми забезпечуємо повний спектр логістичних послуг: від швидкого оформлення замовлення до безпечної доставки до дверей.</p>
        </div>
        <div className="advantages-grid">
          {advantages.map(([title, text]) => (
            <Tilt3D key={title}>
              <article style={{ height: "100%", margin: 0 }}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            </Tilt3D>
          ))}
        </div>
      </section>
    </main>
  );
}
