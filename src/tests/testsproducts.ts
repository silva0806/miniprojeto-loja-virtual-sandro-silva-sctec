import { LineCharacter } from "../constants";
import { showError } from "../errors";
import { createProduct, deleteProduct, findProductById, listProducts, updateProduct } from "../products";
import { ProductData } from "../types";

async function listAllProducts() {
    try {

        const list = await listProducts();

        let productsList = LineCharacter + '\n';
        productsList += 'Listagem de Produtos' + '\n';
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

    } catch (error) {
        showError(error, 'Erro ao listar produto');
    }
}

async function findProduct(id: number) {
    try {
        //consultando um produto pelo ID
        let logProduto = 'Produto não encontrado';
        const produto = await findProductById(id);
        if (produto) {
            logProduto = `Produto encontrado: ID: ${produto.id}, Descrição: ${produto.descricao}, Preço: ${produto.preco.toFixed(2)}, Estoque: ${produto.estoque.toFixed(4)}`;
        }
        console.log(LineCharacter);
        console.log('Localizando produto com ID ' + id + '...');
        console.log(logProduto);
        console.log(LineCharacter);
    } catch (error) {
        showError(error, 'Erro ao localizar produto');
    }
}

async function createNewProduct(product: Omit<ProductData, 'id' | 'estoque'>): Promise<number | undefined> {
    try {
        const productId = await createProduct(product);

        console.log(`Produto cadastrado com sucesso! ID: ${productId}`);
        return productId;

    } catch (error) {
        showError(error, 'Erro ao cadastrar produto');
    }
}

async function updateExistingProduct(product: Omit<ProductData, 'estoque'>) {
    try {
        await updateProduct(product);

        console.log(`Produto atualizado com sucesso! ID: ${product.id}`);

    } catch (error) {
        showError(error, 'Erro ao atualizar o produto');
    }
}

async function testDeleteProduct(id: number) {
    try {
        const deleted = await deleteProduct(id);
        if (deleted) {
            console.log(`Produto com ID ${id} deletado com sucesso!`);
        }
    } catch (error) {
        showError(error, 'Erro ao deletar produto');
    }
}

