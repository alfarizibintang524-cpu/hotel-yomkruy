import Link from "next/link";
import { logoutAction } from "./actions";

const roleNames = {
  admin: "Admin",
  manager: "Manager",
  resepsionis: "Resepsionis",
};

export function PageFrame({ user, children }) {
  const menu = [
    { href: "/dashboard", label: "Dashboard", roles: ["admin", "manager", "resepsionis"] },
    { href: "/kamar", label: "Kamar", roles: ["admin", "manager", "resepsionis"] },
    { href: "/booking", label: "Booking", roles: ["admin", "resepsionis"] },
    { href: "/laporan", label: "Laporan", roles: ["admin", "manager"] },
    { href: "/users", label: "Kelola User", roles: ["admin"] },
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark">H</span>
          <span>Hotel Kita<small>Sistem Manajemen Hotel</small></span>
        </Link>
        <nav className="main-nav" aria-label="Menu utama">
          {menu.filter((item) => item.roles.includes(user.role)).map((item) => (
            <Link href={item.href} key={item.href}>{item.label}</Link>
          ))}
        </nav>
        <div className="account">
          <span>{user.nama}<small>{roleNames[user.role]}</small></span>
          <form action={logoutAction}><button className="button button-outline button-small">Keluar</button></form>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="footer">Hotel Kita · Sistem Booking Hotel</footer>
    </div>
  );
}

export function PageTitle({ eyebrow, title, description, action }) {
  return (
    <div className="page-title">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

const messages = {
  invalid: "Data tidak valid. Periksa kembali isian Anda.",
  file_invalid: "Foto harus berupa berkas JPG, PNG, atau WebP yang valid.",
  file_too_large: "Ukuran foto maksimal 2 MB.",
  duplicate: "Nomor kamar tersebut sudah digunakan.",
  not_found: "Data tidak ditemukan.",
  room_linked: "Kamar tidak dapat dihapus karena memiliki riwayat booking.",
  room_unavailable: "Kamar sudah tidak tersedia. Muat ulang halaman dan pilih kamar lain.",
  booking_inactive: "Booking ini sudah tidak aktif.",
  username: "Username sudah digunakan.",
  self_delete: "Akun yang sedang digunakan tidak dapat dihapus.",
  user_linked: "User tidak dapat dihapus karena memiliki riwayat booking.",
  booking_created: "Booking berhasil dibuat.",
  checked_out: "Check-out berhasil. Kamar sekarang tersedia.",
  booking_cancelled: "Booking berhasil dibatalkan. Kamar sekarang tersedia.",
  room_created: "Kamar berhasil ditambahkan.",
  room_updated: "Perubahan kamar berhasil disimpan.",
  room_deleted: "Kamar berhasil dihapus.",
  user_created: "User berhasil ditambahkan.",
  user_deleted: "User berhasil dihapus.",
};

export function Notice({ error, success }) {
  const message = error ? messages[error] || "Terjadi kesalahan." : messages[success];
  if (!message) return null;
  return <p className={`notice ${error ? "notice-error" : "notice-success"}`} role="status">{message}</p>;
}

export function StatusBadge({ status }) {
  const labels = {
    tersedia: "Tersedia",
    terisi: "Terisi",
    maintenance: "Maintenance",
    aktif: "Aktif",
    selesai: "Selesai",
    batal: "Batal",
  };
  return <span className={`badge badge-${status}`}>{labels[status] || status}</span>;
}

export function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatTanggal(value) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" })
    .format(new Date(`${String(value).slice(0, 10)}T00:00:00Z`));
}
