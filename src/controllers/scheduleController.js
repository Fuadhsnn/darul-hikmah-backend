const { safeQuery } = require('../config/db');
const { inMemory, getData, MOCK, teachersJoin } = require('./_mockData.js');

exports.getAll = async (req, res) => {
  try {
    const limit = Number(req.query.limit);
    const data = await getData('schedules', async () => {
      let sql = `SELECT s.*, t.name AS teacher_name, t.title AS teacher_title
                 FROM schedules s LEFT JOIN teachers t ON s.teacher_id = t.id
                 ORDER BY tanggal ASC, time_start ASC`;
      const args = [];
      if (limit) { sql += ' LIMIT ?'; args.push(limit); }
      return await safeQuery(sql, args);
    }, limit);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { tanggal, time_start, time_end, theme, teacher_id, location, is_libur } = req.body;
    if (!tanggal || !time_start || !theme) {
      return res.status(400).json({ success: false, message: 'Tanggal, waktu mulai, dan tema wajib diisi.' });
    }
    const tid = teacher_id ? Number(teacher_id) : null;
    const libur = is_libur ? 1 : 0;
    const [r, err] = await safeQuery(
      'INSERT INTO schedules (tanggal, time_start, time_end, theme, teacher_id, location, is_libur) VALUES (?,?,?,?,?,?,?) RETURNING id',
      [tanggal, time_start, time_end || null, theme, tid, location || null, libur]
    );
    if (err) {
      const t = inMemory.teachers.find(x => x.id === tid);
      const newItem = {
        id: MOCK(), tanggal, time_start, time_end: time_end || null, theme,
        teacher_id: tid, location: location || null, is_libur: libur,
        teacher_name: t ? t.name : null, teacher_title: t ? t.title : null,
        created_at: new Date().toISOString()
      };
      inMemory.schedules.push(newItem);
      return res.status(201).json({ success: true, message: 'Jadwal ditambahkan (Mode Demo).', data: { id: newItem.id } });
    }
    return res.status(201).json({ success: true, message: 'Jadwal ditambahkan.', data: { id: r.insertId } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { tanggal, time_start, time_end, theme, teacher_id, location, is_libur } = req.body;
    const tid = teacher_id ? Number(teacher_id) : null;
    const libur = is_libur ? 1 : 0;
    const [r, err] = await safeQuery(
      'UPDATE schedules SET tanggal=?, time_start=?, time_end=?, theme=?, teacher_id=?, location=?, is_libur=? WHERE id=?',
      [tanggal, time_start, time_end || null, theme, tid, location || null, libur, id]
    );
    if (err) {
      const idx = inMemory.schedules.findIndex(x => x.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan (Mode Demo).' });
      const t = inMemory.teachers.find(x => x.id === tid);
      inMemory.schedules[idx] = {
        ...inMemory.schedules[idx], tanggal, time_start, time_end: time_end || null, theme,
        teacher_id: tid, location: location || null, is_libur: libur,
        teacher_name: t ? t.name : null, teacher_title: t ? t.title : null
      };
      return res.json({ success: true, message: 'Jadwal diperbarui (Mode Demo).' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    return res.json({ success: true, message: 'Jadwal diperbarui.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r, err] = await safeQuery('DELETE FROM schedules WHERE id = ?', [id]);
    if (err) {
      const before = inMemory.schedules.length;
      inMemory.schedules = inMemory.schedules.filter(x => x.id !== id);
      if (before === inMemory.schedules.length) return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan (Mode Demo).' });
      return res.json({ success: true, message: 'Jadwal dihapus (Mode Demo).' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    return res.json({ success: true, message: 'Jadwal dihapus.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
