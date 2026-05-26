import { AuthForm } from "@/shared/components/AuthForm";

export default function LoginPage() {
  return (
    <main>
      <section className="section login-layout">
        <div>
          <div className="section-kicker">Авторизація</div>
          <h1 className="page-title">Вхід до системи NexRoute</h1>
          <p className="page-lead">Після входу користувач отримує доступ до кабінету, історії замовлень, профілю, створення заявок і сплати інвойсів.</p>
          <div className="login-benefits">
            <span>Збереження замовлень у PostgreSQL</span>
            <span>Персональний кабінет клієнта</span>
            <span>Безпечна сесія через HTTP-only cookie</span>
          </div>
        </div>
        <AuthForm />
      </section>
    </main>
  );
}
