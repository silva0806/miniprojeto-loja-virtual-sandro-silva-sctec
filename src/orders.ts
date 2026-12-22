import { withTransaction } from "./database";
import { translateError, ValidationError } from "./errors";
import { registerExitMovement, validateQuantity } from "./inventory";
import { findPersonById } from "./people";
import { findProductById } from "./products";
import { NewOrder } from "./types";

export async function validateOrder(order: NewOrder): Promise<void> {
    if (!await findPersonById(order.idPessoa)) {
        throw new ValidationError(`Cliente não encontrado: ${order.idPessoa}`, "idPessoa");
    }

    if (!order.itens || order.itens.length < 1) {
        throw new ValidationError(`Nenhum item lançado`, "itens");
    }

    for (const item of order.itens) {

        const product = await findProductById(item.idProduto);

        if (!product) {
            throw new ValidationError(`Produto não encontrado: ${item.idProduto}`, "idProduto");
        }

        validateQuantity(item.quantidade, product.descricao);
    }
}

export async function createOrder(order: NewOrder): Promise<number> {

    await validateOrder(order);

    try {
        return await withTransaction(async (c) => {

            const newOrder = await c.query<{ id: number }>(
                `INSERT INTO pedidos (data, id_pessoas, status) VALUES (now(), $1, $2) RETURNING id_pedidos::integer as id`,
                [order.idPessoa, 'Pendente']
            );
            if (!newOrder.rows[0]) {
                throw new ValidationError('Erro ao cadastrar o pedido');
            }

            const idOrder = newOrder.rows[0].id;

            for (const item of order.itens) {

                const queryProduct = await c.query<{preco: string}>(
                    `select preco from produtos where id_produtos = $1`, [item.idProduto]
                );

                if (!queryProduct.rows[0]) {
                    throw new ValidationError(`Produto código ${item.idProduto} não encontrado`, `idProduto`);
                }

                const newItem = await c.query<{ id: number }>(
                    `INSERT INTO pedidos_itens (id_pedidos, id_produtos, quantidade, preco_unitario) 
                VALUES ($1, $2, $3, $4) RETURNING id_pedidos_itens::integer as id`,
                    [idOrder, item.idProduto, item.quantidade, queryProduct.rows[0].preco]
                );
                if (!newItem.rows[0]) {
                    throw new ValidationError('Erro ao cadastrar item do pedido: ' + item.idProduto);
                }

                const idItem = newItem.rows[0].id;

                await registerExitMovement(c, item.idProduto, item.quantidade, idItem);
            }

            return idOrder;
        });
    } catch (error) {
        throw translateError(error);
    }
}
