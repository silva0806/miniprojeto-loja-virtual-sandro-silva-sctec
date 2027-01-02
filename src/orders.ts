import { PoolClient } from "pg";
import { pool, withTransaction } from "./database";
import { translateError, ValidationError } from "./errors";
import { registerExitMovement, registerReversalMovement, validateQuantity } from "./inventory";
import { findPersonById } from "./people";
import { findProductById } from "./products";
import { NewOrder, OrderItemsList, OrderList, tpOrderStatus } from "./types";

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

                const queryProduct = await c.query<{ preco: string }>(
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

export async function cancelOrder(idOrder: number): Promise<void> {
    const canceled: tpOrderStatus = 'Cancelado';
    try {
        await withTransaction(async (c) => {
            const order = await c.query<{ id: number, status: string }>(
                `select id_pedidos::integer as id, status
                from pedidos
                where id_pedidos = $1
                for update`,
                [idOrder]
            );
            if (!order.rows[0]) {
                throw new ValidationError('Não foi possível cancelar. Pedido não encontrado: ' + idOrder);
            }

            if (order.rows[0].status === canceled) {
                throw new ValidationError('Não foi possível cancelar. Pedido já cancelado: ' + idOrder);
            }

            const orderItems = await c.query<{ idOrderItems: number, idProduct: number, quantity: number }>(
                `select id_pedidos_itens::integer as "idOrderItems"
                , id_produtos::integer as "idProduct"
                , quantidade::float8 as "quantity"
                from pedidos_itens
                where id_pedidos = $1`,
                [idOrder]
            );

            if (!orderItems.rows[0]) {
                throw new ValidationError('Não foi possível cancelar. Nenhum item encontrado para pedido: ' + idOrder);
            }

            for (const item of orderItems.rows) {
                await registerReversalMovement(c, item.idProduct, item.quantity, item.idOrderItems);
            }

            const canceledOrder = await c.query<{ status: string }>(
                `update pedidos set status = $1
                where id_pedidos = $2
                RETURNING status`,
                [canceled, idOrder]
            );

            if (!canceledOrder.rows[0]) {
                throw new ValidationError('Não foi possível cancelar. Pedido não encontrado: ' + idOrder);
            }

        });

    } catch (error) {
        throw translateError(error);
    }
}


export async function listOrders(limit?: number): Promise<OrderList[]> {
    if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
        throw new ValidationError('Limite inválido: ' + limit, 'limit');
    }

    let connection: PoolClient | undefined;
    const queryOrders =
        `select pe.id_pedidos::integer as id, p.nome, pe.data, pe.status
         from pedidos pe
         inner join pessoas p on p.id_pessoas = pe.id_pessoas
         order by pe.data desc, pe.id_pedidos desc
         limit $1`;

    const queryOrderItems =
        `select pi.id_pedidos::integer as "idPedido",
         pi.id_produtos::integer as "idProduto",
         pr.descricao,
         pi.quantidade::float8 as quantidade,
         pi.preco_unitario::float8 as "precoUnitario",
         (pi.quantidade * pi.preco_unitario)::float8 as valor
         from pedidos_itens pi
         inner join produtos pr on pr.id_produtos = pi.id_produtos
         where pi.id_pedidos = any($1)
         order by pi.id_pedidos_itens`;

    try {
        connection = await pool.connect();
        const orders = await connection.query<{ id: number, nome: string, data: Date, status: tpOrderStatus }>(
            queryOrders, [limit ?? null]
        );

        if (orders.rows.length === 0) {
            return [];
        }

        const orderItems = await connection.query<OrderItemsList & { idPedido: number }>(
            queryOrderItems, [orders.rows.map(order => order.id)]
        );

        const itemsByOrder = new Map<number, OrderItemsList[]>();
        for (const row of orderItems.rows) {
            const { idPedido, ...item } = row;
            const items = itemsByOrder.get(idPedido) ?? [];
            items.push(item);
            itemsByOrder.set(idPedido, items);
        }

        return orders.rows.map(order => {
            const itens = itemsByOrder.get(order.id) ?? [];
            const totalCents = itens.reduce((sum, item) => sum + Math.round(item.valor * 100), 0);
            return { ...order, itens, valor: totalCents / 100 };
        });

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}
