const { safeQuery } = require('../config/db');

let MOCK_ID = 100;
const inMemory = {
  teachers: [
    { id: 1, name: 'Ahmad Fauzi',      title: 'Ustadz',   bio: 'Lulusan Universitas Islam Negeri, spesialis Tafsir.', photo_url: null, created_at: new Date().toISOString() },
    { id: 2, name: 'Siti Aisyah',      title: 'Ustadzah', bio: 'Pengajar Tahfidz dan Fikih Wanita.', photo_url: null, created_at: new Date().toISOString() },
    { id: 3, name: 'Abdurrahman Hakim',title: 'Ustadz',   bio: 'Penceramah tetap, ahli Hadis.', photo_url: null, created_at: new Date().toISOString() }
  ],
  schedules: [
    { id:1, tanggal:'2026-08-09', time_start:'19:00:00', time_end:'20:30:00', theme:'Tafsir Surat Al-Baqarah', teacher_id:1, teacher_name:'Ahmad Fauzi', teacher_title:'Ustadz', location:'Masjid Darul Hikmah Lt.1', is_libur:0 },
    { id:2, tanggal:'2026-08-16', time_start:'19:30:00', time_end:'21:00:00', theme:'Kajian Hadis Arbain Nawawi', teacher_id:3, teacher_name:'Abdurrahman Hakim', teacher_title:'Ustadz', location:'Masjid Darul Hikmah Lt.1', is_libur:0 },
    { id:3, tanggal:'2026-08-23', time_start:'19:00:00', time_end:'20:30:00', theme:'Fiqih Muamalah Kontemporer', teacher_id:null, teacher_name:null, teacher_title:null, location:'Aula Darul Hikmah Lt.2', is_libur:0 },
    { id:4, tanggal:'2026-08-30', time_start:'08:00:00', time_end:'10:00:00', theme:'Tahfidz Al-Quran (Ikhwan)', teacher_id:2, teacher_name:'Siti Aisyah', teacher_title:'Ustadzah', location:'Ruang Tahfidz', is_libur:1 },
    { id:5, tanggal:'2026-09-06', time_start:'08:00:00', time_end:'09:30:00', theme:'Kajian Akhlaq dan Tasawuf', teacher_id:1, teacher_name:'Ahmad Fauzi', teacher_title:'Ustadz', location:'Masjid Darul Hikmah Lt.1', is_libur:0 },
    { id:6, tanggal:'2026-09-13', time_start:'15:00:00', time_end:'17:00:00', theme:'Fiqih Wanita & Keluarga Sakinah', teacher_id:2, teacher_name:'Siti Aisyah', teacher_title:'Ustadzah', location:'Aula Lt.2', is_libur:0 }
  ],
  activities: [
    { id:1, title:'Halalbihalwal 1447 H', description:'Silaturahmi antar jamaah selepas Hari Raya Idul Fitri. Akan ada santunan anak yatim.', activity_date:'2026-04-12', activity_time:'09:00:00', location:'Halaman Masjid Darul Hikmah', status:'akan_datang' },
    { id:2, title:'Peringatan Isra Mi\'raj', description:'Ceramah umum bersama Ustadz Abdul Somad diikuti tausyiah dan doa bersama.', activity_date:'2026-02-15', activity_time:'19:00:00', location:'Masjid Darul Hikmah Lt.1', status:'selesai' },
    { id:3, title:'Maulid Nabi Muhammad SAW', description:'Peringatan Maulid Nabi dengan pembacaan Barzanji, sholawat, dan tausyiah.', activity_date:'2026-09-27', activity_time:'18:30:00', location:'Masjid & Aula Darul Hikmah', status:'akan_datang' },
    { id:4, title:'Pesantren Kilat Ramadhan', description:'Kegiatan pesantren kilat selama bulan Ramadhan untuk remaja & dewasa.', activity_date:'2026-03-18', activity_time:'16:00:00', location:'Seluruh area Darul Hikmah', status:'akan_datang' }
  ],
  galleries: [
    { id:1, title:'Suasana Pengajian Senin', caption:'Jamaah penuh mengikuti kajian tafsir mingguan.', image_url:'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=800', category:'Pengajian', created_at: new Date().toISOString() },
    { id:2, title:'Peringatan Isra Miraj', caption:'Foto bersama setelah ceramah umum Isra Miraj.', image_url:'https://images.unsplash.com/photo-1585036156151-6ce2b3c1b9b6?w=800', category:'Kegiatan', created_at: new Date().toISOString() },
    { id:3, title:'Tahfidz Day', caption:'Anak-anak jamaah menunjukkan hafalan Al-Qur\'an.', image_url:'https://images.unsplash.com/photo-1519817914152-22d216bb9170?w=800', category:'Tahfidz', created_at: new Date().toISOString() },
    { id:4, title:'Halalbihalwal 1446 H', caption:'Momen kebersamaan seluruh keluarga besar Darul Hikmah.', image_url:'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=800', category:'Kegiatan', created_at: new Date().toISOString() },
    { id:5, title:'Buka Puasa Bersama', caption:'Buka puasa bersama anak yatim dan dhuafa.', image_url:'https://images.unsplash.com/photo-1545048702-79362596cdc9?w=800', category:'Sosial', created_at: new Date().toISOString() },
    { id:6, title:'Dzikir Akbar', caption:'Acara rutin dzikir akbar setiap akhir bulan.', image_url:'https://images.unsplash.com/photo-1507489147843-1761d04b115c?w=800', category:'Pengajian', created_at: new Date().toISOString() }
  ]
};

function teachersJoin(list) {
  if (!list) return [];
  return list.map(s => {
    const t = inMemory.teachers.find(x => x.id === s.teacher_id);
    return {
      ...s,
      teacher_name:  s.teacher_name  || (t ? t.name  : null),
      teacher_title: s.teacher_title || (t ? t.title : null)
    };
  });
}

async function getData(type, dbPromiseFn, sqlLimit) {
  const [data, dbError] = await dbPromiseFn();
  if (!dbError && Array.isArray(data) && data.length > 0) {
    return type === 'schedules' ? teachersJoin(data) : data;
  }
  let list = inMemory[type] || [];
  if (sqlLimit) list = list.slice(0, Number(sqlLimit));
  return list;
}

module.exports = {
  inMemory,
  MOCK: () => ++MOCK_ID,
  getData,
  teachersJoin
};
