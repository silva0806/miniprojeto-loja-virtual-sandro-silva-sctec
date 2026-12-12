import { ProductData } from './types';
import { PoolClient } from 'pg';
import { pool } from './database';
import { translateError, ValidationError } from './errors';

type ProductRow = {
    id: number;
    descricao: string;
    preco: string;
    estoque: string;
};

export class Product implements ProductData {
    
    constructor(
        public readonly id: number,
        public  descricao: string,
        public  preco: number,
        private _estoque: number
    ) {}
    get estoque(): number {
        return this._estoque;
    }
}

function toProduct(row: ProductRow): Product {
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

export async function createProduct(product: Omit<ProductData, 'id' | 'estoque'>): Promise<number> {
    let connection: PoolClient | undefined;

    const descricao = product.descricao.trim();
    if (descricao === '') {
        throw new ValidationError(`Informe a descrição do produto`, "descricao");
    }

    if (descricao.length > 120) {
        throw new ValidationError(`A descrição do produto deve ter no máximo 120 caracteres: "${descricao}"`, "descricao");
    }

    // Para impedir entrada de preço negativo e infinito/NaN
    if (product.preco <= 0 || !Number.isFinite(product.preco)) {
       
        if (!Number.isFinite(product.preco)) {
            throw new ValidationError(`O preço do produto deve ser um valor válido: "${descricao}"`, "preco");
        }

        if (product.preco <= 0) {
            throw new ValidationError(`O preço do produto deve ser maior que zero: "${descricao}"`, "preco");
        }
    }

    if (Number(product.preco.toFixed(2)) !== product.preco) {
        throw new ValidationError(`O preço do produto deve ter no máximo 2 casas decimais: "${product.descricao}"`, "preco");
    }
    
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
