import { LineCharacter } from './constants';
import {
    Person
    , ProductData
} from './types';
import { PoolClient } from 'pg';
import { pool } from './database';
import {
    ValidationError
    , translateError
} from './errors';
import {
    findPersonById,
    listPeople,
    createPerson,
    updatePerson,
    deletePerson
} from './people';
import {
    createProduct,
    updateProduct,
    deleteProduct,
    findProductById,
    listProducts
} from './products';
import { withTransaction } from './database';
import {
    registerExitMovement
    , registerEntryMovement
} from './inventory';


function showError(error: unknown, context: string): void {
    if (error instanceof ValidationError) {
        console.log(error.message);
    } else {
        console.error(`${context}:`, error);
    }
}

async function connectToDatabase() {
    console.log(LineCharacter);
    // testando conexão com o banco de dados
    try {
        const connection = await pool.connect();
        console.log('Conexão com o banco de dados estabelecida com sucesso!');
        connection.release();
    } catch (error) {
        showError(error, 'Erro ao conectar ao banco de dados');
    }
    console.log(LineCharacter);
}

async function findPerson() {
    try {
        //consultando um person pelo ID
        let logPerson = 'person não encontrado';
        const person = await findPersonById(1);
        if (person) {
            logPerson = `Pessoa encontrada: ${JSON.stringify(person)}`;
        }
        console.log(LineCharacter);
        console.log('Localizando pessoa com ID 1...');
        console.log(logPerson);
        console.log(LineCharacter);
    } catch (error) {
        showError(error, 'Erro ao localizar pessoa');
    }
}

async function listAllPerson() {
    try {
        //listando pessoas        
        const list = await listPeople();
        let peopleList = LineCharacter + '\n';
        peopleList += 'Listagem de pessoas' + '\n';
        peopleList += LineCharacter + '\n';
        peopleList += 'ID     | Nome                                               | documento         | email' + '\n';
        peopleList += LineCharacter + '\n';
        for (const person of list) {
            peopleList +=
                `${person.id.toString().padStart(6)} | ${person.nome.padEnd(50)} | ${person.documento.padEnd(14)} | ${person.email.padEnd(50)}`
                + '\n';
        }
        peopleList += LineCharacter;

        console.log(peopleList);

    } catch (error) {
        showError(error, 'Erro ao listar pessoas');
    }
}

async function createNewPerson(person: Omit<Person, 'id'>): Promise<number | undefined> {
    try {
        const personId = await createPerson(person);

        console.log(`Pessoa cadastrada com sucesso! ID: ${personId}`);
        return personId;

    } catch (error) {
        showError(error, 'Erro ao cadastrar pessoa');
    }
}

async function updateExistingPerson(person: Person) {
    try {
        await updatePerson(person);

        console.log(`Pessoa atualizada com sucesso! ID: ${person.id}`);

    } catch (error) {
        showError(error, 'Erro ao atualizar pessoa');
    }
}

async function testdeletePerson(id: number) {
    try {
        const deleted = await deletePerson(id);
        if (deleted) {
            console.log(`Pessoa com ID ${id} deletada com sucesso!`);
        }
    } catch (error) {
        showError(error, 'Erro ao deletar pessoa');
    }
}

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

async function printDataProduct(idNewProduct: number) {
    const product = await findProductById(idNewProduct);

    if (product) {
        console.log(`${product.id.toString().padStart(6)} | ${product.descricao.padEnd(50)} | ${product.preco.toFixed(2).padStart(10)} | ${product.estoque.toFixed(4).padStart(8)}`);
    }

}

async function countProductMovement(connection: PoolClient, id: number) {

    console.log(LineCharacter);
    console.log(`Contando as movimentações para o produto ${id}`);

    try {
        //const connection = await pool.connect();
        const result = await connection.query<{ qtd_movement: number }>(
            `select count(id_movimentoprodutos) as qtd_movement from movimentosprodutos where id_produtos = $1 `,
            [id]
        );

        if (!result.rows[0]) {
            console.log(`Nenhuma movimentação para o produto ${id}`);
        } else {
            console.log(`Movimentações para o produto ${id}: ${result.rows[0].qtd_movement}`);
        }

    } catch (error) {
        throw translateError(error);
    }
    console.log(LineCharacter);
}

