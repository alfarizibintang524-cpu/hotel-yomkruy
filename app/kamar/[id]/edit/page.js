import Link from "next/link";
import { notFound } from "next/navigation";
import { updateRoomAction } from "../../../actions";
import { Notice, PageFrame, PageTitle } from "../../../components";
import { requireRole } from "../../../../lib/auth";
import { getPool } from "../../../../lib/db";
import Image from "next/image";
import { getRoomPhoto } from "../../../../lib/room-photo";

export default async function EditRoomPage({ params: routeParams, searchParams }) {
  const user = await requireRole(["admin"]);
  const { id } = await routeParams;
  const roomId = Number(id);
  if (!Number.isSafeInteger(roomId) || roomId < 1) notFound();
  const [rooms] = await getPool().execute(
    "SELECT id, nomor_kamar, tipe, harga, status, foto FROM kamar WHERE id = ? LIMIT 1",
    [roomId],
  );
  if (!rooms[0]) notFound();
  const params = await searchParams;
  const room = rooms[0];

  return (
    <PageFrame user={user}>
      <Link className="back-link" href="/kamar">← Kembali ke daftar kamar</Link>
      <PageTitle eyebrow="Inventaris" title={`Edit Kamar ${room.nomor_kamar}`} description="Perbarui informasi kamar." />
      <Notice error={params?.error} />
      <section className="panel form-card"><div className="panel-body">
        <form action={updateRoomAction} encType="multipart/form-data">
          <input type="hidden" name="id" value={room.id} />
          <div className="form-grid">
            <div className="field"><label htmlFor="nomor_kamar">Nomor kamar</label><input id="nomor_kamar" name="nomor_kamar" defaultValue={room.nomor_kamar} required maxLength={10} /></div>
            <div className="field"><label htmlFor="tipe">Tipe kamar</label><input id="tipe" name="tipe" defaultValue={room.tipe} required maxLength={50} /></div>
            <div className="field"><label htmlFor="harga">Harga per malam (Rp)</label><input id="harga" name="harga" type="number" min="1" step="1" defaultValue={room.harga} required /></div>
            <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={room.status}><option value="tersedia">Tersedia</option><option value="terisi">Terisi</option><option value="maintenance">Maintenance</option></select></div>
            <div className="field field-full">
              <label htmlFor="foto">Ganti foto kamar (opsional)</label>
              <div className="room-edit-preview"><Image src={getRoomPhoto(room.tipe, room.foto)} alt={`Foto kamar ${room.tipe}`} width={240} height={150} /></div>
              <input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" />
              <small className="muted">JPG, PNG, atau WebP · maksimal 2 MB. Kosongkan jika foto tidak diganti.</small>
            </div>
          </div>
          <div className="form-actions"><button className="button" type="submit">Simpan Perubahan</button><Link className="button button-outline" href="/kamar">Batal</Link></div>
        </form>
      </div></section>
    </PageFrame>
  );
}
