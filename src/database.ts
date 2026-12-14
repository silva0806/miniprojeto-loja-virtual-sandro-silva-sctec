import 'dotenv/config';
import { Pool, PoolClient } from 'pg';
import { ValidationError } from './errors';

const dbHost = process.env.DB_HOST;
const dbPort = Number(process.env.DB_PORT);
const dbName = process.env.DB_NAME;
const dbUser = process.env.DB_USER;
const dbPassword = process.env.DB_PASSWORD;

export const pool = new Pool({
  host: dbHost,
  port: dbPort,
  database: dbName,
  user: dbUser,
  password: dbPassword,
  min: 2,
  max: 10,
});

// Executar N SQL na mesma transação
// Generics e callback, devolver Promise
export async function withTransaction<T>(
  work: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);   // roda o trabalho com a conexão
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // o erro original é o que importa
    }
    throw error;
  } finally {
    client.release();
  }
}
