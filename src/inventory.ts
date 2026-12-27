import { PoolClient } from 'pg';
import { translateError, ValidationError } from './errors';
import { findProductById } from "./products";
import { tpMovement } from "./types";

async function registerExit(connection: PoolClient, idProduct: number, quantity: number): Promise<number | undefined> {
    try {
        const result = await connection.query<{ estoque: number }>(
            `UPDATE produtos SET estoque = estoque - $1 
            WHERE id_produtos = $2 AND estoque >= $1 
            RETURNING estoque`,
            [quantity, idProduct]
        );
        return result.rows[0]?.estoque;
    } catch (error) {
        throw translateError(error);
    }
}

async function registerEntry(connection: PoolClient, idProduct: number, quantity: number): Promise<number | undefined> {
    try {
        const result = await connection.query<{ estoque: number }>(
            `UPDATE produtos SET estoque = estoque + $1 
            WHERE id_produtos = $2 
            RETURNING estoque`,
            [quantity, idProduct]
        );
        return result.rows[0]?.estoque;
    } catch (error) {
        throw translateError(error);
    }
}

async function registerProductMovement(connection: PoolClient, idProduct: number, quantity: number, _type: tpMovement, idPurchaseItem?: number, idOrderItem?: number): Promise<number | undefined> {
    try {

        if ((idOrderItem !== undefined) && (idPurchaseItem !== undefined)) {
            throw new ValidationError(`Não é permitido informar o item de pedido e o item de compra ao mesmo tempo`, "origem");
        }

        if (!idOrderItem && !idPurchaseItem) {
            throw new ValidationError(`É necessário informar o item de pedido ou o item de compra`, "origem");
        }

        const product = await findProductById(idProduct);

        if (!product) {
            throw new ValidationError(`Produto não encontrado: "${idProduct}"`, "idProduto");
        }
        
        const newInventory = _type === 'S'
            ? await registerExit(connection, idProduct, quantity)
            : await registerEntry(connection, idProduct, quantity);
        
        if (newInventory === undefined) {
            throw new ValidationError(_type === 'S' 
                ? `Estoque insuficiente para o produto "${idProduct} - ${product.descricao}"` 
                : `Produto não encontrado: "${idProduct}"`, `estoque`);
        }
        
        const comandoInsert =
            `INSERT INTO movimentosprodutos(id_produtos, quantidade, tipo, id_pedidos_itens, id_compras_itens)
             VALUES($1, $2, $3, $4, $5) 
             RETURNING id_movimentoprodutos::integer as id;`;
        const result = await connection.query<{ id: number }>(
            comandoInsert,
            [
                idProduct,
                quantity,
                _type,
                idOrderItem,
                idPurchaseItem
            ]);

        if (result.rows.length === 0) {
            throw new ValidationError("Não foi possível movimentar o produto: " + idProduct);
        }

        return result.rows[0]?.id;

    } catch (error) {
        throw translateError(error);
    }
}

export function validateQuantity(quantity: number, descricao: string): void {

    if (!Number.isFinite(quantity)) {
        throw new ValidationError(`A quantidade do produto deve ser um valor válido: "${descricao}"`, "quantidade");
    }

    if (quantity <= 0) {
        throw new ValidationError(`A quantidade deve ser maior que zero: "${descricao}"`, "quantidade");
    }

    if (Number(quantity.toFixed(4)) !== quantity) {
        throw new ValidationError(`A quantidade deve ter no máximo 4 casas decimais: "${descricao}"`, "quantidade");
    }
}

export async function registerEntryMovement(connection: PoolClient, idProduct: number, quantity: number, idItemPurchase?: number): Promise<number | undefined> {
    const product = await findProductById(idProduct);

    if (!product) {
        throw new ValidationError(`Produto não encontrado: "${idProduct}"`, "idProduto");
    }

    validateQuantity(quantity, product.descricao);
    
    try {
        const idMovement = await registerProductMovement(connection, idProduct, quantity, 'E', idItemPurchase, undefined);

        return idMovement;

    } catch (error) {        
        throw translateError(error);
    } 
}

export async function registerExitMovement(connection: PoolClient, idProduct: number, quantity: number, idItemOrder?: number): Promise<number | undefined> {
    const product = await findProductById(idProduct);

    if (!product) {
        throw new ValidationError(`Produto não encontrado: "${idProduct}"`, "idProduto");
    }

    validateQuantity(quantity, product.descricao);

    try {
        const idMovement = await registerProductMovement(connection, idProduct, quantity, 'S', undefined, idItemOrder);

        return idMovement;

    } catch (error) {        
        throw translateError(error);
    }
}

export async function registerReversalMovement(connection: PoolClient, idProduct: number, quantity: number, idOrderItem: number): Promise<number | undefined> {
    const product = await findProductById(idProduct);

    if (!product) {
        throw new ValidationError(`Produto não encontrado: "${idProduct}"`, "idProduto");
    }

    validateQuantity(quantity, product.descricao);
   
    try {
        const idMovement = await registerProductMovement(connection, idProduct, quantity, 'E', undefined, idOrderItem);

        return idMovement;

    } catch (error) {        
        throw translateError(error);
    }
}
