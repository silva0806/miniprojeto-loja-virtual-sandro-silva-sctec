import { PoolClient } from "pg";
import { pool } from "../database";
import { LineCharacter } from "../constants";
import { createProduct, findProductById, Product, updateProduct } from "../products";
import { cancelOrder, createOrder } from "../orders";
import { showError, ValidationError } from "../errors";
import { NewOrder, NewPurchase, OrderItem, PurchaseItem, tpOrderStatus } from "../types";
import { findPersonByDocument } from "../people";
import { createItemPurchase, createPurchase } from "../purchases";

async function countOrder(): Promise<number | undefined> {
    let connection: PoolClient | undefined;

    try {
        connection = await pool.connect();
        const result = await connection.query<{ qtd: number }>(
            `select count(*)::integer as qtd from pedidos`,
            []
        );

        return result.rows[0]?.qtd;
    } finally {
        connection?.release();
    }
}

async function getOrderStatus(idOrder: number): Promise<string | undefined> {
    let connection: PoolClient | undefined;

    try {
        connection = await pool.connect();
        const result = await connection.query<{ status: string }>(
            `select status 
            from pedidos
            where id_pedidos = $1`,
            [idOrder]
        );

        return result.rows[0]?.status;
    } finally {
        connection?.release();
    }
}

async function countMovement(idOrder: number): Promise<number | undefined> {
    let connection: PoolClient | undefined;
    try {
        connection = await pool.connect();

        const result = await connection.query<{ movementQtd: number }>(
            `select count(mp.id_pedidos_itens)::integer as "movementQtd"
                from pedidos_itens pi1
                join movimentosprodutos mp on mp.id_pedidos_itens = pi1.id_pedidos_itens
                where pi1.id_pedidos = $1`,
            [idOrder]);

        return result.rows[0]?.movementQtd;

    } finally {
        connection?.release();
    }

}

async function testRefusedOrder(title: string, order: NewOrder, expectedMessage?: string) {
    console.log(LineCharacter);
    console.log(title);
    console.log(LineCharacter);
    const before = await countOrder();
    let refused = false;

    let productItem1Before: Product | undefined;

    if (order.itens[0]) {
        productItem1Before = await findProductById(order.itens[0].idProduto);
    }

    try {
        await createOrder(order);
    } catch (error) {
        showError(error, 'Erro no pedido');

        // só é recusa do pedido se for erro de negócio (ValidationError) e,
        // quando informada, com a mensagem esperada; erro de banco/infra não conta
        if (error instanceof ValidationError) {
            refused = !expectedMessage || error.message.includes(expectedMessage);
        }
    }
    const after = await countOrder();

    let estoqueIgual = true;

    if (refused) {
        if (order.itens[0] && productItem1Before) {
            const productItem1After = await findProductById(order.itens[0].idProduto);
            if (productItem1Before && productItem1After) {
                estoqueIgual = (productItem1Before.estoque === productItem1After.estoque);
            }
        }
    }

    console.log(refused && before === after && estoqueIgual
        ? `Ok: ${title}`
        : `Falhou: ${title}`);
}

async function testRefusedCancel(title: string, idOrder: number, productIds: number[], expectedMessage?: string) {
    
    console.log(LineCharacter);
    console.log(title);
    console.log(LineCharacter);

    const movementQtdBefore = await countMovement(idOrder);

    let productsBefore: Product[] = [];

    for (const item of productIds) {
        const product = await findProductById(item);
        if (product) {
            productsBefore.push(product);
        }
    }

    const orderStatusBefore = await getOrderStatus(idOrder);

    let refused = false;

    try {
        await cancelOrder(idOrder);
    } catch (error) {
        showError(error, 'Erro no cancelamento');

        // só é recusa do pedido se for erro de negócio (ValidationError) e,
        // quando informada, com a mensagem esperada; erro de banco/infra não conta
        if (error instanceof ValidationError) {
            refused = !expectedMessage || error.message.includes(expectedMessage);
        }
    }

    const orderStatusCanceled = await getOrderStatus(idOrder);

    const movementQtdAfter = await countMovement(idOrder);

    let productsStockOk = true;
    for (const item of productsBefore) {
        const product = await findProductById(item.id);
        if (product?.estoque !== item.estoque) {
            productsStockOk = false;
        }
    }

    console.log(LineCharacter);
    console.log(`Validando cancelamento do pedido: ${idOrder}`);
    if (orderStatusCanceled === orderStatusBefore
        && refused
        && movementQtdAfter === movementQtdBefore
        && productsStockOk
    ) {
        console.log(`Ok: ${title}`);
    } else {
        console.log(`Falhou: ${title}`);
    }
    console.log(LineCharacter);
}

