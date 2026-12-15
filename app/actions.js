"use server";

import { createHash, randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, createSession, getCurrentUser, requireRole, verifyPasswordHash } from "../lib/auth";
import { getPool } from "../lib/db";

const STAFF_ROLES = ["admin", "resepsionis"];
const ALL_ROLES = ["admin", "manager", "resepsionis"];
const MAX_ROOM_PHOTO_SIZE = 2 * 1024 * 1024;

function textValue(formData, name) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function passwordValue(formData) {
  const value = formData.get("password");
  return typeof value === "string" ? value : "";
}

function positiveId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function nightsBetween(checkIn, checkOut) {
  return (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86400000;
}

async function storeRoomPhoto(formData) {
  const file = formData.get("foto");
  if (file === null) return { photo: null, error: null };
  if (typeof File === "undefined" || !(file instanceof File)) {
    return { photo: null, error: "file_invalid" };
  }
  if (!file.size) return { photo: null, error: null };
  if (file.size > MAX_ROOM_PHOTO_SIZE) return { photo: null, error: "file_too_large" };

  const contents = Buffer.from(await file.arrayBuffer());
  let extension;
  if (contents[0] === 0xff && contents[1] === 0xd8 && contents[2] === 0xff) {
    extension = "jpg";
  } else if (contents.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    extension = "png";
  } else if (
    contents.toString("ascii", 0, 4) === "RIFF" &&
    contents.toString("ascii", 8, 12) === "WEBP"
  ) {
    extension = "webp";
  } else {
    return { photo: null, error: "file_invalid" };
  }

  const filename = `${randomUUID()}.${extension}`;
  const directory = join(process.cwd(), "public", "kamar", "uploads");
  const diskPath = join(directory, filename);
  await mkdir(directory, { recursive: true });
  await writeFile(diskPath, contents, { flag: "wx" });
  return { photo: { url: `/media/kamar/${filename}`, diskPath }, error: null };
}

async function removeNewRoomPhoto(photo) {
  if (photo) await unlink(photo.diskPath);
}

function managedRoomPhotoPath(photoUrl) {
  const match = /^\/media\/kamar\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp))$/i.exec(photoUrl || "");
  return match ? join(process.cwd(), "public", "kamar", "uploads", match[1]) : null;
}

