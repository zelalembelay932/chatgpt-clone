import 'dotenv/config';
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';

const migrationName = '001_normalize_chat_auth.sql';

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  multipleStatements: true,
});

try {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [applied] = await connection.execute(
    'SELECT name FROM _migrations WHERE name = ? LIMIT 1',
    [migrationName],
  );
  if (applied.length) {
    console.log(`Migration ${migrationName} is already applied.`);
  } else {
    await connection.beginTransaction();

    const [oldTable] = await connection.query(
      "SHOW TABLES LIKE 'conversations'",
    );
    const [legacyTable] = await connection.query(
      "SHOW TABLES LIKE 'legacy_shared_messages'",
    );

    if (oldTable.length && !legacyTable.length) {
      const [columns] = await connection.query('SHOW COLUMNS FROM conversations');
      const columnNames = new Set(columns.map(column => column.Field));
      const oldShape =
        columnNames.has('role') &&
        columnNames.has('content') &&
        (columnNames.has('craeted_at') || columnNames.has('created_at'));

      if (oldShape) {
        await connection.query('RENAME TABLE conversations TO legacy_shared_messages');
        await connection.query('ALTER TABLE legacy_shared_messages COMMENT = "Read-only backup of pre-auth shared messages"');
      }
    }

    const sqlPath = new URL('./migrations/001_normalize_chat_auth.sql', import.meta.url);
    const sql = await fs.readFile(sqlPath, 'utf8');
    await connection.query(sql);
    await connection.execute(
      'INSERT INTO _migrations (name) VALUES (?)',
      [migrationName],
    );

    await connection.commit();
    console.log(`Applied migration ${migrationName}.`);
  }
} catch (error) {
  await connection.rollback();
  console.error(`Migration failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await connection.end();
}
