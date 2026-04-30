// 修复失败的迁移
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const config = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'leave_system',
  multipleStatements: true
};

// 只执行失败的
const migrations = [
  '11_create_boolean_tables.sql',
  '12_create_chatbot_tables.sql'
];

async function runMigration(filename) {
  const projectRoot = path.join(__dirname, '..', '..');
  const filepath = path.join(projectRoot, 'database', 'migrations', filename);

  if (!fs.existsSync(filepath)) {
    console.log(`⚠️ 跳过: ${filename} (文件不存在)`);
    return;
  }

  const sql = fs.readFileSync(filepath, 'utf8');

  const connection = await mysql.createConnection(config);
  try {
    await connection.query(sql);
    console.log(`✅ 成功: ${filename}`);
  } catch (error) {
    console.error(`❌ 失败: ${filename}`);
    console.error(`   错误: ${error.message}`);
  } finally {
    await connection.end();
  }
}

async function main() {
  console.log('🚀 开始修复失败的迁移...\n');

  for (const migration of migrations) {
    await runMigration(migration);
  }

  console.log('\n✨ 修复完成！');
  process.exit(0);
}

main().catch(err => {
  console.error('修复失败:', err);
  process.exit(1);
});