async function testsMovement(idNewProduct: number | undefined): Promise<void> {

    console.log(LineCharacter);
    console.log('Requisitos de movimentação...');
    console.log(LineCharacter);

    if (idNewProduct) {

        await printDataProduct(idNewProduct);

        try {

            await withTransaction(async (c) => {
                await countProductMovement(c, idNewProduct);
                console.log(LineCharacter);
                console.log('Somando 25 unidades do produto ' + idNewProduct + '...');

                await registerEntryMovement(c, idNewProduct, 25);

                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);

                await countProductMovement(c, idNewProduct);
            }
            );

            await printDataProduct(idNewProduct);

            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando 10 unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, 10);

                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);

                await countProductMovement(c, idNewProduct);
            }
            );

            await printDataProduct(idNewProduct);

        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando 30 unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, 30);
                await countProductMovement(c, idNewProduct);
                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);
                await countProductMovement(c, idNewProduct);
            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        await withTransaction(async (c) => {
            await countProductMovement(c, idNewProduct);
        });

        await printDataProduct(idNewProduct);


        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando 0 unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, 0);
                await countProductMovement(c, idNewProduct);
                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);
                await countProductMovement(c, idNewProduct);
            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        await withTransaction(async (c) => {
            await countProductMovement(c, idNewProduct);
        });

        await printDataProduct(idNewProduct);

        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando -5 unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, -5);
                await countProductMovement(c, idNewProduct);
                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);
                await countProductMovement(c, idNewProduct);
            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        await withTransaction(async (c) => {
            await countProductMovement(c, idNewProduct);
        });

        await printDataProduct(idNewProduct);

        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando NaN unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, NaN);
                await countProductMovement(c, idNewProduct);
                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);
                await countProductMovement(c, idNewProduct);
            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        await withTransaction(async (c) => {
            await countProductMovement(c, idNewProduct);
        });

        await printDataProduct(idNewProduct);

        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando Infinity unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, Infinity);
                await countProductMovement(c, idNewProduct);
                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);
                await countProductMovement(c, idNewProduct);
            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        await withTransaction(async (c) => {
            await countProductMovement(c, idNewProduct);
        });

        await printDataProduct(idNewProduct);

        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando (5 casas) 1.23456 unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, 1.23456);
                await countProductMovement(c, idNewProduct);
                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);
                await countProductMovement(c, idNewProduct);
            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        await withTransaction(async (c) => {
            await countProductMovement(c, idNewProduct);
        });

        await printDataProduct(idNewProduct);

        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando 30 unidades do produto 999999 (inexistente)...');

                await registerExitMovement(c, 999999, 30);
                await countProductMovement(c, 999999);
                console.log('Movimentação realizada com sucesso!');
                console.log(LineCharacter);
                await countProductMovement(c, 999999);
            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        try {
            await withTransaction(async (c) => {
                console.log(LineCharacter);
                console.log('Baixando 3 unidades do produto ' + idNewProduct + '...');

                await registerExitMovement(c, idNewProduct, 3);
                await countProductMovement(c, idNewProduct);
                console.log('Movimentação realizada (será desfeita)!');

                throw new Error('Falha forçada');

            }
            );
        } catch (error) {
            showError(error, 'Erro ao movimentar produto');
        }

        await printDataProduct(idNewProduct);

        await withTransaction(async (c) => {
            await countProductMovement(c, idNewProduct);
        });

        await printDataProduct(idNewProduct);


        await withTransaction(async (c) => {
            try {
                const result = await c.query(
                    `delete from movimentosprodutos WHERE id_produtos = $1`,
                    [idNewProduct]
                );
                //return result.rows[0]?.estoque;
            } catch (error) {
                throw translateError(error);
            }
        });
    }
}

