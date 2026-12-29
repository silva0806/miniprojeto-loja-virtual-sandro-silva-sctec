import { LineCharacter } from './constants';
import { pool } from './database';
import { showError } from './errors';
import { testMovement } from './tests/testsmovement';
import { testOrders } from './tests/testsorders';
import { testPayments } from './tests/testspayments';
import { testPeople } from './tests/testspeople';
import { testProducts } from './tests/testsproducts';
import { testPurchases } from './tests/testspurchases';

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

async function main() {

    await connectToDatabase();

    await testPeople();

    await testProducts();

    await testMovement();

    await testPurchases();

    await testOrders();

    await testPayments();
}

main().catch(console.error);
