import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

async function seedAdmins() {
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'wudong_lodging',
  });

  // 建表
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS lodging_admin (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(64) NOT NULL,
      password VARCHAR(256) NOT NULL,
      role VARCHAR(32) DEFAULT 'admin',
      real_name VARCHAR(32) DEFAULT '',
      phone VARCHAR(20) DEFAULT '',
      status TINYINT DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      is_deleted TINYINT DEFAULT 0,
      UNIQUE KEY uk_username (username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('✅ 管理员表已就绪');

  // 默认账号
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync('admin123', salt);

  await conn.execute(
    'INSERT IGNORE INTO lodging_admin (username, password, role, real_name, status) VALUES (?, ?, ?, ?, ?)',
    ['admin', hash, 'admin', '超级管理员', 1]
  );
  await conn.execute(
    'INSERT IGNORE INTO lodging_admin (username, password, role, real_name, status) VALUES (?, ?, ?, ?, ?)',
    ['auditor', hash, 'auditor', '审核员小王', 1]
  );

  const [rows] = await conn.execute(
    'SELECT id, username, role, real_name, phone, status FROM lodging_admin WHERE is_deleted = 0'
  );
  console.log('管理员列表:', JSON.stringify(rows, null, 2));

  await conn.end();
  console.log('✅ 管理员种子数据完成');
}

seedAdmins().catch(e => { console.error(e.message); process.exit(1); });
