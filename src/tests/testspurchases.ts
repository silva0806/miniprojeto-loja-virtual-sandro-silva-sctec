import { PoolClient } from "pg";
import { LineCharacter } from "../constants";
import { pool } from "../database";
import { findPersonByDocument } from "../people";
import { createProduct, findProductById, Product } from "../products";
import { createPurchase } from "../purchases";
import { NewPurchase, PurchaseItem } from "../types";
import { showError } from "../errors";

async function countPurchase(): Promise<number | undefined> {
    let connection: PoolClient | undefined;

    try {
        connection = await pool.connect();
        const result = await connection.query<{ qtd: number }>(
            `select count(*)::integer as qtd from compras`,
            []
        );

        return result.rows[0]?.qtd;
    } finally {
        connection?.release();
    }
}

async function testRefusedPurchase(title: string, purchase: NewPurchase) {
    console.log(LineCharacter);
    console.log(title);
    console.log(LineCharacter);
    const before = await countPurchase();
    let refused = false;

    let productItem1Before: Product | undefined;

    if (purchase.itens[0]) {
        productItem1Before = await findProductById(purchase.itens[0].idProduto);
    }

    try {
        await createPurchase(purchase);
    } catch (error) {
        refused = true;
        showError(error, 'Erro na compra');
    }
    const after = await countPurchase();

    let estoqueIgual = true;

    if (refused) {
        if (purchase.itens[0] && productItem1Before) {
            const productItem1After = await findProductById(purchase.itens[0].idProduto);
            if (productItem1Before && productItem1After) {
                estoqueIgual = (productItem1Before.estoque === productItem1After.estoque);
            }
        }
    }

    console.log(refused && before === after && estoqueIgual
        ? `Ok: ${title}`
        : `Falhou: ${title}`);
}

