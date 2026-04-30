// 数据库迁移脚本 - 使用 Node.js 执行 SQL 文件
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

const config = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',  // 尝试 root
  database: 'leave_system',
  multipleStatements: true
};

const migrations = [
  '04_create_batch_tables.sql',
  '05_create_building_tables.sql',
  '06_alter_process_config.sql',
  '07_create_homepage_tables.sql',
  '08_create_info_confirm_tables.sql',
  '09_create_finance_tables.sql',
  '10_create_completion_tables.sql',
  '11_create_boolean_tables.sql',
  '12_create_chatbot_tables.sql',
  '13_create_role_menu_tables.sql'
];

async function runMigration(filename: string) {
  const filepath = path.join(process.cwd(), '../database/migrations', filename);

  if (!fs.existsSync(filepath)) {
    console.log(`⚠️ 跳过: ${filename} (文件不存在)`);
    return;
  }

  const sql = fs.readFileSync(filepath, 'utf8');

  const connection = await mysql.createConnection(config);
  try {
    await connection.query(sql);
    console.log(`✅ 成功: ${filename}`);
  } catch (error: any) {
    console.error(`❌ 失败: ${filename}`);
    console.error(`   错误: ${error.message}`);
    // 继续执行下一条
  } finally {
    await connection.end();
  }
}

async function main() {
  console.log('🚀 开始执行数据库迁移...\n');

  for (const migration of migrations) {
    await runMigration(migration);
  }

  console.log('\n✨ 迁移完成！');
  process.exit(0);
}

main().catch(err => {
  console.error('迁移脚本执行失败:', err);
  process.exit(1);
});
