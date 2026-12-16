# Hotel Kita - Sistem Booking Hotel

Aplikasi booking hotel untuk praktikum keamanan basis data. Dibuat dengan Next.js App Router, JavaScript, Server Components, Server Actions, MySQL, dan CSS biasa.

## Persiapan

1. Jalankan MySQL dari Laragon.
2. Buka phpMyAdmin, pilih **Import**, pilih `database/web_hotel.sql`, lalu jalankan import. Skrip membuat tabel `users`, `kamar`, `booking`, serta akun dan empat kamar demo. Database `web_hotel` juga dibuat jika belum ada.
3. Buat `.env.local` di folder utama project. Contoh:

   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=web_hotel
   DB_SSL=false
   SESSION_SECRET=ganti-dengan-random-secret-minimal-32-karakter
   ```

   Ganti `DB_PASSWORD` sesuai password MySQL lokal dan isi `SESSION_SECRET` dengan nilai acak rahasia. Gunakan `DB_SSL=true` untuk database yang mewajibkan TLS. File `.env.local` tidak boleh dibagikan atau dimasukkan ke Git.
4. Pasang dependency dan jalankan aplikasi:

   ```bash
   npm install
   npm run dev
   ```

5. Buka `http://localhost:3000`.

## Akun demo

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Manager | `manager` | `manager123` |
| Resepsionis | `resepsionis` | `resep123` |

Password disimpan sebagai MD5 sesuai persyaratan praktikum dan menu **Kelola User** menampilkan hash untuk demonstrasi. MD5 tidak aman untuk aplikasi produksi; ganti dengan algoritma password modern sebelum digunakan di luar lingkungan ujian.

## Fitur dan akses

- **Admin:** dashboard, kamar (CRUD), booking (buat/check-out/batal), laporan, dan kelola user.
- **Manager:** dashboard, kamar (lihat), dan laporan.
- **Resepsionis:** dashboard, kamar (lihat), dan booking (buat/check-out/batal).
- Server memeriksa session dan role pada halaman dan Server Action. Session menggunakan cookie `httpOnly` bertanda tangan HMAC-SHA256.
- Input SQL dikirim melalui placeholder parameter `?`. Pembuatan booking mengunci kamar dan menyimpan booking serta perubahan status kamar dalam satu transaksi.

## Checklist pengujian manual

1. Login dengan ketiga role dan pastikan nama/role ditampilkan di dashboard.
2. Sebagai manager, buka `/booking` dan `/users`; keduanya harus diarahkan kembali ke dashboard.
3. Sebagai resepsionis, buka `/laporan` dan `/users`; keduanya harus diarahkan kembali ke dashboard.
4. Sebagai manager/resepsionis, pastikan tidak ada tombol tambah, edit, atau hapus kamar.
5. Sebagai admin, tambah, edit, dan hapus kamar; konfirmasi penghapusan harus muncul.
6. Sebagai resepsionis/admin, buat booking dengan kamar tersedia, lalu pastikan kamar berubah menjadi **Terisi** dan total harga sesuai jumlah malam.
7. Proses check-out dan pembatalan booking aktif; pastikan status kamar kembali **Tersedia**.
8. Periksa laporan: jumlah per status dan pendapatan hanya menjumlahkan booking aktif dan selesai.
9. Sebagai admin, tambah user dan pastikan kolom password berisi 32 karakter hash, bukan password asli.
10. Coba username/password salah dan pastikan pesan error tampil. Logout lalu akses halaman terlindungi; harus diarahkan ke login.
