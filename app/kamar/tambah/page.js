import Link from "next/link";
import { createRoomAction } from "../../actions";
import { Notice, PageFrame, PageTitle } from "../../components";
import { requireRole } from "../../../lib/auth";

export default async function AddRoomPage({ searchParams }) {
  const user = await requireRole(["admin"]);
  const params = await searchParams;
  return (
    <PageFrame user={user}>
      <Link className="back-link" href="/kamar">← Kembali ke daftar kamar</Link>
      <PageTitle eyebrow="Inventaris" title="Tambah Kamar" description="Lengkapi informasi kamar baru." />
      <Notice error={params?.error} />
      <section className="panel form-card"><div className="panel-body">
        <form action={createRoomAction} encType="multipart/form-data">
          <div className="form-grid">
            <div className="field"><label htmlFor="nomor_kamar">Nomor kamar</label><input id="nomor_kamar" name="nomor_kamar" required maxLength={10} /></div>
            <div className="field"><label htmlFor="tipe">Tipe kamar</label><input id="tipe" name="tipe" required maxLength={50} placeholder="Standard, Deluxe, Suite" /></div>
            <div className="field"><label htmlFor="harga">Harga per malam (Rp)</label><input id="harga" name="harga" type="number" min="1" step="1" required /></div>
            <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue="tersedia"><option value="tersedia">Tersedia</option><option value="terisi">Terisi</option><option value="maintenance">Maintenance</option></select></div>
            <div className="field field-full"><label htmlFor="foto">Foto kamar (opsional)</label><input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" /><small className="muted">JPG, PNG, atau WebP · maksimal 2 MB</small></div>
          </div>
          <div className="form-actions"><button className="button" type="submit">Simpan Kamar</button><Link className="button button-outline" href="/kamar">Batal</Link></div>
        </form>
      </div></section>
    </PageFrame>
  );
}