async function removeManagedRoomPhoto(photoUrl) {
  const diskPath = managedRoomPhotoPath(photoUrl);
  if (!diskPath) return;
  try {
    await unlink(diskPath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

export async function loginAction(formData) {
  const username = textValue(formData, "username");
  const password = passwordValue(formData);
  if (!username || !password || username.length > 100 || password.length > 255) {
    redirect("/login?error=invalid");
  }

  // MD5 dipakai sesuai ketentuan ujian; untuk sistem produksi, gunakan algoritma password modern.
  const passwordHash = createHash("md5").update(password, "utf8").digest("hex");
  const [rows] = await getPool().execute(
    "SELECT id, password FROM users WHERE username = ? LIMIT 1",
    [username],
  );
  const storedHash = rows[0]?.password || "00000000000000000000000000000000";
  if (!rows[0] || !verifyPasswordHash(passwordHash, storedHash)) {
    redirect("/login?error=invalid");
  }

  await createSession(rows[0].id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await getCurrentUser();
  await clearSession();
  redirect("/login");
}

export async function createRoomAction(formData) {
  await requireRole(["admin"]);
  const nomor = textValue(formData, "nomor_kamar");
  const tipe = textValue(formData, "tipe");
  const harga = Number(textValue(formData, "harga"));
  const status = textValue(formData, "status");

  if (!nomor || nomor.length > 10 || !tipe || tipe.length > 50 || !Number.isSafeInteger(harga) || harga < 1 ||
    !["tersedia", "terisi", "maintenance"].includes(status)) {
    redirect("/kamar/tambah?error=invalid");
  }

  const { photo, error: photoError } = await storeRoomPhoto(formData);
  if (photoError) redirect(`/kamar/tambah?error=${photoError}`);
  try {
    await getPool().execute(
      "INSERT INTO kamar (nomor_kamar, tipe, harga, status, foto) VALUES (?, ?, ?, ?, ?)",
      [nomor, tipe, harga, status, photo?.url || null],
    );
  } catch (error) {
    await removeNewRoomPhoto(photo);
    if (error.code === "ER_DUP_ENTRY") redirect("/kamar/tambah?error=duplicate");
    throw error;
  }
  revalidatePath("/kamar");
  revalidatePath("/booking");
  revalidatePath("/dashboard");
  redirect("/kamar?success=room_created");
}

export async function updateRoomAction(formData) {
  await requireRole(["admin"]);
  const id = positiveId(textValue(formData, "id"));
  const nomor = textValue(formData, "nomor_kamar");
  const tipe = textValue(formData, "tipe");
  const harga = Number(textValue(formData, "harga"));
  const status = textValue(formData, "status");
  if (!id || !nomor || nomor.length > 10 || !tipe || tipe.length > 50 ||
    !Number.isSafeInteger(harga) || harga < 1 ||
    !["tersedia", "terisi", "maintenance"].includes(status)) {
    redirect("/kamar?error=invalid");
  }

  const { photo, error: photoError } = await storeRoomPhoto(formData);
  if (photoError) redirect(`/kamar/${id}/edit?error=${photoError}`);
  const [existingRooms] = await getPool().execute(
    "SELECT foto FROM kamar WHERE id = ? LIMIT 1",
    [id],
  );
  if (!existingRooms[0]) {
    await removeNewRoomPhoto(photo);
    redirect("/kamar?error=not_found");
  }

  try {
    await getPool().execute(
      "UPDATE kamar SET nomor_kamar = ?, tipe = ?, harga = ?, status = ?, foto = COALESCE(?, foto) WHERE id = ?",
      [nomor, tipe, harga, status, photo?.url || null, id],
    );
  } catch (error) {
    await removeNewRoomPhoto(photo);
    if (error.code === "ER_DUP_ENTRY") redirect("/kamar?error=duplicate");
    throw error;
  }
  if (photo) await removeManagedRoomPhoto(existingRooms[0].foto);
  revalidatePath("/kamar");
  revalidatePath("/booking");
  revalidatePath("/dashboard");
  redirect("/kamar?success=room_updated");
}

export async function deleteRoomAction(formData) {
  await requireRole(["admin"]);
  const id = positiveId(textValue(formData, "id"));
  if (!id) redirect("/kamar?error=invalid");

  const [rooms] = await getPool().execute("SELECT foto FROM kamar WHERE id = ? LIMIT 1", [id]);
  if (!rooms[0]) redirect("/kamar?error=not_found");
  try {
    const [result] = await getPool().execute("DELETE FROM kamar WHERE id = ?", [id]);
    if (!result.affectedRows) redirect("/kamar?error=not_found");
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") redirect("/kamar?error=room_linked");
    throw error;
  }
  await removeManagedRoomPhoto(rooms[0].foto);
  revalidatePath("/kamar");
  revalidatePath("/booking");
  revalidatePath("/dashboard");
  redirect("/kamar?success=room_deleted");
}

export async function createBookingAction(formData) {
  const user = await requireRole(STAFF_ROLES);
  const roomId = positiveId(textValue(formData, "kamar_id"));
  const guestName = textValue(formData, "nama_tamu");
  const phone = textValue(formData, "no_hp");
  const checkIn = textValue(formData, "tgl_checkin");
  const checkOut = textValue(formData, "tgl_checkout");
  const nights = isValidDate(checkIn) && isValidDate(checkOut) ? nightsBetween(checkIn, checkOut) : 0;
  const today = new Date().toISOString().slice(0, 10);

  if (!roomId || !guestName || guestName.length > 150 || !/^[0-9+()\-\s]{6,20}$/.test(phone) ||
    !isValidDate(checkIn) || !isValidDate(checkOut) || checkIn < today || nights < 1) {
    redirect("/booking?error=invalid");
  }

  const connection = await getPool().getConnection();
  let issue = null;
  try {
    await connection.beginTransaction();
    const [rooms] = await connection.execute(
      "SELECT id, harga, status FROM kamar WHERE id = ? FOR UPDATE",
      [roomId],
    );
    if (!rooms[0] || rooms[0].status !== "tersedia") {
      issue = "room_unavailable";
      await connection.rollback();
    } else {
      const total = rooms[0].harga * nights;
      if (!Number.isSafeInteger(total)) {
        issue = "invalid";
        await connection.rollback();
      } else {
        await connection.execute(
          "INSERT INTO booking (kamar_id, nama_tamu, no_hp, tgl_checkin, tgl_checkout, total_harga, dibuat_oleh) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [roomId, guestName, phone, checkIn, checkOut, total, user.id],
        );
        await connection.execute("UPDATE kamar SET status = 'terisi' WHERE id = ?", [roomId]);
        await connection.commit();
      }
    }
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  if (issue) redirect(`/booking?error=${issue}`);
  revalidatePath("/booking");
  revalidatePath("/dashboard");
  revalidatePath("/laporan");
  redirect("/booking?success=booking_created");
}

async function finishBooking(formData, nextStatus) {
  await requireRole(STAFF_ROLES);
  const bookingId = positiveId(textValue(formData, "id"));
  if (!bookingId) redirect("/booking?error=invalid");

  const connection = await getPool().getConnection();
  let issue = null;
  try {
    await connection.beginTransaction();
    const [bookings] = await connection.execute(
      "SELECT id, kamar_id, status FROM booking WHERE id = ? FOR UPDATE",
      [bookingId],
    );
    if (!bookings[0] || bookings[0].status !== "aktif") {
      issue = "booking_inactive";
      await connection.rollback();
    } else {
      await connection.execute(
        "UPDATE booking SET status = ? WHERE id = ?",
        [nextStatus, bookingId],
      );
      await connection.execute(
        "UPDATE kamar SET status = 'tersedia' WHERE id = ?",
        [bookings[0].kamar_id],
      );
      await connection.commit();
    }
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  if (issue) redirect(`/booking?error=${issue}`);
  revalidatePath("/booking");
  revalidatePath("/dashboard");
  revalidatePath("/laporan");
  redirect(`/booking?success=${nextStatus === "selesai" ? "checked_out" : "booking_cancelled"}`);
}

export async function checkoutBookingAction(formData) {
  await finishBooking(formData, "selesai");
}

export async function cancelBookingAction(formData) {
  await finishBooking(formData, "batal");
}

export async function createUserAction(formData) {
  await requireRole(["admin"]);
  const nama = textValue(formData, "nama");
  const username = textValue(formData, "username");
  const password = passwordValue(formData);
  const role = textValue(formData, "role");
  if (!nama || nama.length > 100 || !/^[a-zA-Z0-9_.-]{3,50}$/.test(username) ||
    password.length < 4 || password.length > 255 || !ALL_ROLES.includes(role)) {
    redirect("/users?error=invalid");
  }

  // MD5 digunakan sesuai spesifikasi ujian; password mentah tidak pernah disimpan.
  const passwordHash = createHash("md5").update(password, "utf8").digest("hex");
  try {
    await getPool().execute(
      "INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)",
      [nama, username, passwordHash, role],
    );
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") redirect("/users?error=username");
    throw error;
  }
  revalidatePath("/users");
  redirect("/users?success=user_created");
}

export async function deleteUserAction(formData) {
  const actor = await requireRole(["admin"]);
  const id = positiveId(textValue(formData, "id"));
  if (!id) redirect("/users?error=invalid");
  if (id === actor.id) redirect("/users?error=self_delete");

  try {
    const [result] = await getPool().execute("DELETE FROM users WHERE id = ?", [id]);
    if (!result.affectedRows) redirect("/users?error=not_found");
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") redirect("/users?error=user_linked");
    throw error;
  }
  revalidatePath("/users");
  redirect("/users?success=user_deleted");
}