export async function testPurchases() {

    let idPurchase: number | undefined;
    let newProductId1: number | undefined;
    let newProductId2: number | undefined;
    let connection: PoolClient | undefined;

    try {

        console.log(LineCharacter);
        console.log(`Requisitos Compras`);
        console.log(LineCharacter);

        const newProduct1 = {
            descricao: 'Produto Teste Purchase 1 ' + Date.now().toString(),
            preco: 11.99
        };

        newProductId1 = await createProduct(newProduct1);

        let logproduct = 'Produto não encontrado';
        let product = await findProductById(newProductId1);
        if (product) {
            logproduct = `Produto criado: ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`;
        }
        console.log(logproduct);
        console.log(LineCharacter);

        const newProduct2 = {
            descricao: 'Produto Teste Purchase 2 ' + Date.now().toString(),
            preco: 21.99
        };

        newProductId2 = await createProduct(newProduct2);

        logproduct = 'Produto não encontrado';
        product = await findProductById(newProductId2);
        if (product) {
            logproduct = `Produto criado: ID: ${product.id}, Descrição: ${product.descricao}, Preço: ${product.preco.toFixed(2)}, Estoque: ${product.estoque.toFixed(4)}`;
        }
        console.log(logproduct);
        console.log(LineCharacter);

        const fornecedor = await findPersonByDocument('12345678000100');

        const itemPurchase1: PurchaseItem = {
            idProduto: newProductId1,
            quantidade: 10,
            precoUnitario: 2.85
        };

        const itemPurchase2: PurchaseItem = {
            idProduto: newProductId2,
            quantidade: 5,
            precoUnitario: 5.28
        };

        if (!fornecedor) {
            throw new Error('Fornecedor de teste não encontrado no seed');
        }

        const purchase: NewPurchase = {
            idPessoa: fornecedor.id,
            itens: []
        }
        purchase.itens.push(itemPurchase1);
        purchase.itens.push(itemPurchase2);

        idPurchase = await createPurchase(purchase);

        console.log(LineCharacter);
        console.log(`Compra lançada`);
        console.log(LineCharacter);

        try {
            connection = await pool.connect();
            const countProducts = await connection.query(`select count(*)::integer as qtd 
                from movimentosprodutos
                where id_compras_itens is not null 
                and id_pedidos_itens is null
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
            if (product.estoque === 10) {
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
            if (product.estoque === 5) {
                console.log(`Ok`);
            } else {
                console.log(`Falhou`);
            }
            console.log(LineCharacter);
        }

        const countPurchaseExists = await countPurchase();
        console.log(LineCharacter);
        console.log(`Total de compras ${countPurchaseExists}`);
        console.log(LineCharacter);

        const purchaseUnknowPerson: NewPurchase = structuredClone(purchase);
        purchaseUnknowPerson.idPessoa = 999999;
        await testRefusedPurchase(`Testando fornecedor inexistente: 999999`, purchaseUnknowPerson);

        const purchaseWithoutProducts: NewPurchase = structuredClone(purchase);
        purchaseWithoutProducts.itens = [];
        await testRefusedPurchase(`Testando lista de produtos vazia`, purchaseWithoutProducts);

        const purchaseWithProductUnknow: NewPurchase = structuredClone(purchase);
        const itemProductUnknow: PurchaseItem = {
            idProduto: 999999,
            quantidade: 1,
            precoUnitario: 8.85
        };

        purchaseWithProductUnknow.itens.splice(0, purchaseWithProductUnknow.itens.length);
        purchaseWithProductUnknow.itens.push(itemPurchase1);
        purchaseWithProductUnknow.itens.push(itemProductUnknow);
        purchaseWithProductUnknow.itens.push(itemPurchase2);
        await testRefusedPurchase(`Testando com produtos não encontrado 999999`, purchaseWithProductUnknow);

        const purchaseWithQuantityZero: NewPurchase = structuredClone(purchase);
        const itemQuantityZero: PurchaseItem = {
            idProduto: newProductId1,
            quantidade: 0,
            precoUnitario: 8.85
        };
        purchaseWithQuantityZero.itens.splice(0, purchaseWithQuantityZero.itens.length);
        purchaseWithQuantityZero.itens.push(itemPurchase1);
        purchaseWithQuantityZero.itens.push(itemQuantityZero);
        purchaseWithQuantityZero.itens.push(itemPurchase2);
        await testRefusedPurchase(`Testando com produtos quantidade inválida: 0`, purchaseWithQuantityZero);

        const purchaseWithNegativePrice: NewPurchase = structuredClone(purchase);
        const itemNegativePrice: PurchaseItem = {
            idProduto: newProductId2,
            quantidade: 10,
            precoUnitario: -37.23
        };
        purchaseWithNegativePrice.itens.splice(0, purchaseWithNegativePrice.itens.length);
        purchaseWithNegativePrice.itens.push(itemPurchase1);
        purchaseWithNegativePrice.itens.push(itemNegativePrice);
        purchaseWithNegativePrice.itens.push(itemPurchase2);
        await testRefusedPurchase(`Testando com produtos com preço de custo inválido: -37,23`, purchaseWithNegativePrice);

        const purchaseWithQuantityIncorrect: NewPurchase = structuredClone(purchase);
        const itemWithQuantityIncorrect: PurchaseItem = {
            idProduto: newProductId2,
            quantidade: 1e15,
            precoUnitario: 32.72
        };
        purchaseWithQuantityIncorrect.itens.splice(0, purchaseWithQuantityIncorrect.itens.length);
        purchaseWithQuantityIncorrect.itens.push(itemPurchase1);
        purchaseWithQuantityIncorrect.itens.push(itemWithQuantityIncorrect);
        purchaseWithQuantityIncorrect.itens.push(itemPurchase2);
        await testRefusedPurchase(`Testando rollback: quantidade incorreta: 1e15`, purchaseWithQuantityIncorrect);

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
                `delete from produtos where id_produtos = any($1)`,
                [[newProductId1, newProductId2]]
            );

            console.log(LineCharacter);
            console.log(`Dados dos testes de compras deletados`);
            console.log(LineCharacter);
        } finally {
            connection?.release();
        }
    }
}