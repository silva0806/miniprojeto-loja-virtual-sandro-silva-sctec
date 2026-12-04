import { LineCharacter } from './constants';
import { Client } from './types';
import { pool } from './database';
import {
    findClienteById,
    listClients,
    createClient,
    updateClient,
    deleteClient
} from './clients';
import { ValidationError } from './errors';

async function connectToDatabase() {
    console.log(LineCharacter);
    // testando conexão com o banco de dados
    try {
        const connection = await pool.connect();
        console.log('Conexão com o banco de dados estabelecida com sucesso!');
        connection.release();
    } catch (error) {
        console.error('Erro ao conectar ao banco de dados:', error);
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
        console.error('Erro ao localizar cliente:', error);
    }
}

async function listAllClients() {
    try {
        //listando clientes        
        const list = await listClients();
        let clientsList = LineCharacter + '\n';
        clientsList += 'Listagem de Clientes' + '\n';
        clientsList += LineCharacter + '\n';
        clientsList += 'ID | Nome             | CPF           | email' + '\n';
        clientsList += LineCharacter + '\n';
        for (const cliente of list) {
            clientsList +=
                `${cliente.id} | ${cliente.nome.padEnd(16)} | ${cliente.cpf} | ${cliente.email}`
                + '\n';
        }
        clientsList += LineCharacter;

        console.log(clientsList);

    } catch (error) {
        console.error('Erro ao listar cliente:', error);
    }
}

async function createNewClient(client: Omit<Client, 'id'>): Promise<number | undefined> {
    try {
        const clientId = await createClient(client);

        console.log(`Cliente cadastrado com sucesso! ID: ${clientId}`);
        return clientId;

    } catch (error) {
        console.error('Erro ao cadastrar cliente:', error);
    }

}

async function updateExistingClient(client: Client) {
    try {
        await updateClient(client);

        console.log(`Cliente atualizado com sucesso! ID: ${client.id}`);

    } catch (error) {
        if (error instanceof ValidationError) {
            console.log(error.message);
        } else {
            console.error('Erro ao atualizar cliente:', error);
        }
    }
}

async function testDeleteClient(id: number) {
    try {
        const deleted = await deleteClient(id);
        if (deleted) {
            console.log(`Cliente com ID ${id} deletado com sucesso!`);
        }
    } catch (error) {
        if (error instanceof ValidationError) {
            console.log(error.message);
        } else {
            console.error('Erro ao deletar cliente:', error);
        }
    }
}

async function main() {

    await connectToDatabase();

    await findClient();

    // criando um novo cliente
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

}

main().catch(console.error);