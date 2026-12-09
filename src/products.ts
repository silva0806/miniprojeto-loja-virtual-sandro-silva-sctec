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
