const { safeQuery } = require('../config/db');
const { inMemory, getData, MOCK } = require('./_mockData.js');
const fs   = require('fs');
const path = require('path');

const UP_DIR = path.join(__dirname, '..', 'uploads');

exports.getAll = async (req, res) => {
  try {
    const limit    = Number(req.query.limit);
    const category = req.query.category;
    const data = await getData('galleries', async () => {
      let sql = 'SELECT * FROM galleries';
      const args = [], wh = [];
      if (category) { wh.push(' category = ?'); args.push(category); }
      if (wh.length) sql += ' WHERE ' + wh.join(' AND ');
      sql += ' ORDER BY created_at DESC';
      if (limit) { sql += ' LIMIT ?'; args.push(limit); }
      return await safeQuery(sql, args);
    }, null);
    let final = data || [];
    if (category) final = final.filter(x => x.category === category);
    if (limit)    final = final.slice(0, Number(limit));
    return res.json({ success: true, data: final });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    if (!req.file && !req.body.image_url) {
      return res.status(400).json({ success: false, message: 'Gambar wajib di-upload.' });
    }
    const { title, caption, category } = req.body;
    const image_url = req.file ? '/uploads/' + req.file.filename : (req.body.image_url || '');
    const [r, err] = await safeQuery(
      'INSERT INTO galleries (title, caption, image_url, category) VALUES (?,?,?,?) RETURNING id',
      [title || '', caption || '', image_url, category || 'Umum']
    );
    if (err) {
      const newItem = {
        id: MOCK(), title: title || '', caption: caption || '',
        image_url, category: category || 'Umum',
        created_at: new Date().toISOString()
      };
      inMemory.galleries.unshift(newItem);
      return res.status(201).json({
        success: true,
        message: 'Galeri ditambahkan (Mode Demo).',
        data: newItem
      });
    }
    return res.status(201).json({
      success: true,
      message: 'Galeri ditambahkan.',
      data: { id: r.insertId, title, caption, image_url, category }
    });
  } catch (err) {
    if (req.file) {
      try { fs.unlinkSync(path.join(UP_DIR, req.file.filename)); } catch(e){}
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, caption, category } = req.body;
    let image_url = null;
    const [oldRows, errDB1] = await safeQuery('SELECT * FROM galleries WHERE id=?', [id]);
    let oldImage = null;
    if (!errDB1 && oldRows.length > 0) oldImage = oldRows[0].image_url;

    if (req.file) {
      image_url = '/uploads/' + req.file.filename;
      if (oldImage && oldImage.startsWith('/uploads/')) {
        try { fs.unlinkSync(path.join(UP_DIR, oldImage.replace('/uploads/',''))); } catch(e){}
      }
    }

    let usedImage = image_url;
    if (!usedImage) {
      if (oldImage) usedImage = oldImage;
      else {
        const mem = inMemory.galleries.find(x => x.id === id);
        if (mem) usedImage = mem.image_url;
      }
    }

    const [r, err] = await safeQuery(
      'UPDATE galleries SET title=?, caption=?, image_url=?, category=? WHERE id=?',
      [title || '', caption || '', usedImage || '', category || 'Umum', id]
    );
    if (err) {
      const idx = inMemory.galleries.findIndex(x => x.id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Galeri tidak ditemukan (Mode Demo).' });
      inMemory.galleries[idx] = {
        ...inMemory.galleries[idx],
        title: title || inMemory.galleries[idx].title,
        caption: caption || inMemory.galleries[idx].caption,
        image_url: usedImage || inMemory.galleries[idx].image_url,
        category: category || inMemory.galleries[idx].category
      };
      return res.json({ success: true, message: 'Galeri diperbarui (Mode Demo).' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Galeri tidak ditemukan.' });
    return res.json({ success: true, message: 'Galeri diperbarui.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    const id = Number(req.params.id);
    let toDelete = null;
    const [oldRows, errDB1] = await safeQuery('SELECT * FROM galleries WHERE id=?', [id]);
    if (!errDB1 && oldRows.length > 0) toDelete = oldRows[0].image_url;

    const [r, err] = await safeQuery('DELETE FROM galleries WHERE id=?', [id]);
    if (err) {
      const before = inMemory.galleries.length;
      inMemory.galleries = inMemory.galleries.filter(x => x.id !== id);
      if (before === inMemory.galleries.length) return res.status(404).json({ success: false, message: 'Galeri tidak ditemukan (Mode Demo).' });
      return res.json({ success: true, message: 'Galeri dihapus (Mode Demo).' });
    }
    if (toDelete && toDelete.startsWith('/uploads/')) {
      try { fs.unlinkSync(path.join(UP_DIR, toDelete.replace('/uploads/',''))); } catch(e){}
    }
    if (r.affectedRows === 0) return res.status(404).json({ success: false, message: 'Galeri tidak ditemukan.' });
    return res.json({ success: true, message: 'Galeri dihapus.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
