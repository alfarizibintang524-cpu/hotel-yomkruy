CREATE DATABASE IF NOT EXISTS web_hotel
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE web_hotel;

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL,
  password CHAR(32) NOT NULL,
  role ENUM('admin', 'manager', 'resepsionis') NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS kamar (
  id INT NOT NULL AUTO_INCREMENT,
  nomor_kamar VARCHAR(10) NOT NULL,
  tipe VARCHAR(50) NOT NULL,
  harga INT NOT NULL,
  status ENUM('tersedia', 'terisi', 'maintenance') NOT NULL DEFAULT 'tersedia',
  foto VARCHAR(255) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_kamar_nomor (nomor_kamar)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS booking (
  id INT NOT NULL AUTO_INCREMENT,
  kamar_id INT NOT NULL,
  nama_tamu VARCHAR(150) NOT NULL,
  no_hp VARCHAR(20) NOT NULL,
  tgl_checkin DATE NOT NULL,
  tgl_checkout DATE NOT NULL,
  total_harga INT NOT NULL,
  status ENUM('aktif', 'selesai', 'batal') NOT NULL DEFAULT 'aktif',
  dibuat_oleh INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_booking_status (status),
  KEY idx_booking_kamar_id (kamar_id),
  CONSTRAINT fk_booking_kamar FOREIGN KEY (kamar_id) REFERENCES kamar (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_booking_user FOREIGN KEY (dibuat_oleh) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO users (nama, username, password, role) VALUES
  ('Administrator', 'admin', MD5('admin123'), 'admin'),
  ('Manajer Hotel', 'manager', MD5('manager123'), 'manager'),
  ('Resepsionis Hotel', 'resepsionis', MD5('resep123'), 'resepsionis');

INSERT IGNORE INTO kamar (nomor_kamar, tipe, harga, status, foto) VALUES
  ('101', 'Standard', 350000, 'tersedia', '/kamar/standard.jpg'),
  ('102', 'Standard', 350000, 'tersedia', '/kamar/standard.jpg'),
  ('201', 'Deluxe', 550000, 'tersedia', '/kamar/deluxe.jpg'),
  ('301', 'Suite', 950000, 'tersedia', '/kamar/suite.jpg');

UPDATE kamar
SET foto = CASE LOWER(TRIM(tipe))
  WHEN 'standard' THEN '/kamar/standard.jpg'
  WHEN 'deluxe' THEN '/kamar/deluxe.jpg'
  WHEN 'suite' THEN '/kamar/suite.jpg'
  ELSE foto
END
WHERE LOWER(TRIM(tipe)) IN ('standard', 'deluxe', 'suite');
