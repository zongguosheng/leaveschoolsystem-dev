// 数据库迁移脚本 - 使用 Node.js 执行 SQL 文件
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const config = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root'
  // 不指定数据库，先创建
};

async function createDatabaseIfNotExists() {
  const connection = await mysql.createConnection(config);
  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS leave_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log('✅ 数据库 leave_system 已创建或已存在');
  } catch (error) {
    console.error('❌ 创建数据库失败:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

const migrations = [
  '03_create_process_tables.sql',  // 添加这个先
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

async function runMigration(filename) {
  // 从项目根目录计算路径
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
    // 继续执行下一条
  } finally {
    await connection.end();
  }
}

async function main() {
  console.log('🚀 开始执行数据库迁移...\n');

  // 先创建数据库
  await createDatabaseIfNotExists();

  // 更新配置包含数据库名
  config.database = 'leave_system';
  config.multipleStatements = true;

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
