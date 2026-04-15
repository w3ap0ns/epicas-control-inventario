import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://admin:adminpassword@localhost:5432/tooltracker',
});

export const query = (text: string, params?: any[]) => pool.query(text, params);

export default pool;