async function main() {

    await connectToDatabase();

    console.log(LineCharacter);
    console.log('Requisitos de pessoas...');
    console.log(LineCharacter);

    await findPerson();

    let dateTimeNow = Date.now().toString();
    let documento = dateTimeNow.slice(-11);
    let nome = 'Pessoa ' + documento;
    const email = 'pessoa.' + documento + '@example.com';

    const newPerson = {
        nome: nome,
        email: email,
        documento: documento
    };
    const newPersonId = await createNewPerson(newPerson);

    // criando um novo person
    dateTimeNow = Date.now().toString();
    documento = dateTimeNow.slice(-11);
    nome = 'Pessoa ' + documento;
    const emailError = 'pessoa.' + documento + 'example.com'; // Proposital email errado para testar a validação de email

    const newPersonError = {
        nome: nome,
        email: emailError,
        documento: documento
    };
    await createNewPerson(newPersonError);

    await listAllPerson();

    // criando um novo person CNPJ    
    documento = Date.now().toString().padStart(14, '0');
    nome = 'Pessoa CNPJ ' + documento;
    let emailPersonCnpj = 'pessoa.' + documento + '@example.com';

    const newPersonCnpj = {
        nome: nome,
        email: emailPersonCnpj,
        documento: documento
    };
    const newPersonCnpjId = await createNewPerson(newPersonCnpj);

    await listAllPerson();
   
    let newPersonCnpjInvalid;
    // criando um novo person CNPJ com documento inválido   
    for (let i = 0; i < 5; i++) {
        switch (i) {
            case 0:
                documento = '1234567890a';
                break;
            case 1:
                documento = '1234567890';
                break;
            case 2:
                documento = '123456789012';
                break;
            case 3:
                documento = '123.456.789-01';
                break;
            case 4:
                documento = '';
                break;
        }
        
        nome = 'Pessoa CNPJ ' + documento;
        emailPersonCnpj = 'pessoa.' + i + '@example.com';

        newPersonCnpjInvalid = {
            nome: nome,
            email: emailPersonCnpj,
            documento: documento
        };
        await createNewPerson(newPersonCnpjInvalid);
    }
    await listAllPerson();    

    // Teste cadastro duplicado
    newPersonCnpj.email = Date.now().toString().padStart(14, '0') + '@exemple.com';
    await createNewPerson(newPersonCnpj);

    await listAllPerson();

    // atualiza person    
    if (newPersonId) {
        const personOk = {
            id: newPersonId,
            nome: newPerson.nome + Date.now().toString(),
            email: newPerson.email,
            documento: '99999999999'
        };
        await updateExistingPerson(personOk);

        personOk.id = 22;
        personOk.documento = '123';

        await updateExistingPerson(personOk);

        const personError = {
            id: newPersonId,
            nome: newPerson.nome + Date.now().toString(),
            email: 'thiago.ramos@example.com', // email de outro person
            documento: '99999999999'
        };

        await updateExistingPerson(personError);
    }

    await listAllPerson();

    console.log(LineCharacter);
    console.log(`Teste deletar pessoa com ID ${newPersonId}`);
    if (newPersonId) {
        await testdeletePerson(newPersonId);
    }
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log(`Teste deletar pessoa CNPJ com ID ${newPersonCnpjId}`);
    if (newPersonCnpjId) {
        await testdeletePerson(newPersonCnpjId);
    }
    console.log(LineCharacter);

    console.log(`Teste deletar pessoa com ID 1, com pedidos associados`);
    await testdeletePerson(1);
    console.log(LineCharacter);   

    console.log(`Teste deletar pessoa inexistente com ID 999999`);
    await testdeletePerson(999999);
    console.log(LineCharacter);

    await listAllPerson();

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

    if (idNewProduct) {
        await testsMovement(idNewProduct);
    }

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

main().catch(console.error);
