import { pool } from './database';
import { findClienteById } from './clients';

async function main() {
    console.log('******************************************************');
    // testando conexão com o banco de dados
    try {
        const connection = await pool.connect();       
        console.log('Conexão com o banco de dados estabelecida com sucesso!');
        connection.release();
    } catch (error) {
        console.error('Erro ao conectar ao banco de dados:', error);
    }
    console.log('******************************************************');    

    //consultando um cliente pelo ID
    let logCliente = 'Cliente não encontrado';
    const cliente = await findClienteById(1);
    if (cliente) {
        logCliente = `Cliente encontrado: ${JSON.stringify(cliente)}`;
    }
    console.log('******************************************************');
    console.log('Localizando cliente com ID 1...');
    console.log(logCliente);
    console.log('******************************************************');
}

main().catch(console.error);