import { Client } from './types';
import { PoolClient
    , DatabaseError
} from 'pg';
import { pool } from './database';
import {  } from 'pg';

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
    let connection: PoolClient | undefined;
    try {
        if (!isValidEmail(client.email)) {
            throw new Error(`Informe um email válido para o cliente: "${client.nome}"`);
        }

        if (await findClientByEmail(client.email)) {
            throw new Error(`Já existe um cliente com o email: "${client.email}"`);
        }

        if (await findClientByCpf(client.cpf)) {
            throw new Error(`Já existe um cliente com o cpf: "${client.cpf}"`);
        }
        connection = await pool.connect();
        const result = await connection.query<{ id: number }>(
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

export async function updateClient(client: Client): Promise<void> {
    let connection: PoolClient | undefined;
    try {
        if (!isValidEmail(client.email)) {
            throw new Error(`Informe um email válido para o cliente: "${client.nome}"`);
        }

        let clienteExistente = await findClientByEmail(client.email);

        if (clienteExistente && client.id !== clienteExistente.id) {
            throw new Error(`Já existe um cliente com o email: "${client.email}"`);
        }

        clienteExistente = await findClientByCpf(client.cpf);
        if (clienteExistente && client.id !== clienteExistente.id) {
            throw new Error(`Já existe um cliente com o cpf: "${client.cpf}"`);
        }

        connection = await pool.connect();
        const result = await connection.query<Client>(
            `update clientes set nome = $1, email = $2, cpf = $3 where id_clientes = $4 RETURNING id_clientes::integer as id`,
            [client.nome, client.email, client.cpf, client.id]
        );
        if (result.rows.length === 0) {
            throw new Error("Erro ao atualizar cliente");
        }
        if (!result.rows[0]) {
            throw new Error("Erro ao atualizar cliente");
        }

    } catch (error) {
        console.error("Erro ao atualizar cliente: ", error);
        throw error;
    } finally {
        connection?.release();
    }
}

export async function deleteClient(id: number): Promise<boolean> {
    let connection: PoolClient | undefined;
    try {
        if (!await findClienteById(id)) {
            throw new Error(`Cliente com ID ${id} não encontrado`);
        }

        connection = await pool.connect();
        const result = await connection.query(
            `DELETE FROM clientes WHERE id_clientes = $1`,
            [id]
        );
        return (result.rowCount ?? 0) > 0; // true se algum registro foi deletado

    } catch (error) {        
        if (error instanceof DatabaseError) {
            if (error.code === '23503') {
                console.error('Erro: Não possível deletar cliente já usado em movimentações.');
            } else {
                console.error('Erro interno: ', error.message);
            }
        } else {
            console.error("Erro ao deletar cliente: ", error);
        }
        throw error;
    } finally {
        connection?.release();
    }
}