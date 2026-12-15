import Link from "next/link";
import { deleteRoomAction } from "../actions";
import ConfirmButton from "../confirm-button";
import { Notice, PageFrame, PageTitle, StatusBadge, formatRupiah } from "../components";
import Image from "next/image";
import { ScrollReveal } from "../ui-enhancements";
import { requireRole } from "../../lib/auth";
import { getPool } from "../../lib/db";
import { getRoomPhoto } from "../../lib/room-photo";

export default async function RoomsPage({ searchParams }) {
  const user = await requireRole(["admin", "manager", "resepsionis"]);
  const params = await searchParams;
  const [rooms] = await getPool().execute(
    "SELECT id, nomor_kamar, tipe, harga, status, foto FROM kamar ORDER BY nomor_kamar",
  );

  return (
    <PageFrame user={user}>
      <PageTitle
        eyebrow="Inventaris"
        title="Manajemen Kamar"
        description="Daftar kamar dan status ketersediaan hotel."
        action={user.role === "admin" && <Link className="button" href="/kamar/tambah">+ Tambah Kamar</Link>}
      />
      <Notice error={params?.error} success={params?.success} />
      {rooms.length ? (
        <ScrollReveal className="room-grid">
          {rooms.map((room) => (
            <article className="room-card" data-reveal key={room.id}>
              <div className="room-image">
                <Image
                  src={getRoomPhoto(room.tipe, room.foto)}
                  alt={`Foto kamar ${room.tipe}`}
                  fill
                  sizes="(max-width: 650px) 100vw, (max-width: 980px) 50vw, 33vw"
                  className="room-image-photo"
                />
              </div>
              <div className="room-card-content">
                <div className="room-card-heading">
                  <span className="room-number">Kamar {room.nomor_kamar}</span>
                  <StatusBadge status={room.status} />
                </div>
                <h2>{room.tipe}</h2>
                <p className="room-price">{formatRupiah(room.harga)}<span> / malam</span></p>
                {user.role === "admin" && (
                  <div className="room-card-actions">
                    <Link className="button button-outline button-small" href={`/kamar/${room.id}/edit`}>Edit</Link>
                    <form action={deleteRoomAction}>
                      <input type="hidden" name="id" value={room.id} />
                      <ConfirmButton message={`Hapus kamar ${room.nomor_kamar}?`} />
                    </form>
                  </div>
                )}
              </div>
            </article>
          ))}
        </ScrollReveal>
      ) : <section className="panel empty-state">Belum ada data kamar.</section>}
    </PageFrame>
  );
}
