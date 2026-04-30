const dotenv = require('dotenv');
dotenv.config();

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leave_system'
});

async function test() {
  console.log('DB Config:', {
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    user: process.env.DB_USER
  });

  try {
    const [rows] = await pool.execute('SELECT * FROM leave_batch WHERE deleted = 0 LIMIT 1');
    console.log('Query success!');
    console.log('Rows:', rows.length);
    if (rows.length > 0) {
      console.log('First row:', JSON.stringify(rows[0], null, 2));
    }
  } catch(e) {
    console.error('Error:', e.message);
    console.error(e.stack);
  }
  await pool.end();
}

test();
