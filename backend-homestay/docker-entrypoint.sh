#!/bin/sh
set -e

# 等待 MySQL 就绪
echo "⏳ 等待 MySQL 就绪..."
until node -e "
  const mysql = require('mysql2');
  const conn = mysql.createConnection({
    host: process.env.MYSQL_HOST || 'mysql',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '123456',
    database: process.env.MYSQL_DATABASE || 'wudong_lodging'
  });
  conn.connect((err) => {
    if (err) {
      console.error('MySQL not ready:', err.message);
      process.exit(1);
    }
    console.log('MySQL is ready!');
    conn.end();
    process.exit(0);
  });
" 2>/dev/null; do
  echo "MySQL 尚未就绪，2秒后重试..."
  sleep 2
done

echo "✅ MySQL 已就绪，启动应用..."
exec node dist/bootstrap.js
