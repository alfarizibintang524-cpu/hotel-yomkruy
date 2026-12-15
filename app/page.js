import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "./components";
import { getCurrentUser } from "../lib/auth";
import { getPool } from "../lib/db";

const ROOM_TYPES = [
  { key: "standard", name: "Standard", photo: "/kamar/standard.jpg", description: "Pilihan praktis untuk beristirahat dengan nyaman." },
  { key: "deluxe", name: "Deluxe", photo: "/kamar/deluxe.jpg", description: "Ruang lebih lapang untuk pengalaman menginap yang istimewa." },
  { key: "suite", name: "Suite", photo: "/kamar/suite.jpg", description: "Pilihan kamar premium untuk kenyamanan lebih." },
];

const FACILITIES = [
  { number: "01", title: "Pilihan kamar", description: "Temukan tipe Standard, Deluxe, atau Suite sesuai kebutuhan perjalanan." },
  { number: "02", title: "Informasi harga", description: "Harga mulai per malam ditampilkan berdasarkan data kamar hotel." },
  { number: "03", title: "Bantuan reservasi", description: "Tim resepsionis siap membantu informasi dan proses reservasi Anda." },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const [priceRows] = await getPool().execute(
    "SELECT LOWER(TRIM(tipe)) AS tipe_key, MIN(harga) AS harga_mulai FROM kamar WHERE LOWER(TRIM(tipe)) IN (?, ?, ?) GROUP BY LOWER(TRIM(tipe))",
    ["standard", "deluxe", "suite"],
  );
  const prices = new Map(priceRows.map((row) => [row.tipe_key, Number(row.harga_mulai)]));
  const rooms = ROOM_TYPES.filter((room) => prices.has(room.key)).map((room) => ({
    ...room,
    price: prices.get(room.key),
  }));
  const dashboardHref = user ? "/dashboard" : "/login";

  return (
    <main className="landing-page">
      <section className="landing-hero">
        <header className="landing-nav">
          <Link className="landing-brand" href="/" aria-label="Hotel Kita, beranda">
            <span className="brand-mark">H</span>
            <span>Hotel Kita<small>Tempat nyaman untuk singgah</small></span>
          </Link>
          <nav className="landing-nav-links" aria-label="Navigasi halaman">
            <Link href="#tentang">Tentang</Link>
            <Link href="#kamar">Kamar</Link>
            <Link href="#fasilitas">Fasilitas</Link>
            <Link href="#kontak">Kontak</Link>
          </nav>
          <Link className="button landing-nav-action" href={dashboardHref}>
            {user ? "Ke Dashboard" : "Masuk"}
          </Link>
        </header>

        <div className="landing-hero-content">
          <p className="landing-eyebrow">Selamat datang di Hotel Kita</p>
          <h1>Ruang nyaman untuk setiap perjalanan.</h1>
          <p>Nikmati suasana tenang, pilihan kamar yang sesuai, dan layanan yang membantu Anda merasa betah.</p>
          <Link className="button landing-hero-button" href="/login">Masuk</Link>
        </div>
        <a className="landing-scroll-cue" href="#tentang" aria-label="Lihat informasi tentang Hotel Kita">
          <span aria-hidden="true">↓</span>
        </a>
      </section>

      <div className="landing-content">
        <section className="landing-section landing-about" id="tentang">
          <div className="landing-section-heading">
            <p className="eyebrow">Tentang kami</p>
            <h2>Menginap lebih tenang, dari awal hingga pulang.</h2>
          </div>
          <div className="landing-about-copy">
            <p>Hotel Kita menghadirkan pilihan kamar yang nyaman untuk perjalanan bisnis maupun liburan. Pilih tipe kamar yang sesuai, lalu hubungi tim kami untuk bantuan reservasi. Informasi harga kamar tersedia langsung di halaman ini.</p>
          </div>
        </section>

        <section className="landing-section" id="kamar">
          <div className="landing-section-title">
            <div>
              <p className="eyebrow">Pilihan menginap</p>
              <h2>Kamar untuk kebutuhan Anda</h2>
            </div>
            <p>Harga mulai per malam</p>
          </div>
          {rooms.length ? (
            <div className="landing-room-grid">
              {rooms.map((room) => (
                <article className="landing-room-card" key={room.key}>
                  <div className="landing-room-image">
                    <Image
                      src={room.photo}
                      alt={`Kamar ${room.name} di Hotel Kita`}
                      fill
                      sizes="(max-width: 650px) 100vw, (max-width: 980px) 50vw, 33vw"
                    />
                  </div>
                  <div className="landing-room-copy">
                    <p className="landing-room-label">Hotel Kita · {room.name}</p>
                    <h3>{room.name}</h3>
                    <p className="landing-room-description">{room.description}</p>
                    <p className="landing-room-price">
                      <span>Mulai dari</span>
                      <strong>{formatRupiah(room.price)}</strong>
                      <span>/ malam</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="landing-empty">Informasi kamar belum tersedia.</p>
          )}
        </section>

        <section className="landing-section landing-facilities" id="fasilitas">
          <div className="landing-section-heading">
            <p className="eyebrow">Yang kami tawarkan</p>
            <h2>Hal-hal penting, dibuat mudah.</h2>
          </div>
          <div className="landing-facility-grid">
            {FACILITIES.map((facility) => (
              <article className="landing-facility-card" key={facility.number}>
                <span>{facility.number}</span>
                <h3>{facility.title}</h3>
                <p>{facility.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-contact" id="kontak">
          <div>
            <p className="landing-eyebrow">Kami siap membantu</p>
            <h2>Rencanakan kunjungan Anda.</h2>
            <p>Untuk informasi kamar dan reservasi, silakan hubungi resepsionis Hotel Kita secara langsung.</p>
          </div>
          <Link className="button landing-contact-button" href={dashboardHref}>
            {user ? "Ke Dashboard" : "Masuk"}
          </Link>
        </section>
      </div>

      <footer className="landing-footer">
        <Link className="landing-footer-brand" href="/">Hotel Kita</Link>
        <span>Hotel Kita · Pengalaman menginap yang nyaman</span>
      </footer>
    </main>
  );
}
