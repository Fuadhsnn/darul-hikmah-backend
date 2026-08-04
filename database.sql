-- ============================================================
--  SKEMA DATABASE MAJELIS TAKLIM DARUL HIKMAH
--  Jalankan query ini di MySQL / phpMyAdmin sebelum menjalankan backend
-- ============================================================

CREATE DATABASE IF NOT EXISTS darul_hikmah
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE darul_hikmah;

-- -----------------------------------------------------
-- Table `admins`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table `teachers` (Guru / Ustadz / Ustadzah)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS teachers (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  title       VARCHAR(50)  DEFAULT 'Ustadz',
  bio         TEXT,
  photo_url   VARCHAR(255),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table `schedules` (Jadwal Pengajian)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS schedules (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  day         VARCHAR(20)  NOT NULL,
  time_start  TIME         NOT NULL,
  time_end    TIME,
  theme       VARCHAR(255) NOT NULL,
  teacher_id  INT          NULL,
  location    VARCHAR(200),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_schedule_teacher
    FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table `activities` (Informasi Kegiatan)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS activities (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  title           VARCHAR(255) NOT NULL,
  description     TEXT,
  activity_date   DATE,
  activity_time   TIME,
  location        VARCHAR(255),
  status          ENUM('akan_datang','sedang_berlangsung','selesai')
                  DEFAULT 'akan_datang',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table `galleries` (Galeri Dokumentasi)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS galleries (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255),
  caption     TEXT,
  image_url   VARCHAR(255) NOT NULL,
  category    VARCHAR(100),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
--  SEEDER / DATA AWAL
-- ============================================================

-- Admin Default:
--   email    : admin@darulhikmah.id
--   password : admin123  (sudah di-hash bcrypt cost 10)
INSERT IGNORE INTO admins (name, email, password) VALUES
('Administrator', 'admin@darulhikmah.id',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy');

-- Contoh data Guru
INSERT INTO teachers (name, title, bio) VALUES
('Ahmad Fauzi',      'Ustadz',    'Lulusan Universitas Islam Negeri, spesialis Tafsir.'),
('Siti Aisyah',      'Ustadzah',  'Pengajar Tahfidz dan Fikih Wanita.'),
('Abdurrahman Hakim','Ustadz',    'Penceramah tetap, ahli Hadis.');

-- Contoh data Jadwal
INSERT INTO schedules (day, time_start, time_end, theme, teacher_id, location) VALUES
('Senin',  '19:00:00', '20:30:00', 'Tafsir Surat Al-Baqarah',          1, 'Masjid Darul Hikmah Lt.1'),
('Rabu',   '19:30:00', '21:00:00', 'Kajian Hadis Arbain Nawawi',        3, 'Masjid Darul Hikmah Lt.1'),
('Jumat',  '19:00:00', '20:30:00', 'Fiqih Muamalah Kontemporer',        NULL,'Aula Darul Hikmah Lt.2'),
('Sabtu',  '08:00:00', '10:00:00', 'Tahfidz Al-Qur''an (Ikhwan)',      2, 'Ruang Tahfidz'),
('Ahad',   '08:00:00', '09:30:00', 'Kajian Akhlaq dan Tasawuf',         1, 'Masjid Darul Hikmah Lt.1'),
('Ahad',   '15:00:00', '17:00:00', 'Fiqih Wanita & Keluarga Sakinah',   2, 'Aula Lt.2');

-- Contoh data Kegiatan
INSERT INTO activities (title, description, activity_date, activity_time, location, status) VALUES
('Halalbihalwal 1447 H',
 'Silaturahmi antar jamaah selepas Hari Raya Idul Fitri. Akan ada santunan anak yatim.',
 '2026-04-12', '09:00:00', 'Halaman Masjid Darul Hikmah', 'akan_datang'),

('Peringatan Isra Mi''raj',
 'Ceramah umum bersama Ustadz Abdul Somad diikuti tausyiah dan doa bersama.',
 '2026-02-15', '19:00:00', 'Masjid Darul Hikmah Lt.1', 'selesai'),

('Maulid Nabi Muhammad SAW',
 'Peringatan Maulid Nabi dengan pembacaan Barzanji, sholawat, dan tausyiah.',
 '2026-09-27', '18:30:00', 'Masjid & Aula Darul Hikmah', 'akan_datang'),

('Pesantren Kilat Ramadhan',
 'Kegiatan pesantren kilat selama bulan Ramadhan untuk remaja & dewasa.',
 '2026-03-18', '16:00:00', 'Seluruh area Darul Hikmah', 'akan_datang');

-- Contoh data Galeri (gunakan dummy image URL dulu, nanti diganti setelah upload)
INSERT INTO galleries (title, caption, image_url, category) VALUES
('Suasana Pengajian Senin',
 'Jamaah penuh mengikuti kajian tafsir mingguan.',
 'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=800',
 'Pengajian'),
('Peringatan Isra Miraj',
 'Foto bersama setelah ceramah umum Isra Miraj.',
 'https://images.unsplash.com/photo-1585036156151-6ce2b3c1b9b6?w=800',
 'Kegiatan'),
('Tahfidz Day',
 'Anak-anak jamaah menunjukkan hafalan Al-Qur''an.',
 'https://images.unsplash.com/photo-1519817914152-22d216bb9170?w=800',
 'Tahfidz'),
('Halalbihalwal 1446 H',
 'Momen kebersamaan seluruh keluarga besar Darul Hikmah.',
 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=800',
 'Kegiatan'),
('Buka Puasa Bersama',
 'Buka puasa bersama anak yatim dan dhuafa.',
 'https://images.unsplash.com/photo-1545048702-79362596cdc9?w=800',
 'Sosial'),
('Dzikir Akbar',
 'Acara rutin dzikir akbar setiap akhir bulan.',
 'https://images.unsplash.com/photo-1507489147843-1761d04b115c?w=800',
 'Pengajian');
