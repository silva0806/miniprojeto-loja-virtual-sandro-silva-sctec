import { Cliente } from './types';
import { PoolClient } from 'pg';
import { pool } from './database';
import { LineCharacter } from './constants';

export async function findClienteById(id: number): Promise<Cliente | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query(
            `SELECT id_clientes::integer AS id, nome, email, cpf FROM clientes WHERE id_clientes = $1`,
            [id]
        );
        return result.rows[0]; // undefined se não encontrar
    } catch (error) {
        console.error("Erro ao consultar cliente:", error);
        throw error;
    } finally {
        connection?.release();
    }
}

export async function listClients(): Promise<Cliente[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<Cliente>(
            `select id_clientes::integer as id, nome, email, cpf from clientes order by nome`
        );
        return result.rows;
    } catch (error) {
        console.error("Erro ao listar clientes:", error);
        throw error;
    } finally {
        connection?.release();
    }
}