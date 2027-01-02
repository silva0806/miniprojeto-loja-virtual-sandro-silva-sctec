import { ProductData } from './types';
import { PoolClient } from 'pg';
import { pool } from './database';
import { translateError, ValidationError } from './errors';

export type ProductRow = {
    id: number;
    descricao: string;
    preco: string;
    estoque: string;
};

export class Product implements ProductData {

    constructor(
        public readonly id: number,
        public descricao: string,
        public preco: number,
        private _estoque: number
    ) { }
    get estoque(): number {
        return this._estoque;
    }
}

export function toProduct(row: ProductRow): Product {
    return new Product(row.id, row.descricao, Number(row.preco), Number(row.estoque));
}

export async function findProductById(id: number): Promise<Product | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<ProductRow>(
            `SELECT id_produtos::integer AS id, descricao, preco, estoque FROM produtos WHERE id_produtos = $1`,
            [id]
        );

        return result.rows[0] ? toProduct(result.rows[0]) : undefined;

    } finally {
        connection?.release();
    }
}

export async function findProductByDescription(descricao: string): Promise<Product | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<ProductRow>(
            `SELECT id_produtos::integer AS id, descricao, preco, estoque FROM produtos WHERE lower(descricao) = lower($1)`,
            [descricao]
        );

        return result.rows[0] ? toProduct(result.rows[0]) : undefined;

    } finally {
        connection?.release();
    }
}

export async function listProducts(): Promise<Product[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<ProductRow>(
            `SELECT id_produtos::integer AS id, descricao, preco, estoque FROM produtos order by descricao`
        );

        const products = result.rows.map(toProduct);

        return products;

    } finally {
        connection?.release();
    }
}

function validateDescription(descricao: string): void {
    if (descricao === '') {
        throw new ValidationError(`Informe a descrição do produto`, "descricao");
    }

    if (descricao.length > 120) {
        throw new ValidationError(`A descrição do produto deve ter no máximo 120 caracteres: "${descricao}"`, "descricao");
    }
}

export function validatePrice(preco: number, descricao: string, campoValidado: string = 'preço'): void {
    // Para impedir entrada de preço negativo, infinito/NaN e com mais de 2 casas decimais

    if (!Number.isFinite(preco)) {
        throw new ValidationError(`O ${campoValidado} do produto deve ser um valor válido: "${descricao}"`, "preco");
    }

    if (preco <= 0) {
        throw new ValidationError(`O ${campoValidado} do produto deve ser maior que zero: "${descricao}"`, "preco");
    }

    if (Number(preco.toFixed(2)) !== preco) {
        throw new ValidationError(`O ${campoValidado} do produto deve ter no máximo 2 casas decimais: "${descricao}"`, "preco");
    }
}

export async function createProduct(product: Omit<ProductData, 'id' | 'estoque'>): Promise<number> {
    let connection: PoolClient | undefined;

    const descricao = product.descricao.trim();

    validateDescription(descricao);
    validatePrice(product.preco, descricao);

    try {
        connection = await pool.connect();
        const result = await connection.query<{ id: number }>(
            `INSERT INTO produtos (descricao, preco) VALUES ($1, $2) RETURNING id_produtos::integer as id`,
            [descricao, product.preco]
        );

        if (!result.rows[0]) {
            throw new ValidationError('Erro ao cadastrar produto');
        }

        return result.rows[0].id;

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

export async function updateProduct(product: Omit<ProductData, 'estoque'>): Promise<void> {
    let connection: PoolClient | undefined;

    if (!await findProductById(product.id)) {
        throw new ValidationError(`Produto com ID ${product.id} não encontrado`);
    }

    const descricao = product.descricao.trim();

    validateDescription(descricao);
    validatePrice(product.preco, descricao);

    try {
        connection = await pool.connect();
        const result = await connection.query<{ id: number }>(
            `update produtos set descricao = $1, preco = $2 where id_produtos = $3 RETURNING id_produtos::integer as id`,
            [descricao, product.preco, product.id]
        );

        if (!result.rows[0]) {
            throw new ValidationError('Erro ao atualizar produto');
        }

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

export async function deleteProduct(id: number): Promise<boolean> {
    let connection: PoolClient | undefined;

    if (!await findProductById(id)) {
        throw new ValidationError(`Produto com ID ${id} não encontrado`);
    }

    try {

        connection = await pool.connect();
        const result = await connection.query(
            `DELETE FROM produtos WHERE id_produtos = $1`,
            [id]
        );
    
        return (result.rowCount ?? 0) > 0; // true se algum registro foi deletado

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}