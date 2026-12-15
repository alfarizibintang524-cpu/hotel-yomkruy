import { Notice, PageFrame, PageTitle, StatusBadge, formatRupiah, formatTanggal } from "../components";
import { requireRole } from "../../lib/auth";
import { getPool } from "../../lib/db";

export default async function ReportsPage({ searchParams }) {
  const user = await requireRole(["admin", "manager"]);
  const params = await searchParams;
  const [summary] = await getPool().execute(
    "SELECT status, COUNT(*) AS jumlah FROM booking GROUP BY status",
  );
  const [revenueRows] = await getPool().execute(
    "SELECT COALESCE(SUM(total_harga), 0) AS pendapatan FROM booking WHERE status IN (?, ?)",
    ["aktif", "selesai"],
  );
  const [bookings] = await getPool().execute(
    "SELECT b.id, b.nama_tamu, b.no_hp, b.tgl_checkin, b.tgl_checkout, b.total_harga, b.status, b.created_at, k.nomor_kamar, u.nama AS nama_petugas FROM booking b JOIN kamar k ON k.id = b.kamar_id JOIN users u ON u.id = b.dibuat_oleh ORDER BY b.created_at DESC",
  );
  const countFor = (status) => summary.find((item) => item.status === status)?.jumlah || 0;

  return (
    <PageFrame user={user}>
      <PageTitle eyebrow="Analitik" title="Laporan Booking" description="Ringkasan status reservasi dan pendapatan hotel." />
      <Notice error={params?.error} success={params?.success} />
      <div className="summary-row">
        <div className="summary-chip">Booking aktif <strong>{countFor("aktif")}</strong></div>
        <div className="summary-chip">Booking selesai <strong>{countFor("selesai")}</strong></div>
        <div className="summary-chip">Booking batal <strong>{countFor("batal")}</strong></div>
        <div className="summary-chip">Total pendapatan <strong>{formatRupiah(revenueRows[0].pendapatan)}</strong></div>
      </div>
      <section className="panel">
        <div className="panel-header"><div><h2>Semua booking</h2><p className="muted">{bookings.length} data, termasuk yang batal</p></div></div>
        <div className="table-wrap">{bookings.length ? <table>
          <thead><tr><th>Tamu</th><th>Kamar</th><th>Periode</th><th>Total</th><th>Status</th><th>Dibuat oleh</th></tr></thead>
          <tbody>{bookings.map((booking) => <tr key={booking.id}>
            <td><strong>{booking.nama_tamu}</strong><br /><span className="muted">{booking.no_hp}</span></td>
            <td>{booking.nomor_kamar}</td>
            <td>{formatTanggal(booking.tgl_checkin)} – {formatTanggal(booking.tgl_checkout)}</td>
            <td>{formatRupiah(booking.total_harga)}</td>
            <td><StatusBadge status={booking.status} /></td>
            <td>{booking.nama_petugas}</td>
          </tr>)}</tbody>
        </table> : <p className="empty-state">Belum ada data booking.</p>}</div>
      </section>
    </PageFrame>
  );
}
