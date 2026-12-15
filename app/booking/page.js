import { cancelBookingAction, checkoutBookingAction, createBookingAction } from "../actions";
import ConfirmButton from "../confirm-button";
import { Notice, PageFrame, PageTitle, StatusBadge, formatRupiah, formatTanggal } from "../components";
import { requireRole } from "../../lib/auth";
import { getPool } from "../../lib/db";
import { BookingRoomPicker } from "../ui-enhancements";
import { getRoomPhoto } from "../../lib/room-photo";

export default async function BookingPage({ searchParams }) {
  const user = await requireRole(["admin", "resepsionis"]);
  const params = await searchParams;
  const [rooms] = await getPool().execute(
    "SELECT id, nomor_kamar, tipe, harga, foto FROM kamar WHERE status = ? ORDER BY nomor_kamar",
    ["tersedia"],
  );
  const [bookings] = await getPool().execute(
    "SELECT b.id, b.nama_tamu, b.no_hp, b.tgl_checkin, b.tgl_checkout, b.total_harga, b.status, b.created_at, k.nomor_kamar FROM booking b JOIN kamar k ON k.id = b.kamar_id ORDER BY b.created_at DESC",
  );

  return (
    <PageFrame user={user}>
      <PageTitle eyebrow="Reservasi" title="Booking" description="Buat reservasi dan kelola tamu yang sedang menginap." />
      <Notice error={params?.error} success={params?.success} />
      <section className="panel" style={{ marginBottom: 22 }}>
        <div className="panel-header"><div><h2>Buat booking</h2><p className="muted">Kamar akan ditandai terisi setelah booking tersimpan.</p></div></div>
        <div className="panel-body">
          {rooms.length ? <form action={createBookingAction}>
            <div className="form-grid">
              <BookingRoomPicker rooms={rooms.map((room) => ({
                id: room.id,
                nomor_kamar: room.nomor_kamar,
                tipe: room.tipe,
                harga: room.harga,
                foto: getRoomPhoto(room.tipe, room.foto),
              }))} />
              <div className="field"><label htmlFor="nama_tamu">Nama tamu</label><input id="nama_tamu" name="nama_tamu" required maxLength={150} /></div>
              <div className="field"><label htmlFor="no_hp">Nomor HP</label><input id="no_hp" name="no_hp" type="tel" required maxLength={20} placeholder="Contoh: 081234567890" /></div>
              <div className="field"><label htmlFor="tgl_checkin">Tanggal check-in</label><input id="tgl_checkin" name="tgl_checkin" type="date" min={new Date().toISOString().slice(0, 10)} required /></div>
              <div className="field"><label htmlFor="tgl_checkout">Tanggal check-out</label><input id="tgl_checkout" name="tgl_checkout" type="date" min={new Date().toISOString().slice(0, 10)} required /></div>
            </div>
            <div className="form-actions"><button className="button" type="submit">Simpan Booking</button></div>
          </form> : <p className="empty-state">Tidak ada kamar tersedia untuk dibooking.</p>}
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><div><h2>Riwayat booking</h2><p className="muted">{bookings.length} data booking</p></div></div>
        <div className="table-wrap">{bookings.length ? <table>
          <thead><tr><th>Tamu</th><th>Kamar</th><th>Periode</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>{bookings.map((booking) => <tr key={booking.id}>
            <td><strong>{booking.nama_tamu}</strong><br /><span className="muted">{booking.no_hp}</span></td>
            <td>{booking.nomor_kamar}</td>
            <td>{formatTanggal(booking.tgl_checkin)} – {formatTanggal(booking.tgl_checkout)}</td>
            <td>{formatRupiah(booking.total_harga)}</td>
            <td><StatusBadge status={booking.status} /></td>
            <td>{booking.status === "aktif" ? <div className="table-actions">
              <form action={checkoutBookingAction}><input type="hidden" name="id" value={booking.id} /><ConfirmButton className="button button-small" message={`Proses check-out untuk ${booking.nama_tamu}?`}>Check-out</ConfirmButton></form>
              <form action={cancelBookingAction}><input type="hidden" name="id" value={booking.id} /><ConfirmButton message={`Batalkan booking ${booking.nama_tamu}?`}>Batal</ConfirmButton></form>
            </div> : <span className="muted">—</span>}</td>
          </tr>)}</tbody>
        </table> : <p className="empty-state">Belum ada booking.</p>}</div>
      </section>
    </PageFrame>
  );
}
