const app = require('./src/app');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('🚀 Majelis Darul Hikmah API berjalan di PORT: ' + PORT);
  console.log('📚 Lokal:   http://localhost:' + PORT);
  console.log('🔐 Login:   POST http://localhost:' + PORT + '/api/auth/login');
  console.log('📄 DB SQL:  Jalankan backend/database.sql di MySQL terlebih dahulu.');
});
