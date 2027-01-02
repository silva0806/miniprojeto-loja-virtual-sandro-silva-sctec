import { PoolClient } from "pg";
import { pool } from "./database";
import { showError, translateError } from "./errors";
import { listOrders } from "./orders";
import { Product, ProductRow, toProduct } from "./products";
import { LineCharacter } from "./constants";
import { PendingPaymentRow, SoldProductRow, SumOrderRow, tpOrderStatus } from "./types";

const canceled: tpOrderStatus = 'Cancelado';

export async function listProductWithStock(): Promise<Product[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<ProductRow>(
            `select id_produtos::integer as id, descricao, preco, estoque
            from produtos
            where estoque > 0
            order by descricao`,
            []
        );

        return result.rows.map(toProduct);

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

export async function listProductWithoutStock(): Promise<Product[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<ProductRow>(
            `select id_produtos::integer as id, descricao, preco, estoque
            from produtos
            where estoque = 0
            order by descricao`,
            []
        );

        return result.rows.map(toProduct);

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

function printProducts(title: string, list: Product[]): void {
    let productsList = LineCharacter + '\n';
    productsList += title + '\n';
    productsList += LineCharacter + '\n';
    productsList += 'ID     | Descrição                                          | Preço      | estoque  ' + '\n';
    productsList += LineCharacter + '\n';
    for (const produto of list) {
        productsList +=
            `${produto.id.toString().padStart(6)} | ${produto.descricao.padEnd(50)} | ${produto.preco.toFixed(2).padStart(10)} | ${produto.estoque.toFixed(4).padStart(8)}`
            + '\n';
    }
    productsList += LineCharacter;

    console.log(productsList);
}

export async function productWithStock() {
    try {
        const list = await listProductWithStock();
        printProducts('Listagem de Produtos com Estoque', list);

    } catch (error) {
        showError(error, 'Erro ao listar produtos com estoque');
    }
}

export async function productWithOutStock() {
    try {
        const list = await listProductWithoutStock();
        printProducts('Listagem de Produtos sem Estoque', list);

    } catch (error) {
        showError(error, 'Erro ao listar produtos sem estoque');
    }
}

type SumOrderDbRow = {
    id: number;
    nome: string;
    pedidos: number;
    valor: number;
};

export async function listSumOrderWithValue(): Promise<SumOrderRow[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<SumOrderDbRow>(
            `select p.id_pessoas::integer as id, p.nome,
                count(distinct pe.id_pedidos)::integer as pedidos,
                coalesce(sum(pi.quantidade * pi.preco_unitario), 0)::float8 as valor
            from pessoas p
            left join pedidos pe on pe.id_pessoas = p.id_pessoas and pe.status <> $1
            left join pedidos_itens pi on pi.id_pedidos = pe.id_pedidos
            group by p.id_pessoas, p.nome
            having count(distinct pe.id_pedidos) > 0
            order by valor desc, p.nome`,
            [canceled]
        );

        return result.rows;

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

export async function sumOrderWithValue() {
    try {
        const list = await listSumOrderWithValue();

        let ordersList = LineCharacter + '\n';
        ordersList += 'Total de Pedidos e Valor Gasto por Cliente (sem cancelados)' + '\n';
        ordersList += LineCharacter + '\n';
        ordersList += 'ID     | Cliente                                            | Pedidos  | Valor gasto  ' + '\n';
        ordersList += LineCharacter + '\n';
        for (const cliente of list) {
            ordersList +=
                `${cliente.id.toString().padStart(6)} | ${cliente.nome.padEnd(50)} | ${cliente.pedidos.toString().padStart(8)} | ${cliente.valor.toFixed(2).padStart(12)}`
                + '\n';
        }
        ordersList += LineCharacter;

        console.log(ordersList);

    } catch (error) {
        showError(error, 'Erro ao listar total de pedidos por cliente');
    }
}

export async function listSoldProducts(): Promise<SoldProductRow[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<SoldProductRow>(
            `select p.id_produtos::integer as id, p.descricao,
                coalesce(sum(v.quantidade), 0)::float8 as quantidade
            from produtos p
            left join (
                select pi.id_produtos, pi.quantidade
                from pedidos_itens pi
                inner join pedidos pe on pe.id_pedidos = pi.id_pedidos
                where pe.status <> $1
            ) v on v.id_produtos = p.id_produtos
            group by p.id_produtos, p.descricao
            order by quantidade desc, p.descricao`,
            [canceled]
        );

        return result.rows;

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

export async function soldProducts() {
    try {
        const list = await listSoldProducts();

        let productsList = LineCharacter + '\n';
        productsList += 'Quantidade Vendida por Produto (sem cancelados)' + '\n';
        productsList += LineCharacter + '\n';
        productsList += 'ID     | Descrição                                          | Qtd vendida  ' + '\n';
        productsList += LineCharacter + '\n';
        for (const produto of list) {
            productsList +=
                `${produto.id.toString().padStart(6)} | ${produto.descricao.padEnd(50)} | ${produto.quantidade.toFixed(4).padStart(12)}`
                + '\n';
        }
        productsList += LineCharacter;

        console.log(productsList);

    } catch (error) {
        showError(error, 'Erro ao listar quantidade vendida por produto');
    }
}

export async function listPendingPaymentOrders(): Promise<PendingPaymentRow[]> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();
        const result = await connection.query<PendingPaymentRow>(
            `select pe.id_pedidos::integer as id, p.nome, pe.data, pe.status,
                sum(pi.quantidade * pi.preco_unitario)::float8 as valor
            from pedidos pe
            inner join pessoas p on p.id_pessoas = pe.id_pessoas
            inner join pedidos_itens pi on pi.id_pedidos = pe.id_pedidos
            left join pagamentos pg on pg.id_pedidos = pe.id_pedidos
            where pg.id_pagamentos is null and pe.status <> $1
            group by pe.id_pedidos, p.nome, pe.data, pe.status
            order by pe.data, pe.id_pedidos`,
            [canceled]
        );

        return result.rows;

    } catch (error) {
        throw translateError(error);
    } finally {
        connection?.release();
    }
}

export async function pendingPaymentOrders() {
    try {
        const list = await listPendingPaymentOrders();

        let ordersList = LineCharacter + '\n';
        ordersList += 'Pedidos Pendentes de Pagamento' + '\n';
        ordersList += LineCharacter + '\n';
        ordersList += 'ID     | Cliente                                            | Data       | Status     | Valor        ' + '\n';
        ordersList += LineCharacter + '\n';
        for (const pedido of list) {
            ordersList +=
                `${pedido.id.toString().padStart(6)} | ${pedido.nome.padEnd(50)} | ${pedido.data.toLocaleDateString('pt-BR')} | ${pedido.status.padEnd(10)} | ${pedido.valor.toFixed(2).padStart(12)}`
                + '\n';
        }
        ordersList += LineCharacter;

        console.log(ordersList);

    } catch (error) {
        showError(error, 'Erro ao listar pedidos pendentes de pagamento');
    }
}

export async function printOrders(limit?: number) {
    try {
        const list = await listOrders(limit);

        let ordersList = LineCharacter + '\n';
        ordersList += 'Listagem de Pedidos' + '\n';
        ordersList += LineCharacter + '\n';
        ordersList += 'ID     | Cliente                        | Data       | Status     | Total        ' + '\n';
        ordersList += '    Quantidade | Produto                                    | Preço unit. | Valor        ' + '\n';
        ordersList += LineCharacter + '\n';
        for (const pedido of list) {
            ordersList +=
                `${pedido.id.toString().padStart(6)} | ${pedido.nome.slice(0, 30).padEnd(30)} | ${pedido.data.toLocaleDateString('pt-BR')} | ${pedido.status.padEnd(10)} | ${pedido.valor.toFixed(2).padStart(12)}`
                + '\n';
            for (const item of pedido.itens) {
                ordersList +=
                    `    ${item.quantidade.toFixed(4).padStart(10)} | ${item.descricao.slice(0, 42).padEnd(42)} | ${item.precoUnitario.toFixed(2).padStart(11)} | ${item.valor.toFixed(2).padStart(12)}`
                    + '\n';
            }
            ordersList += '-'.repeat(LineCharacter.length) + '\n';
        }
        ordersList += LineCharacter;

        console.log(ordersList);

    } catch (error) {
        showError(error, 'Erro ao listar pedidos');
    }
}
