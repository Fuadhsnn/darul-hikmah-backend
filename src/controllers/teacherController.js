const { safeQuery } = require('../config/db');
const { inMemory, getData, MOCK } = require('./_mockData.js');

exports.getAll = async (req, res) => {
  try {
    const limit = Number(req.query.limit);
    const data = await getData('teachers', async () => {
      let sql = 'SELECT * FROM teachers ORDER BY created_at DESC';
      const args = [];
      if (limit) { sql += ' LIMIT ?'; args.push(limit); }
      return await safeQuery(sql, args);
    }, limit);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows, err] = await safeQuery('SELECT * FROM teachers WHERE id = ?', [id]);
    if (!err && rows.length > 0) {
      return res.json({ success: true, data: rows[0] });
    }
    const d = inMemory.teachers.find(x => x.id === id);
    if (!d) return res.status(404).json({ success: false, message: 'Guru tidak ditemukan.' });
    return res.json({ success: true, data: d });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, title, bio, photo_url } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Nama wajib diisi.' });
    const [r, err] = await safeQuery(
      'INSERT INTO teachers (name, title, bio, photo_url) VALUES (?,?,?,?) RETURNING id',
      [name, title || 'Ustadz', bio || null, photo_url || null]
    );
    if (err) {
      const newItem = { id: MOCK(), name, title: title || 'Ustadz', bio: bio || null, photo_url: photo_url || null, created_at: new Date().toISOString() };
      inMemory.teachers.unshift(newItem);
      return res.status(201).json({ success: true, message: 'Guru ditambahkan (Mode Demo).', data: newItem });
    }
    return res.status(201).json({ success: true, message: 'Guru ditambahkan.', data: { id: r.insertId, name, title, bio, photo_url } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, title, bio, photo_url } = req.body;
    const [r, err] = await safeQuery(
      'UPDATE teachers SET name=?, title=?, bio=?, photo_url=? WHERE id=?',
      [name, title || 'Ustadz', bio || null, photo_url || null, id]
    );
    if (err) {
      const idx = inMemory.teachers.findIndex(x => x.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Guru tidak ditemukan (Mode Demo).' });
      inMemory.teachers[idx] = { ...inMemory.teachers[idx], name, title: title || 'Ustadz', bio: bio || null, photo_url: photo_url || null };
      return res.json({ success: true, message: 'Guru diperbarui (Mode Demo).' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Guru tidak ditemukan.' });
    return res.json({ success: true, message: 'Guru diperbarui.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r, err] = await safeQuery('DELETE FROM teachers WHERE id = ?', [id]);
    if (err) {
      const before = inMemory.teachers.length;
      inMemory.teachers = inMemory.teachers.filter(x => x.id !== id);
      if (before === inMemory.teachers.length) return res.status(404).json({ success: false, message: 'Guru tidak ditemukan (Mode Demo).' });
      return res.json({ success: true, message: 'Guru dihapus (Mode Demo).' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Guru tidak ditemukan.' });
    return res.json({ success: true, message: 'Guru dihapus.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
