import { LineCharacter } from './constants';
import { pool } from './database';
import { 
    findClienteById, 
    listClients
 } from './clients';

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


async function main() {

    await connectToDatabase();

    await findClient();

    await listAllClients();

}

main().catch(console.error);