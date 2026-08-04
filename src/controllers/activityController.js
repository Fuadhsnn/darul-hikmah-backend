const { safeQuery } = require('../config/db');
const { inMemory, getData, MOCK } = require('./_mockData.js');

exports.getAll = async (req, res) => {
  try {
    const limit = Number(req.query.limit);
    const status = req.query.status;
    const data = await getData('activities', async () => {
      let sql = 'SELECT * FROM activities';
      const args = [], wh = [];
      if (status) { wh.push(' status = ?'); args.push(status); }
      if (wh.length) sql += ' WHERE ' + wh.join(' AND ');
      sql += ' ORDER BY activity_date DESC, activity_time DESC';
      if (limit) { sql += ' LIMIT ?'; args.push(limit); }
      return await safeQuery(sql, args);
    }, null);
    let final = data || [];
    if (status) final = final.filter(x => x.status === status);
    if (limit)  final = final.slice(0, Number(limit));
    return res.json({ success: true, data: final });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows, err] = await safeQuery('SELECT * FROM activities WHERE id = ?', [id]);
    if (!err && rows.length > 0) return res.json({ success: true, data: rows[0] });
    const d = inMemory.activities.find(x => x.id === id);
    if (!d) return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    return res.json({ success: true, data: d });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, description, activity_date, activity_time, location, status } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Judul wajib diisi.' });
    const payload = [
      title, description || null, activity_date || null, activity_time || null,
      location || null, status || 'akan_datang'
    ];
    const [r, err] = await safeQuery(
      'INSERT INTO activities (title, description, activity_date, activity_time, location, status) VALUES (?,?,?,?,?,?) RETURNING id',
      payload
    );
    if (err) {
      const newItem = {
        id: MOCK(), title, description: description || null,
        activity_date: activity_date || null, activity_time: activity_time || null,
        location: location || null, status: status || 'akan_datang',
        created_at: new Date().toISOString()
      };
      inMemory.activities.unshift(newItem);
      return res.status(201).json({ success: true, message: 'Kegiatan ditambahkan (Mode Demo).', data: { id: newItem.id } });
    }
    return res.status(201).json({ success: true, message: 'Kegiatan ditambahkan.', data: { id: r.insertId } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, description, activity_date, activity_time, location, status } = req.body;
    const [r, err] = await safeQuery(
      'UPDATE activities SET title=?, description=?, activity_date=?, activity_time=?, location=?, status=? WHERE id=?',
      [title, description || null, activity_date || null, activity_time || null,
       location || null, status || 'akan_datang', id]
    );
    if (err) {
      const idx = inMemory.activities.findIndex(x => x.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan (Mode Demo).' });
      inMemory.activities[idx] = {
        ...inMemory.activities[idx], title, description: description || null,
        activity_date: activity_date || null, activity_time: activity_time || null,
        location: location || null, status: status || 'akan_datang'
      };
      return res.json({ success: true, message: 'Kegiatan diperbarui (Mode Demo).' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    return res.json({ success: true, message: 'Kegiatan diperbarui.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r, err] = await safeQuery('DELETE FROM activities WHERE id = ?', [id]);
    if (err) {
      const before = inMemory.activities.length;
      inMemory.activities = inMemory.activities.filter(x => x.id !== id);
      if (before === inMemory.activities.length) return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan (Mode Demo).' });
      return res.json({ success: true, message: 'Kegiatan dihapus (Mode Demo).' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Kegiatan tidak ditemukan.' });
    return res.json({ success: true, message: 'Kegiatan dihapus.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
