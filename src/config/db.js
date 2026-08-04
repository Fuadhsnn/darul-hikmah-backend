const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
};

let pool = null;
let dbAvailable = false;

try {
  pool = new Pool(poolConfig);
} catch (e) {
  console.warn('⚠️  Pool PostgreSQL gagal dibuat, fallback mode aktif.');
}

(async () => {
  if (!pool) return;
  try {
    const client = await pool.connect();
    dbAvailable = true;
    console.log('✅ PostgreSQL Connected');
    client.release();
  } catch (err) {
    dbAvailable = false;
    console.warn('⚠️  PostgreSQL Gagal konek. Mode DEMO FALLBACK diaktifkan (data in-memory).');
    console.warn('   Pesan: ' + err.message);
  }
})();

function isDBAvailable() { return dbAvailable && pool; }

async function safeQuery(sql, params = []) {
  if (!isDBAvailable()) {
    return [null, true];
  }
  try {
    let pgSql = sql;
    let i = 1;
    pgSql = pgSql.replace(/\?/g, () => `$${i++}`); // Translate MySQL ? to PostgreSQL $1, $2, etc.
    const res = await pool.query(pgSql, params);
    
    // Simulate mysql2 insertId response if RETURNING id was used
    if (res.command === 'INSERT' && res.rows.length > 0 && res.rows[0].id) {
      res.insertId = res.rows[0].id;
      return [res, false];
    } else if (res.command === 'UPDATE' || res.command === 'DELETE') {
      res.affectedRows = res.rowCount;
      return [res, false];
    }
    
    return [res.rows, false];
  } catch (err) {
    console.warn('⚠️  PostgreSQL query gagal, fallback demo. SQL: ' + sql.split(' ')[0] + ' ' + (sql.split(' ')[1] || ''));
    console.warn('Error: ' + err.message);
    return [null, true];
  }
}

module.exports = {
  pool,
  isDBAvailable,
  safeQuery
};
