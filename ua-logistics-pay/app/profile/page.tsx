import Link from "next/link";
import { getCurrentUser } from "@/shared/lib/auth";
import { ProfileForm } from "@/shared/components/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return <main><section className="section login-required"><div className="section-kicker">Профіль</div><h1 className="page-title">Увійдіть для перегляду профілю</h1><p className="page-lead">Профіль доступний після авторизації.</p><Link className="primary" href="/login">Увійти</Link></section></main>;
  const initials = user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <main><section className="section profile-layout"><aside className="profile-card panel"><div className="avatar large">{initials}</div><h1>{user.name}</h1><p>{user.company ?? "NexRoute Client"}</p><Link className="primary" href="/account">До кабінету</Link></aside><div className="checkout-card"><div className="section-kicker">Профіль (Profile)</div><h1 className="page-title">Контактні дані клієнта</h1><p className="page-lead">Дані профілю зберігаються в базі даних і використовуються під час оформлення заявок.</p><ProfileForm user={user} /></div></section></main>
  );
}
