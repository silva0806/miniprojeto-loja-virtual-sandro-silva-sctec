import { PoolClient } from "pg";
import { LineCharacter } from "../constants";
import { withTransaction } from "../database";
import {
    translateError
    , showError
} from "../errors";
import {
    registerEntryMovement
    , registerExitMovement
} from "../inventory";
import {
    findProductById
    , createProduct
    , deleteProduct
} from "../products";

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

export async function testMovement() {

    console.log(LineCharacter);
    console.log('Requisitos de movimentação...');
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log('Criando novo produto...');
    const newProduct = {
        descricao: 'Produto Teste 1 ' + Date.now().toString(),
        preco: 10.99
    };
    const idNewProduct = await createProduct(newProduct);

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
                await c.query(
                    `delete from movimentosprodutos WHERE id_produtos = $1`,
                    [idNewProduct]
                );
                //return result.rows[0]?.estoque;
            } catch (error) {
                throw translateError(error);
            }
        });

        await deleteProduct(idNewProduct);
        console.log(`Produto teste ${idNewProduct} excluído`);            
        
        console.log(LineCharacter);
    }
}
