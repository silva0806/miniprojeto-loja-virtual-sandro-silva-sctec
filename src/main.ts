import { pool } from './database';

async function main() {
    // testando conexão com o banco de dados
    try {
        const connection = await pool.connect();
        console.log('Conexão com o banco de dados estabelecida com sucesso!');
        connection.release();
    } catch (error) {
        console.error('Erro ao conectar ao banco de dados:', error);
    }
}

main().catch(console.error);