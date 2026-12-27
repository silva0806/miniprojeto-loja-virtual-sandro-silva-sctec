import { withTransaction } from "./database";
import { translateError, ValidationError } from "./errors";
import { registerEntryMovement, validateQuantity } from "./inventory";
import { findPersonById } from "./people";
import { findProductById, validatePrice } from "./products";
import { NewPurchase, PurchaseItem } from "./types";

export async function validatePurchase(purchase: NewPurchase): Promise<void> {
    if (!await findPersonById(purchase.idPessoa)) {
        throw new ValidationError(`Fornecedor não encontrado: ${purchase.idPessoa}`, "idPessoa");
    }

    if (!purchase.itens || purchase.itens.length < 1) {
        throw new ValidationError(`Nenhum item lançado`, "itens");
    }

    for (const item of purchase.itens) {

        const product = await findProductById(item.idProduto);

        if (!product) {
            throw new ValidationError(`Produto não encontrado: ${item.idProduto}`, "idProduto");
        }

        validateQuantity(item.quantidade, product.descricao);

        validatePrice(item.precoUnitario, product.descricao, 'preço de custo');
    }
}

export async function createPurchase(purchase: NewPurchase): Promise<number> {

    await validatePurchase(purchase);

    try {
        return await withTransaction(async (c) => {

            const newPurchase = await c.query<{ id: number }>(
                `INSERT INTO compras (data, id_pessoas) VALUES (now(), $1) RETURNING id_compras::integer as id`,
                [purchase.idPessoa]
            );
            if (!newPurchase.rows[0]) {
                throw new ValidationError('Erro ao cadastrar compra');
            }

            const idPurchase = newPurchase.rows[0].id;

            for (const item of purchase.itens) {

                const newItem = await c.query<{ id: number }>(
                    `INSERT INTO compras_itens (id_compras, id_produtos, quantidade, preco_unitario) 
                VALUES ($1, $2, $3, $4) RETURNING id_compras_itens::integer as id`,
                    [idPurchase, item.idProduto, item.quantidade, item.precoUnitario]
                );
                if (!newItem.rows[0]) {
                    throw new ValidationError('Erro ao cadastrar item da compra: ' + item.idProduto);
                }

                const idItem = newItem.rows[0].id;

                await registerEntryMovement(c, item.idProduto, item.quantidade, idItem);
            }

            return idPurchase;
        });
    } catch (error) {
        throw translateError(error);
    }
}

export function createItemPurchase(idProduct: number, quantity: number, unitaryPrice: number): PurchaseItem {
    const itemPurchase: PurchaseItem = {
        idProduto: idProduct,
        quantidade: quantity,
        precoUnitario: unitaryPrice
    };
    return itemPurchase;
}
