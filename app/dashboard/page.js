import Link from "next/link";
import { PageFrame, PageTitle } from "../components";
import { CountUp } from "../ui-enhancements";
import { requireRole } from "../../lib/auth";
import { getPool } from "../../lib/db";

export default async function DashboardPage() {
  const user = await requireRole(["admin", "manager", "resepsionis"]);
  const [rows] = await getPool().execute(
    "SELECT COUNT(*) AS total_kamar, COALESCE(SUM(status = 'tersedia'), 0) AS kamar_tersedia, COALESCE(SUM(status = 'terisi'), 0) AS kamar_terisi FROM kamar",
  );
  const [bookingRows] = await getPool().execute(
    "SELECT COUNT(*) AS booking_aktif FROM booking WHERE status = ?",
    ["aktif"],
  );
  const stats = rows[0];
  const links = [
    { href: "/kamar", title: "Manajemen Kamar", text: "Lihat status dan detail kamar.", roles: ["admin", "manager", "resepsionis"] },
    { href: "/booking", title: "Booking", text: "Buat reservasi dan proses check-out.", roles: ["admin", "resepsionis"] },
    { href: "/laporan", title: "Laporan", text: "Pantau booking dan pendapatan.", roles: ["admin", "manager"] },
    { href: "/users", title: "Kelola User", text: "Atur akun dan hak akses sistem.", roles: ["admin"] },
  ];

  return (
    <PageFrame user={user}>
      <PageTitle eyebrow="Ringkasan hari ini" title={`Selamat datang, ${user.nama}`} description="Pantau kondisi hotel dan akses fitur sesuai peran Anda." />
      <section className="stats-grid" aria-label="Ringkasan hotel">
        {[
          { label: "Jumlah kamar", value: stats.total_kamar, note: "Total kamar terdaftar" },
          { label: "Kamar tersedia", value: stats.kamar_tersedia, note: "Siap menerima tamu" },
          { label: "Kamar terisi", value: stats.kamar_terisi, note: "Sedang digunakan" },
          { label: "Booking aktif", value: bookingRows[0].booking_aktif, note: "Reservasi berjalan" },
        ].map((stat, index) => (
          <article className="stat-card" key={stat.label} style={{ animationDelay: `${index * 0.08}s` }}>
            <span className="stat-label">{stat.label}</span>
            <CountUp value={Number(stat.value)} />
            <p className="stat-note">{stat.note}</p>
          </article>
        ))}
      </section>
      <section className="panel">
        <div className="panel-header"><div><h2>Akses cepat</h2><p className="muted">Pilih menu untuk mulai bekerja.</p></div></div>
        <div className="panel-body quick-links">
          {links.filter((item) => item.roles.includes(user.role)).map((item) => (
            <Link href={item.href} key={item.href} className="quick-link">
              <span className="eyebrow">Hotel Kita</span><strong>{item.title}</strong><span>{item.text}</span>
            </Link>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}
