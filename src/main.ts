import { LineCharacter } from './constants';
import { Client, ProductData } from './types';
import { pool } from './database';
import { ValidationError } from './errors';
import {
    findClienteById,
    listClients,
    createClient,
    updateClient,
    deleteClient
} from './clients';
import { 
    createProduct,
    findProductById, 
    listProducts
} from './products';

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

async function findClient() {
    try {
        //consultando um cliente pelo ID
        let logCliente = 'Cliente não encontrado';
        const cliente = await findClienteById(1);
        if (cliente) {
            logCliente = `Cliente encontrado: ${JSON.stringify(cliente)}`;
        }
        console.log(LineCharacter);
        console.log('Localizando cliente com ID 1...');
        console.log(logCliente);
        console.log(LineCharacter);
    } catch (error) {        
        showError(error, 'Erro ao localizar cliente');
    }
}

async function listAllClients() {
    try {
        //listando clientes        
        const list = await listClients();
        let clientsList = LineCharacter + '\n';
        clientsList += 'Listagem de Clientes' + '\n';
        clientsList += LineCharacter + '\n';
        clientsList += 'ID     | Nome                                               | CPF         | email' + '\n';
        clientsList += LineCharacter + '\n';
        for (const cliente of list) {
            clientsList +=
                `${cliente.id.toString().padStart(6)} | ${cliente.nome.padEnd(50)} | ${cliente.cpf} | ${cliente.email.padEnd(50)}`
                + '\n';
        }
        clientsList += LineCharacter;

        console.log(clientsList);

    } catch (error) {        
        showError(error, 'Erro ao listar cliente');
    }
}

async function createNewClient(client: Omit<Client, 'id'>): Promise<number | undefined> {
    try {
        const clientId = await createClient(client);

        console.log(`Cliente cadastrado com sucesso! ID: ${clientId}`);
        return clientId;

    } catch (error) {
        showError(error, 'Erro ao cadastrar cliente');
    }
}

async function updateExistingClient(client: Client) {
    try {
        await updateClient(client);

        console.log(`Cliente atualizado com sucesso! ID: ${client.id}`);

    } catch (error) {
        showError(error, 'Erro ao atualizar cliente');
    }
}

async function testDeleteClient(id: number) {
    try {
        const deleted = await deleteClient(id);
        if (deleted) {
            console.log(`Cliente com ID ${id} deletado com sucesso!`);
        }
    } catch (error) {
        showError(error, 'Erro ao deletar cliente');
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


async function main() {

    await connectToDatabase();

    console.log(LineCharacter);
    console.log('Requisitos de clientes...');
    console.log(LineCharacter);

    await findClient();
    
    let dateTimeNow = Date.now().toString();
    let cpf = dateTimeNow.slice(-11);
    let nome = 'Cliente ' + cpf;
    const email = 'Cliente.' + cpf + '@example.com';

    const newClient = {
        nome: nome,
        email: email,
        cpf: cpf
    };
    const newClientid = await createNewClient(newClient);

    // criando um novo cliente
    dateTimeNow = Date.now().toString();
    cpf = dateTimeNow.slice(-11);
    nome = 'Cliente ' + cpf;
    const emailError = 'Cliente.' + cpf + 'example.com'; // Proposital email errado para testar a validação de email

    const newClientError = {
        nome: nome,
        email: emailError,
        cpf: cpf
    };
    await createNewClient(newClientError);

    await listAllClients();

    // criando um novo cliente
    const clientOk = {
        id: 1,
        nome: 'Marcelo Vieira ' + Date.now().toString(),
        email: 'marcelo.vieira@example.com',
        cpf: '99999999999'
    };
    await updateExistingClient(clientOk);

    const clientError = {
        id: 1,
        nome: 'Marcelo Vieira ' + Date.now().toString(),
        email: 'thiago.ramos@example.com', // email de outro cliente
        cpf: '99999999999'
    };

    await updateExistingClient(clientError);

    await listAllClients();

    console.log(LineCharacter);
    console.log(`Teste deletar cliente com ID ${newClientid}`);
    if (newClientid) {
        await testDeleteClient(newClientid);
    }
    console.log(LineCharacter);

    console.log(`Teste deletar cliente com ID 1, com pedidos associados`);
    await testDeleteClient(1);
    console.log(LineCharacter);

    console.log(`Teste deletar cliente inexistente com ID 999999`);
    await testDeleteClient(999999);
    console.log(LineCharacter);

    await listAllClients();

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
    await createNewProduct(newProduct);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preco 10,50 ...');    
    const newProductWithOneDecimal = {
        descricao: 'Produto Teste 2 ' + Date.now().toString(),
        preco: 10.5
    };
    await createNewProduct(newProductWithOneDecimal);
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto - preço 10,00 ...');    
    const newProductIntegerPrice = {
        descricao: 'Produto Teste 3 ' + Date.now().toString(),
        preco: 10
    };
    await createNewProduct(newProductIntegerPrice);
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
    
}

main().catch(console.error);
