import { Client } from './types';
import {
    PoolClient
    , DatabaseError
} from 'pg';
import { pool } from './database';
import { getMessageByCodeDataBaseError, ValidationError } from './errors';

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
        throw new ValidationError("Erro ao consultar cliente", "ID");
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
        throw new ValidationError("Erro ao consultar cliente", "email");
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
        throw new ValidationError("Erro ao consultar cliente", "cpf");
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
        throw new ValidationError("Erro ao listar clientes", "listagem");
    } finally {
        connection?.release();
    }
}

export function isValidEmail(email: string): boolean {
    return ((email.indexOf("@") !== -1) && (email.indexOf(".") !== -1));
}

export async function createClient(client: Omit<Client, 'id'>): Promise<number> {
    let connection: PoolClient | undefined;

    if (!isValidEmail(client.email)) {
        throw new ValidationError(`Informe um email válido para o cliente: "${client.nome}"`, "email");
    }

    if (await findClientByEmail(client.email)) {
        throw new ValidationError(`Já existe um cliente com o email: "${client.email}"`, "email");
    }

    if (await findClientByCpf(client.cpf)) {
        throw new ValidationError(`Já existe um cliente com o cpf: "${client.cpf}"`, "cpf");
    }

    try {
        connection = await pool.connect();
        const result = await connection.query<Client>(
            `INSERT INTO clientes (nome, email, cpf) VALUES ($1, $2, $3) RETURNING id_clientes::integer as id`,
            [client.nome, client.email, client.cpf]
        );
        if (result.rows.length === 0) {
            throw new ValidationError('Erro ao cadastrar cliente');
        }
        if (!result.rows[0]) {
            throw new ValidationError('Erro ao cadastrar cliente');
        }
        return result.rows[0].id;
    } catch (error) {
        if (error instanceof DatabaseError) {           
            throw new ValidationError(getMessageByCodeDataBaseError(error));
        } else {
            throw new ValidationError('Erro ao cadastrar cliente');
        }
    } finally {
        connection?.release();
    }
}

export async function updateClient(client: Client): Promise<void> {
    let connection: PoolClient | undefined;

    if (!isValidEmail(client.email)) {
        throw new ValidationError(`Informe um email válido para o cliente: "${client.nome}"`, "email");
    }

    let clienteExistente = await findClientByEmail(client.email);

    if (clienteExistente && client.id !== clienteExistente.id) {
        throw new ValidationError(`Já existe um cliente com o email: "${client.email}"`, "email");
    }

    clienteExistente = await findClientByCpf(client.cpf);
    if (clienteExistente && client.id !== clienteExistente.id) {
        throw new ValidationError(`Já existe um cliente com o cpf: "${client.cpf}"`, "cpf");
    }

    try {
        connection = await pool.connect();
        const result = await connection.query<Client>(
            `update clientes set nome = $1, email = $2, cpf = $3 where id_clientes = $4 RETURNING id_clientes::integer as id`,
            [client.nome, client.email, client.cpf, client.id]
        );
        if (result.rows.length === 0) {
            throw new ValidationError("Erro ao atualizar cliente", client.nome);
        }
        if (!result.rows[0]) {
            throw new ValidationError("Erro ao atualizar cliente", client.nome);
        }

    } catch (error) {
        if (error instanceof DatabaseError) {           
            throw new ValidationError(getMessageByCodeDataBaseError(error));
        } else {
            throw new ValidationError('Erro ao atualizar cliente');        
        }
    } finally {
        connection?.release();
    }
}

export async function deleteClient(id: number): Promise<boolean> {
    let connection: PoolClient | undefined;

    if (!await findClienteById(id)) {
        throw new ValidationError(`Cliente com ID ${id} não encontrado`);
    }

    try {

        connection = await pool.connect();
        const result = await connection.query(
            `DELETE FROM clientes WHERE id_clientes = $1`,
            [id]
        );
        return (result.rowCount ?? 0) > 0; // true se algum registro foi deletado

    } catch (error) {
        if (error instanceof DatabaseError) {           
            throw new ValidationError(getMessageByCodeDataBaseError(error));
        } else {
            throw new ValidationError('Erro ao deletar cliente');
        }
    } finally {
        connection?.release();
    }
}