export async function testProducts() {
    console.log(LineCharacter);
    console.log('Requisitos de produtos...');
    console.log(LineCharacter);

    await findProduct(1);

    await findProduct(999999);

    await listAllProducts();

    console.log(LineCharacter);
    console.log('Criando novo produto...');
    const newProduct = {
        descricao: 'Produto Teste 1 ' + Date.now().toString(),
        preco: 10.99
    };
    const idNewProduct = await createNewProduct(newProduct);

    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preco 10,50 ...');
    const newProductWithOneDecimal = {
        descricao: 'Produto Teste 2 ' + Date.now().toString(),
        preco: 10.5
    };
    const idNewProductWithOneDecimal = await createNewProduct(newProductWithOneDecimal);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preço 10,00 ...');
    const newProductIntegerPrice = {
        descricao: 'Produto Teste 3 ' + Date.now().toString(),
        preco: 10
    };
    const idNewProductIntegerPrice = await createNewProduct(newProductIntegerPrice);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - sem descrição...');
    const newProductWithoutDescription = {
        descricao: '   ',
        preco: 99.99
    };
    await createNewProduct(newProductWithoutDescription);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - duplicado...');
    const newProductDuplicate = {
        descricao: 'Bota coturno FEMININA',
        preco: 99.99
    };
    await createNewProduct(newProductDuplicate);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - descrição 100% duplicada...');
    const newProductExactDuplicate = {
        descricao: 'Bota coturno feminina',
        preco: 89.99
    };
    await createNewProduct(newProductExactDuplicate);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - descrição muito longa...');
    const newProductWidthLongDescription = {
        descricao: 'Bota coturno FEMININA0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789',
        preco: 99.99
    };
    await createNewProduct(newProductWidthLongDescription);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - espaços no início e fim da descrição...');
    const newProductSpace = {
        descricao: ' Produto Teste com espaço no início e fim da descrição ' + Date.now().toString() + ' ',
        preco: 90
    };
    const idProductWithSpace = await createNewProduct(newProductSpace);
    if (idProductWithSpace) {
        await findProduct(idProductWithSpace);
    }
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preço zerado...');
    const newProductZeroPrice = {
        descricao: 'Produto Teste preço zerado ' + Date.now().toString(),
        preco: 0
    };
    await createNewProduct(newProductZeroPrice);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preço negativo...');
    const newProductNegativePrice = {
        descricao: 'Produto Teste Negativo ' + Date.now().toString(),
        preco: -10
    };
    await createNewProduct(newProductNegativePrice);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preço com mais de 2 casas decimais...');
    const newProductDecimalsPrice = {
        descricao: 'Produto Teste 2 casas decimais ' + Date.now().toString(),
        preco: 10.999
    };
    await createNewProduct(newProductDecimalsPrice);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preço NaN...');
    const newProductNaNPrice = {
        descricao: 'Produto Teste NaN ' + Date.now().toString(),
        preco: NaN
    };
    await createNewProduct(newProductNaNPrice);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preço Infinity...');
    const newProductInfinityPrice = {
        descricao: 'Produto Teste Infinity ' + Date.now().toString(),
        preco: 1 / 0
    };
    await createNewProduct(newProductInfinityPrice);
    console.log(LineCharacter);

    await listAllProducts();

    if (idNewProduct) {
        console.log('Atualizando preço 135.80 para o produto ' + idNewProduct + '...');
        console.log(JSON.stringify(await findProductById(idNewProduct)));
        const updProductPrice = {
            id: idNewProduct,
            descricao: newProduct.descricao,
            preco: 135.80
        };
        await updateExistingProduct(updProductPrice);
        console.log(JSON.stringify(await findProductById(idNewProduct)));
        console.log(LineCharacter);

        console.log('Atualizando descricao vazia para o produto ' + idNewProduct + '...');
        console.log(JSON.stringify(await findProductById(idNewProduct)));
        const updProductEmptyDescription = {
            id: idNewProduct,
            descricao: '  ',
            preco: 1.80
        };
        await updateExistingProduct(updProductEmptyDescription);
        console.log(JSON.stringify(await findProductById(idNewProduct)));
        console.log(LineCharacter);

        console.log('Atualizando preço zerado para o produto ' + idNewProduct + '...');
        console.log(JSON.stringify(await findProductById(idNewProduct)));
        const updProductPriceZero = {
            id: idNewProduct,
            descricao: newProduct.descricao,
            preco: 0
        };
        await updateExistingProduct(updProductPriceZero);
        console.log(JSON.stringify(await findProductById(idNewProduct)));
        console.log(LineCharacter);


        // atualiza dados de um produto
        const productOk = {
            id: idNewProduct,
            descricao: 'Produto atualizado ' + Date.now().toString(),
            preco: 66.34
        };

        console.log(LineCharacter);
        console.log('Atualizando produto ' + productOk.id + '...');
        console.log(JSON.stringify(productOk));
        await updateExistingProduct(productOk);
        console.log(LineCharacter);
    }

    // Atualizar produto com descrição que já existe
    console.log(LineCharacter);

    if (idNewProduct) {
        console.log('Atualizando produto ' + idNewProduct + ' com descrição ' + newProductWithOneDecimal.descricao + '...');
        const updProductDescriptionDuplicate = {
            id: idNewProduct,
            descricao: newProductWithOneDecimal.descricao,
            preco: 89.99
        };
        await updateExistingProduct(updProductDescriptionDuplicate);
        console.log(LineCharacter);
    }

    console.log(LineCharacter);
    console.log('Atualizando produto inexistente 999999...');
    const updProductNotExists = {
        id: 999999,
        descricao: 'Produto inexistente',
        preco: 13.54
    };
    await updateExistingProduct(updProductNotExists);
    console.log(LineCharacter);

    await listAllProducts();

    if (idProductWithSpace) {
        console.log(LineCharacter);
        console.log('Teste Excluindo produto id ' + idProductWithSpace + '...');
        console.log(JSON.stringify(await findProductById(idProductWithSpace)));
        await testDeleteProduct(idProductWithSpace);
        if (!await findProductById(idProductWithSpace)) {
            console.log('Produto ' + idProductWithSpace + ' não encontrado');
        }
        console.log(LineCharacter);
    }

    console.log(LineCharacter);
    console.log('Teste Excluindo produto com movimento, id ' + 2 + '...');
    await testDeleteProduct(2);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log(`Teste deletar produto inexistente com ID 999999`);
    await testDeleteProduct(999999);
    console.log(LineCharacter);

    await listAllProducts();

    console.log(`Excluindo os produtos criados para teste`);
    if (idNewProduct) {
        await testDeleteProduct(idNewProduct);
    }
    if (idNewProductWithOneDecimal) {
        await testDeleteProduct(idNewProductWithOneDecimal);
    }
    if (idNewProductIntegerPrice) {
        await testDeleteProduct(idNewProductIntegerPrice);
    }

    await listAllProducts();
}
