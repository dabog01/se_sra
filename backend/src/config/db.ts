import dotenv from 'dotenv';
import sql from 'mssql';

dotenv.config();

const config: sql.config = {
  user: process.env.SQL_USER!,
  password: process.env.SQL_PASSWORD!,
  server: process.env.SQL_SERVER!,
  database: process.env.SQL_DATABASE!,
  port: Number(process.env.SQL_PORT ?? 1433),
  options: {
    encrypt: process.env.SQL_ENCRYPT === 'true',
    trustServerCertificate: true,
  },
};

let pool: sql.ConnectionPool | null = null;

/**
 * Devuelve (y reutiliza) un pool de conexiones a SQL Server.
 */
export async function getPool(): Promise<sql.ConnectionPool> {
  if (pool && pool.connected) {
    return pool;
  }

  try {
    console.log('🔌 Connecting to SQL Server...');
    pool = await sql.connect(config);
    console.log('✅ Connected to SQL Server');
    return pool;
  } catch (err) {
    console.error('❌ Error connecting to SQL Server:', err);
    throw err;
  }
}

export { sql };
