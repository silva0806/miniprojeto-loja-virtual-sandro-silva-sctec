import { Person } from './types';
import { PoolClient } from 'pg';
import { pool } from './database';
import { translateError, ValidationError } from './errors';

export async function findPersonById(id: number): Promise<Person | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query(
            `SELECT id_pessoas::integer AS id, nome, email, documento FROM pessoas WHERE id_pessoas = $1`,
            [id]
        );
        return result.rows[0]; // undefined se não encontrar    
    } finally {
        connection?.release();
    }
}

export async function findPersonByEmail(email: string): Promise<Person | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query(
            `SELECT id_pessoas::integer AS id, nome, email, documento FROM pessoas WHERE email = $1`,
            [email]
        );
        return result.rows[0]; // undefined se não encontrar
    } finally {
        connection?.release();
    }
}

export async function findPersonByDocument(documento: string): Promise<Person | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query(
            `SELECT id_pessoas::integer AS id, nome, email, documento FROM pessoas WHERE documento = $1`,
            [documento]
        );
        return result.rows[0]; // undefined se não encontrar
    } finally {
        connection?.release();
    }
}

export async function listPeople(): Promise<Person[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<Person>(
            `select id_pessoas::integer as id, nome, email, documento from pessoas order by nome`
        );
        return result.rows;
    } finally {
        connection?.release();
    }
}

function validateDocument(documento: string): void {
    const regex = /^(\d{11}|\d{14})$/;

    if (!documento || !regex.test(documento)) {
        throw new ValidationError(`Informe o documento com 11 (CPF) ou 14 (CNPJ) dígitos, somente números.`, "documento");
    }
}

export function isValidEmail(email: string): boolean {
    return ((email.indexOf("@") !== -1) && (email.indexOf(".") !== -1));
}

export async function createPerson(person: Omit<Person, 'id'>): Promise<number> {
    let connection: PoolClient | undefined;

    validateDocument(person.documento);

    if (!isValidEmail(person.email)) {
        throw new ValidationError(`Informe um email válido: "${person.nome}"`, "email");
    }

    if (await findPersonByEmail(person.email)) {
        throw new ValidationError(`Já existe uma pessoa com o email: "${person.email}"`, "email");
    }

    if (await findPersonByDocument(person.documento)) {
        throw new ValidationError(`Já existe uma pessoa com o documento: "${person.documento}"`, "documento");
    }

    try {
        connection = await pool.connect();
        const result = await connection.query<{ id: number }>(
            `INSERT INTO pessoas (nome, email, documento) VALUES ($1, $2, $3) RETURNING id_pessoas::integer as id`,
            [person.nome, person.email, person.documento]
        );
        if (!result.rows[0]) {
            throw new ValidationError('Erro ao cadastrar pessoa');
        }
        return result.rows[0].id;
    } catch (error) {
        throw translateError(error);        
    } finally {
        connection?.release();
    }
}

export async function updatePerson(person: Person): Promise<void> {
    let connection: PoolClient | undefined;

    validateDocument(person.documento);

    if (!isValidEmail(person.email)) {
        throw new ValidationError(`Informe um email válido: "${person.nome}"`, "email");
    }

    let personExists = await findPersonByEmail(person.email);

    if (personExists && person.id !== personExists.id) {
        throw new ValidationError(`Já existe uma pessoa com o email: "${person.email}"`, "email");
    }

    personExists = await findPersonByDocument(person.documento);
    if (personExists && person.id !== personExists.id) {
        throw new ValidationError(`Já existe uma pessoa com o documento: "${person.documento}"`, "documento");
    }

    try {
        connection = await pool.connect();
        const result = await connection.query<{ id: number }>(
            `update pessoas set nome = $1, email = $2, documento = $3 where id_pessoas = $4 RETURNING id_pessoas::integer as id`,
            [person.nome, person.email, person.documento, person.id]
        );
        if (!result.rows[0]) {
            throw new ValidationError("Erro ao atualizar pessoa");
        }

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

export async function deletePerson(id: number): Promise<boolean> {
    let connection: PoolClient | undefined;

    if (!await findPersonById(id)) {
        throw new ValidationError(`Pessoa com ID ${id} não encontrado`);
    }

    try {

        connection = await pool.connect();
        const result = await connection.query(
            `DELETE FROM pessoas WHERE id_pessoas = $1`,
            [id]
        );
        return (result.rowCount ?? 0) > 0; // true se algum registro foi deletado

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}