export async function testOrders() {
    const canceled: tpOrderStatus = 'Cancelado';

    let idOrder: number | undefined;
    let newProductId1: number | undefined;
    let newProductId2: number | undefined;
    let connection: PoolClient | undefined;
    let itemPurchase1: PurchaseItem | undefined;
    let itemPurchase2: PurchaseItem | undefined;
    let idPurchase: number | undefined;

    try {

        console.log(LineCharacter);
        console.log(`Requisitos Pedidos`);
        console.log(LineCharacter);

        const cliente = await findPersonByDocument('12345678000100');

        const newProduct1 = {
            descricao: 'Produto Teste Order 1 ' + Date.now().toString(),
            preco: 11.99
        };

        newProductId1 = await createProduct(newProduct1);

        let logProduct = 'Produto não encontrado';
        let product = await findProductById(newProductId1);
        if (product) {
            logProduct = `Produto criado: ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`;

            itemPurchase1 = createItemPurchase(product.id, 100, 2.85);

        }

        console.log(logProduct);
        console.log(LineCharacter);

        const newProduct2 = {
            descricao: 'Produto Teste Order 2 ' + Date.now().toString(),
            preco: 21.99
        };

        newProductId2 = await createProduct(newProduct2);

        logProduct = 'Produto não encontrado';
        product = await findProductById(newProductId2);
        if (product) {
            logProduct = `Produto criado: ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`;

            itemPurchase2 = createItemPurchase(product.id, 100, 3.85);
        }

        if (itemPurchase1 && itemPurchase2 && cliente) {
            const purchase: NewPurchase = {
                idPessoa: cliente.id,
                itens: []
            }
            purchase.itens.push(itemPurchase1);
            purchase.itens.push(itemPurchase2);

            idPurchase = await createPurchase(purchase);

        }

        console.log(logProduct);
        console.log(LineCharacter);

        const itemOrder1: OrderItem = {
            idProduto: newProductId1,
            quantidade: 10
        };

        const itemOrder2: OrderItem = {
            idProduto: newProductId2,
            quantidade: 5,
        };

        if (!cliente) {
            throw new Error('Cliente de teste não encontrado no seed');
        }

        const order: NewOrder = {
            idPessoa: cliente.id,
            itens: []
        }
        order.itens.push(itemOrder1);
        order.itens.push(itemOrder2);

        idOrder = await createOrder(order);

        console.log(LineCharacter);
        console.log(`Pedido lançado`);
        console.log(LineCharacter);

        try {
            connection = await pool.connect();
            const countProducts = await connection.query(`select count(*)::integer as qtd 
                from movimentosprodutos
                where id_pedidos_itens is not null 
                and tipo = 'S'
                and id_produtos = any($1)`,
                [[newProductId1, newProductId2]]);

            console.log(LineCharacter);
            if (countProducts.rows[0].qtd === 2) {
                console.log(`Movimento Ok`);
            } else {
                console.log(`Movimento falhou`);
            }
            console.log(LineCharacter);
        } finally {
            connection?.release();
        }

        product = await findProductById(newProductId1);
        if (product) {
            console.log(LineCharacter);
            console.log(`ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`);
            if (product.estoque === 90) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);
        }

        product = await findProductById(newProductId2);
        if (product) {
            console.log(LineCharacter);
            console.log(`ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`);
            if (product.estoque === 95) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);
        }

        try {
            connection = await pool.connect();

            // status inicial do pedido
            const expectedStatus: tpOrderStatus = 'Pendente';
            const statusOrder = await connection.query<{ status: string }>(
                `select status from pedidos where id_pedidos = $1`,
                [idOrder]);

            console.log(LineCharacter);
            console.log(`Status do pedido: ${statusOrder.rows[0]?.status}`);
            if (statusOrder.rows[0]?.status === expectedStatus) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);

            // preço do item gravado = preço do produto no momento do pedido
            const priceItems = await connection.query<{ id_produtos: number, preco_unitario: number }>(
                `select id_produtos::integer as id_produtos, preco_unitario::float8 as preco_unitario
                from pedidos_itens
                where id_pedidos = $1`,
                [idOrder]);

            const priceItem1 = priceItems.rows.find(r => r.id_produtos === newProductId1)?.preco_unitario;
            const priceItem2 = priceItems.rows.find(r => r.id_produtos === newProductId2)?.preco_unitario;

            console.log(LineCharacter);
            console.log(`Preço dos itens: ${priceItem1} e ${priceItem2}`);
            if (priceItem1 === newProduct1.preco && priceItem2 === newProduct2.preco) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);

            // alterando o preço do produto 1: o item do pedido deve manter o preço antigo
            await updateProduct({ id: newProductId1, descricao: newProduct1.descricao, preco: 99.99 });

            const priceItemAfter = await connection.query<{ preco_unitario: number }>(
                `select preco_unitario::float8 as preco_unitario
                from pedidos_itens
                where id_pedidos = $1 and id_produtos = $2`,
                [idOrder, newProductId1]);

            console.log(LineCharacter);
            console.log(`Preço do produto alterado para 99.99, preço no item do pedido: ${priceItemAfter.rows[0]?.preco_unitario}`);
            if (priceItemAfter.rows[0]?.preco_unitario === newProduct1.preco) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);
        } finally {
            connection?.release();
        }

        const countOrderExists = await countOrder();
        console.log(LineCharacter);
        console.log(`Total de pedidos ${countOrderExists}`);
        console.log(LineCharacter);

        console.log(LineCharacter);
        console.log(`Teste de cancelamento de pedidos`);
        console.log(LineCharacter);
        console.log(LineCharacter);
        console.log(`Teste de cancelamento de pedido NÃO CANCELADO`);
        console.log(LineCharacter);
        await cancelOrder(idOrder);

        console.log(LineCharacter);
        const statusOrder = await getOrderStatus(idOrder);
        if (statusOrder === canceled) {
            console.log(`Cancelamento Ok`);
        } else {
            console.log(`Cancelamento Falhou`);
        }
        console.log(LineCharacter);


        try {
            connection = await pool.connect();

            const movement = await connection.query<{ movementQtd: number, tpMovement: string }>(
                `select mp.tipo as "tpMovement", count(mp.id_pedidos_itens)::integer as "movementQtd"
                from pedidos_itens pi1
                join movimentosprodutos mp on mp.id_pedidos_itens = pi1.id_pedidos_itens
                where pi1.id_pedidos = $1
                group by mp.tipo`,
                [idOrder]);

            let reversalQtd = 0;
            let exitQtd = 0;

            for (const item of movement.rows) {
                if (item.tpMovement === 'S') {
                    exitQtd += item.movementQtd;
                }
                if (item.tpMovement === 'E') {
                    reversalQtd += item.movementQtd;
                }
            }

            console.log(LineCharacter);
            console.log(`Validando movimentos do pedido`);
            console.log(LineCharacter);
            console.log(`Validando se o pedido: ${idOrder} foi cancelado`);
            if (reversalQtd === 2 && exitQtd === 2) {
                console.log(`Movimento Ok`);
            } else {
                console.log(`Movimento Falhou`);
            }
            console.log(LineCharacter);
        } finally {
            connection?.release();
        }

        product = await findProductById(newProductId1);
        if (product) {
            console.log(LineCharacter);
            console.log(`ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`);
            if (product.estoque === 100) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);
        }

        product = await findProductById(newProductId2);
        if (product) {
            console.log(LineCharacter);
            console.log(`ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`);
            if (product.estoque === 100) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);
        }

        await testRefusedCancel(`Teste de cancelamento de pedido CANCELADO`,
            idOrder,
            [newProductId1, newProductId2],
            `Pedido já cancelado`
        );

        await testRefusedCancel(`Teste de cancelamento de pedido INEXISTENTE`,
            999999,
            [newProductId1, newProductId2],
            `Pedido não encontrado`
        );

        const orderUnknowPerson: NewOrder = structuredClone(order);
        orderUnknowPerson.idPessoa = 999999;
        await testRefusedOrder(`Testando cliente inexistente: 999999`, orderUnknowPerson, 'Cliente não encontrado');

        const orderWithoutProducts: NewOrder = structuredClone(order);
        orderWithoutProducts.itens = [];
        await testRefusedOrder(`Testando lista de produtos vazia`, orderWithoutProducts, 'Nenhum item lançado');

        const orderWithProductInsufficient: NewOrder = structuredClone(order);
        const itemProductInsufficient: OrderItem = {
            idProduto: newProductId1,
            quantidade: 5000
        };

        orderWithProductInsufficient.itens.splice(0, orderWithProductInsufficient.itens.length);
        orderWithProductInsufficient.itens.push(itemOrder1);
        orderWithProductInsufficient.itens.push(itemProductInsufficient);
        orderWithProductInsufficient.itens.push(itemOrder2);
        await testRefusedOrder(`Testando com produtos com estoque insuficiente`, orderWithProductInsufficient, 'Estoque insuficiente');

        const orderWithProductUnknow: NewOrder = structuredClone(order);
        const itemProductUnknow: OrderItem = {
            idProduto: 999999,
            quantidade: 1
        };

        orderWithProductUnknow.itens.splice(0, orderWithProductUnknow.itens.length);
        orderWithProductUnknow.itens.push(itemOrder1);
        orderWithProductUnknow.itens.push(itemProductUnknow);
        orderWithProductUnknow.itens.push(itemOrder2);
        await testRefusedOrder(`Testando com produtos não encontrado 999999`, orderWithProductUnknow, 'Produto não encontrado');

        const orderWithQuantityZero: NewOrder = structuredClone(order);
        const itemQuantityZero: OrderItem = {
            idProduto: newProductId1,
            quantidade: 0
        };
        orderWithQuantityZero.itens.splice(0, orderWithQuantityZero.itens.length);
        orderWithQuantityZero.itens.push(itemOrder1);
        orderWithQuantityZero.itens.push(itemQuantityZero);
        orderWithQuantityZero.itens.push(itemOrder2);
        await testRefusedOrder(`Testando com produtos quantidade inválida: 0`, orderWithQuantityZero, 'maior que zero');

        const orderWithQuantityIncorrect: NewOrder = structuredClone(order);
        const itemWithQuantityIncorrect: OrderItem = {
            idProduto: newProductId2,
            quantidade: 1e15
        };
        orderWithQuantityIncorrect.itens.splice(0, orderWithQuantityIncorrect.itens.length);
        orderWithQuantityIncorrect.itens.push(itemOrder1);
        orderWithQuantityIncorrect.itens.push(itemWithQuantityIncorrect);
        orderWithQuantityIncorrect.itens.push(itemOrder2);
        await testRefusedOrder(`Testando rollback: quantidade incorreta: 1e15`, orderWithQuantityIncorrect, 'Número maior ou menor');

    } finally {
        try {
            connection = await pool.connect();
            await connection.query(
                `delete from movimentosprodutos where id_produtos = any($1)`,
                [[newProductId1, newProductId2]]
            );
            await connection.query(
                `delete from compras_itens where id_produtos = any($1)`,
                [[newProductId1, newProductId2]]
            );
            await connection.query(
                `delete from compras where id_compras = $1`,
                [idPurchase]
            );

            await connection.query(
                `delete from pedidos_itens where id_produtos = any($1)`,
                [[newProductId1, newProductId2]]
            );
            await connection.query(
                `delete from pedidos where id_pedidos = $1`,
                [idOrder]
            );

            await connection.query(
                `delete from produtos where id_produtos = any($1)`,
                [[newProductId1, newProductId2]]
            );

            console.log(LineCharacter);
            console.log(`Dados dos testes de pedidos deletados`);
            console.log(LineCharacter);
        } finally {
            connection?.release();
        }
    }
}
