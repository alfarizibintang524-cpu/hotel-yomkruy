import { redirect } from "next/navigation";
import { loginAction } from "../actions";
import { getCurrentUser } from "../../lib/auth";

export default async function LoginPage({ searchParams }) {
  if (await getCurrentUser()) redirect("/dashboard");
  const params = await searchParams;
  const hasError = params?.error === "invalid";

  return (
    <main className="login-screen">
      <section className="login-visual">
        <div className="login-logo"><span className="brand-mark">H</span> Hotel Kita</div>
        <div className="login-copy">
          <p className="eyebrow">Selamat datang</p>
          <h1>Pengalaman menginap yang nyaman.</h1>
          <p>Kelola kamar, reservasi, dan layanan hotel Anda melalui satu sistem yang mudah digunakan.</p>
        </div>
        <p className="login-decoration">Hotel Kita · Sistem Manajemen Hotel</p>
      </section>
      <section className="login-side">
        <form className="login-form login-card" action={loginAction}>
          <h2>Masuk ke akun</h2>
          <p>Silakan masukkan username dan password Anda.</p>
          {hasError && <p className="notice notice-error" role="alert">Username atau password salah.</p>}
          <div className="login-fields">
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" name="username" autoComplete="username" required maxLength={100} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={255} />
            </div>
            <button className="button" type="submit">Masuk</button>
          </div>
        </form>
      </section>
    </main>
  );
}
