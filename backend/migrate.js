const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const conn = mysql.createConnection({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  multipleStatements: true
});

conn.connect(err => {
  if (err) { console.error('Connect error:', err.message); process.exit(1); }
  console.log('Connected to MySQL');

  // Create database if not exists
  conn.query('CREATE DATABASE IF NOT EXISTS leave_system DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_unicode_ci', (err) => {
    if (err) { console.error('Create DB error:', err.message); process.exit(1); }
    console.log('Database leave_system ready');

    conn.query('USE leave_system', (err) => {
      if (err) { console.error('Use DB error:', err.message); process.exit(1); }

      // Show existing tables
      conn.query('SHOW TABLES', (err, tables) => {
        if (err) { console.error('Show tables error:', err.message); process.exit(1); }
        console.log('Existing tables:', tables.map(t => Object.values(t)[0]).join(', '));

        // Check if sys_users already exists
        const tableNames = tables.map(t => Object.values(t)[0]);
        if (tableNames.includes('sys_users')) {
          console.log('sys_users table already exists, skipping migration');
          conn.end();
          process.exit(0);
          return;
        }

        // Execute migration 14
        const sqlPath = path.join(__dirname, '../database/migrations/14_create_users_and_students.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        console.log('Running migration 14...');

        conn.query(sql, (err) => {
          if (err) {
            console.error('Migration 14 error:', err.message);
          } else {
            console.log('Migration 14 executed successfully');
          }

          // Verify new tables
          conn.query('SHOW TABLES', (err, tablesAfter) => {
            if (err) { console.error('Show tables after error:', err.message); }
            else { console.log('Tables after migration:', tablesAfter.map(t => Object.values(t)[0]).join(', ')); }

            // Verify users
            conn.query('SELECT id, username, name, user_type FROM sys_users', (err, users) => {
              if (err) { console.error('Query users error:', err.message); }
              else { console.log('Users:', JSON.stringify(users)); }

              // Verify students
              conn.query('SELECT id, student_no, name, department FROM students', (err, students) => {
                if (err) { console.error('Query students error:', err.message); }
                else { console.log('Students:', JSON.stringify(students)); }

                conn.end();
                process.exit(0);
              });
            });
          });
        });
      });
    });
  });
});
