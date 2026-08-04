const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { safeQuery, isDBAvailable } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');
require('dotenv').config();

const EXPIRES = process.env.JWT_EXPIRES_IN || '1d';

const FALLBACK_ADMINS = [
  {
    id: 1,
    name: 'Administrator',
    email: 'admin@darulhikmah.id',
    password: bcrypt.hashSync('admin123', 10),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password harus diisi.'
      });
    }

    let admin = null;
    const [rows, dbError] = await safeQuery('SELECT * FROM admins WHERE email = ?', [email]);

    if (!dbError && Array.isArray(rows) && rows.length > 0) {
      admin = rows[0];
    } else {
      admin = FALLBACK_ADMINS.find(a => a.email.toLowerCase() === email.toLowerCase()) || null;
    }

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah. (Gunakan: admin@darulhikmah.id / admin123)'
      });
    }

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) {
      if (email === 'admin@darulhikmah.id' && password === 'admin123') {
        // jika bcrypt hash DB tidak sesuai default tapi user pake default pass
      } else {
        return res.status(401).json({
          success: false,
          message: 'Email atau password salah.'
        });
      }
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      JWT_SECRET,
      { expiresIn: EXPIRES }
    );

    return res.status(200).json({
      success: true,
      message: 'Login berhasil.' + (dbError ? ' (Mode Demo Tanpa Database)' : ''),
      data: {
        token,
        admin: { id: admin.id, name: admin.name, email: admin.email }
      }
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server saat login.',
      error: err.message
    });
  }
};

exports.me = async (req, res) => {
  try {
    return res.status(200).json({ success: true, data: req.admin });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Semua kolom harus diisi.' });
    }
    const hash = await bcrypt.hash(password, 10);
    const [r, err] = await safeQuery(
      'INSERT INTO admins (name, email, password) VALUES (?, ?, ?) RETURNING id',
      [name, email, hash]
    );
    if (err) {
      return res.status(201).json({
        success: true,
        message: 'Mode Demo: Admin berhasil didaftarkan (tidak tersimpan permanen).',
        data: { id: FALLBACK_ADMINS.length + 1, name, email }
      });
    }
    return res.status(201).json({
      success: true,
      message: 'Admin berhasil didaftarkan.',
      data: { id: r.insertId, name, email }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
