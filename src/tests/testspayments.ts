import { PoolClient } from "pg";
import { LineCharacter } from "../constants";
import { findPersonByDocument } from "../people";
import { createProduct, findProductById } from "../products";
import { createItemPurchase, createPurchase } from "../purchases";
import { NewOrder, NewPayment, NewPurchase, OrderItem, PurchaseItem } from "../types";
import { cancelOrder, createOrder } from "../orders";
import { pool } from "../database";
import { createPayment } from "../payments";
import { showError, ValidationError } from "../errors";

async function countPayment(): Promise<number | undefined> {
    let connection: PoolClient | undefined;

    try {
        connection = await pool.connect();
        const result = await connection.query<{ qtd: number }>(
            `select count(*)::integer as qtd from pagamentos`,
            []
        );

        return result.rows[0]?.qtd;
    } finally {
        connection?.release();
    }
}

async function testRefusedPayment(title: string, payment: NewPayment, expectedMessage?: string) {
    console.log(LineCharacter);
    console.log(title);
    console.log(LineCharacter);
    const before = await countPayment();
    let refused = false;
    
    try {
        await createPayment(payment);
    } catch (error) {
        showError(error, 'Erro no pagamento');

        // só é recusa do pagamento se for erro de negócio (ValidationError) e,
        // quando informada, com a mensagem esperada; erro de banco/infra não conta
        if (error instanceof ValidationError) {
            refused = !expectedMessage || error.message.includes(expectedMessage);
        }
    }
    const after = await countPayment();

    console.log(refused && before === after 
        ? `Ok: ${title}` 
        : `Falhou: ${title}`);
}

export async function testPayments() {
    
    let idOrder: number | undefined;
    let idOrderCanceled: number | undefined;
    let newProductId1: number | undefined;
    let newProductId2: number | undefined;
    let connection: PoolClient | undefined;
    let itemPurchase1: PurchaseItem | undefined;
    let itemPurchase2: PurchaseItem | undefined;
    let idPurchase: number | undefined;

    try {

        console.log(LineCharacter);
        console.log(`Requisitos Pagamentos`);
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
        console.log(`Pedido lançado: ${idOrder}, total esperado: 229.85`);
        console.log(LineCharacter);

        // pedido cancelado, para testar o pagamento de pedido cancelado: 1 x 11.99
        const orderToCancel: NewOrder = {
            idPessoa: cliente.id,
            itens: [{ idProduto: newProductId1, quantidade: 1 }]
        }

        idOrderCanceled = await createOrder(orderToCancel);
        await cancelOrder(idOrderCanceled);

        console.log(LineCharacter);
        console.log(`Pedido lançado e cancelado: ${idOrderCanceled}`);
        console.log(LineCharacter);

        const countPaymentBefore = await countPayment();
        console.log(LineCharacter);
        console.log(`Total de pagamentos ${countPaymentBefore}`);
        console.log(LineCharacter);

        const payment: NewPayment = {
            idPedido: idOrder,
            forma: 'PIX',
            valor: 229.85
        };

        const paymentLess: NewPayment = structuredClone(payment);
        paymentLess.valor = 229.84;
        await testRefusedPayment(`Testando valor menor que o total do pedido: 229.84`, paymentLess, 'diferente do total');

        const paymentMore: NewPayment = structuredClone(payment);
        paymentMore.valor = 229.86;
        await testRefusedPayment(`Testando valor maior que o total do pedido: 229.86`, paymentMore, 'diferente do total');

        const paymentMethodInvalid: NewPayment = structuredClone(payment);
        paymentMethodInvalid.forma = 'Dinheiro';
        await testRefusedPayment(`Testando forma de pagamento inválida: Dinheiro`, paymentMethodInvalid, 'Forma de pagamento inválida');

        const paymentValueZero: NewPayment = structuredClone(payment);
        paymentValueZero.valor = 0;
        await testRefusedPayment(`Testando valor inválido: 0`, paymentValueZero, 'maior que zero');

        const paymentValueNegative: NewPayment = structuredClone(payment);
        paymentValueNegative.valor = -229.85;
        await testRefusedPayment(`Testando valor inválido: -229.85`, paymentValueNegative, 'maior que zero');

        const paymentValueNaN: NewPayment = structuredClone(payment);
        paymentValueNaN.valor = NaN;
        await testRefusedPayment(`Testando valor inválido: NaN`, paymentValueNaN, 'valor válido');

        const paymentValueDecimals: NewPayment = structuredClone(payment);
        paymentValueDecimals.valor = 229.855;
        await testRefusedPayment(`Testando valor com mais de 2 casas decimais: 229.855`, paymentValueDecimals, 'máximo 2 casas');

        const paymentUnknownOrder: NewPayment = structuredClone(payment);
        paymentUnknownOrder.idPedido = 999999;
        await testRefusedPayment(`Testando pedido inexistente: 999999`, paymentUnknownOrder, 'Pedido não encontrado');

        const paymentCanceledOrder: NewPayment = structuredClone(payment);
        paymentCanceledOrder.idPedido = idOrderCanceled;
        paymentCanceledOrder.valor = 11.99;
        await testRefusedPayment(`Testando pedido cancelado: ${idOrderCanceled}`, paymentCanceledOrder, 'está cancelado');

        console.log(LineCharacter);
        console.log(`Teste de pagamento do pedido: ${idOrder}`);
        console.log(LineCharacter);

        const idPayment = await createPayment(payment);

        try {
            connection = await pool.connect();
            const paymentSaved = await connection.query<{ id: number, forma: string, valor: number, hoje: boolean }>(
                `select id_pagamentos::integer as id, forma, valor::float8 as valor, (data = current_date) as hoje
                from pagamentos
                where id_pedidos = $1`,
                [idOrder]);

            console.log(LineCharacter);
            console.log(`Pagamento: ID: ${paymentSaved.rows[0]?.id}, Forma: ${paymentSaved.rows[0]?.forma}, Valor: ${paymentSaved.rows[0]?.valor}, Data de hoje: ${paymentSaved.rows[0]?.hoje}`);
            if (paymentSaved.rows.length === 1
                && paymentSaved.rows[0]?.id === idPayment
                && paymentSaved.rows[0]?.forma === payment.forma
                && paymentSaved.rows[0]?.valor === payment.valor
                && paymentSaved.rows[0]?.hoje === true
            ) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);
        } finally {
            connection?.release();
        }

        const countPaymentAfter = await countPayment();
        console.log(LineCharacter);
        console.log(`Total de pagamentos ${countPaymentAfter}`);
        if (countPaymentBefore !== undefined && countPaymentAfter === countPaymentBefore + 1) {
            console.log(`Ok`);
        } else {
            console.log(`Falhou`);
        }
        console.log(LineCharacter);

        await testRefusedPayment(`Testando segundo pagamento do mesmo pedido: ${idOrder}`, payment, 'já possui um pagamento');

    } finally {
        try {
            connection = await pool.connect();

            await connection.query(
                `delete from pagamentos where id_pedidos = any($1)`,
                [[idOrder, idOrderCanceled]]
            );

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
                `delete from pedidos where id_pedidos = any($1)`,
                [[idOrder, idOrderCanceled]]
            );

            await connection.query(
                `delete from produtos where id_produtos = any($1)`,
                [[newProductId1, newProductId2]]
            );

            console.log(LineCharacter);
            console.log(`Dados dos testes de pagamentos deletados`);
            console.log(LineCharacter);
        } finally {
            connection?.release();
        }
    }
}
