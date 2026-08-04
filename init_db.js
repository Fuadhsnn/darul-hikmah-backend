require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const schema = `
CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS teachers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  title VARCHAR(50) DEFAULT 'Ustadz',
  bio TEXT,
  photo_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS schedules (
  id SERIAL PRIMARY KEY,
  tanggal DATE NOT NULL,
  time_start TIME NOT NULL,
  time_end TIME,
  theme VARCHAR(255) NOT NULL,
  teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  location VARCHAR(100),
  is_libur SMALLINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  activity_date DATE NOT NULL,
  activity_time TIME,
  location VARCHAR(150),
  status VARCHAR(20) DEFAULT 'akan_datang',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS galleries (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150),
  caption TEXT,
  image_url VARCHAR(255) NOT NULL,
  category VARCHAR(50) DEFAULT 'Umum',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO admins (name, email, password)
VALUES ('Admin Utama', 'admin@darulhikmah.id', '$2b$10$wYmI/qIByr.C.r6r6Zl8X.sKZbG7B7z9c3v3d3s3v3d3s3v3d3s3') 
ON CONFLICT (email) DO NOTHING;
`;

(async () => {
  try {
    console.log('Menjalankan migrasi tabel ke PostgreSQL (NeonDB)...');
    await pool.query(schema);
    console.log('✅ Migrasi sukses! Tabel berhasil dibuat.');
  } catch (error) {
    console.error('❌ Gagal membuat tabel:', error);
  } finally {
    await pool.end();
  }
})();
