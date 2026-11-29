import { Cliente } from './types';
import { PoolClient } from 'pg';
import { pool } from './database';

export async function findClienteById(id: number): Promise<Cliente | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const resultado = await connection.query(
            `SELECT id_clientes::integer AS id, nome, email, cpf FROM clientes WHERE id_clientes = $1`,
            [id]
        );
        return resultado.rows[0]; // undefined se não encontrar
    } catch (error) {
        console.error("Erro ao consultar cliente:", error);
        throw error;
    } finally {
        connection?.release();
    }
}