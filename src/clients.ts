import { Client } from './types';
import { PoolClient } from 'pg';
import { pool } from './database';
import { LineCharacter } from './constants';

export async function findClienteById(id: number): Promise<Client | undefined> {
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

export async function findClientByEmail(email: string): Promise<Client | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query(
            `SELECT id_clientes::integer AS id, nome, email, cpf FROM clientes WHERE email = $1`,
            [email]
        );
        return result.rows[0]; // undefined se não encontrar
    } catch (error) {
        console.error("Erro ao consultar cliente:", error);
        throw error;
    } finally {
        connection?.release();
    }
}

export async function findClientByCpf(cpf: string): Promise<Client | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query(
            `SELECT id_clientes::integer AS id, nome, email, cpf FROM clientes WHERE cpf = $1`,
            [cpf]
        );
        return result.rows[0]; // undefined se não encontrar
    } catch (error) {
        console.error("Erro ao consultar cliente:", error);
        throw error;
    } finally {
        connection?.release();
    }
}

export async function listClients(): Promise<Client[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<Client>(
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

export function isValidEmail(email: string): boolean {
    return ((email.indexOf("@") !== -1) && (email.indexOf(".") !== -1));
}

export async function createClient(client: Omit<Client, 'id'>): Promise<number> {
    if (!isValidEmail(client.email)) {
        console.log(`Informe um email válido para o cliente: "${client.nome}"`);
        return -1;
    }

    if (await findClientByEmail(client.email)) {
        console.log(`Já existe um cliente com o email: "${client.email}"`);
        return -1;
    }

    if (await findClientByCpf(client.cpf)) {
        console.log(`Já existe um cliente com o cpf: "${client.cpf}"`);
        return -1;
    }

    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<Client>(
            `INSERT INTO clientes (nome, email, cpf) VALUES ($1, $2, $3) RETURNING id_clientes::integer as id`,
            [client.nome, client.email, client.cpf]
        );
        if (result.rows.length === 0) {
            throw new Error("Erro ao cadastrar cliente");
        }
        if (!result.rows[0]) {
            throw new Error("Erro ao cadastrar cliente");
        }
        return result.rows[0].id;
    } catch (error) {
        console.error("Erro ao cadastrar cliente: ", error);
        throw error;
    } finally {
        connection?.release();
    }

} 
