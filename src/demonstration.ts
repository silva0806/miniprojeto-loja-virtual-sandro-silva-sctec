import { LineCharacter } from './constants';
import { showError } from './errors';
import { cancelOrder
    , createOrder } from './orders';
import { createPayment } from './payments';
import { createPerson
    , findPersonByDocument } from './people';
import { createProduct
    , findProductById } from './products';
import { createItemPurchase, createPurchase } from './purchases';
import { pendingPaymentOrders
    , printOrders
    , productWithOutStock
    , productWithStock
    , soldProducts
    , sumOrderWithValue } from './reports';

async function step(title: string, action: () => Promise<void>) {
    console.log(LineCharacter);
    console.log(title);
    console.log(LineCharacter);
    try {
        await action();
    } catch (error) {
        showError(error, title);
    }
}

async function printStock(idProduct: number) {
    const product = await findProductById(idProduct);
    if (!product) {
        console.log(`Produto ${idProduct} não encontrado`);
        return;
    }
    console.log(`${product.descricao}: estoque ${product.estoque.toFixed(4)}`);
}

async function expectRefusal(description: string, action: () => Promise<unknown>) {
    console.log(description);
    try {
        await action();
        console.log('ATENÇÃO: deveria ter sido recusado');
    } catch (error) {
        showError(error, description);
    }
}

export async function runDemonstration() {

    // Sufixo por execução: e-mail, documento e descrição de produto são únicos
    const run = Date.now().toString().slice(-10);

    // Ids compartilhados entre os passos (declarados aqui, fora dos step)
    let idCustomer: number | undefined;
    let idRice: number | undefined;
    let idBeans: number | undefined;
    let idOrder: number | undefined;

    const priceRice = 10.50;
    const priceBeans = 7.25;
    const orderRiceQty = 5;
    const orderBeansQty = 2;
    const orderTotal = orderRiceQty * priceRice + orderBeansQty * priceBeans; // 67.00

    await step('1. Cadastro de cliente e produtos', async () => {
        idCustomer = await createPerson({
            nome: `Cliente Demonstração ${run}`,
            email: `cliente.${run}@example.com`,
            documento: `9${run}`
        });
        console.log(`Cliente cadastrado com id ${idCustomer}`);

        idRice = await createProduct({ descricao: `Arroz Demonstração ${run}`, preco: priceRice });
        console.log(`Produto cadastrado com id ${idRice}`);

        idBeans = await createProduct({ descricao: `Feijão Demonstração ${run}`, preco: priceBeans });
        console.log(`Produto cadastrado com id ${idBeans}`);
    });

    await step('2. Entrada de estoque (compra)', async () => {
        if (!idRice || !idBeans) return;

        const supplier = await findPersonByDocument('12345678000100');

        if (!supplier) {
            console.log('Fornecedor de demonstração não encontrado. Execute o seed.');
            return;
        }

        const idPurchase = await createPurchase({
            idPessoa: supplier.id,
            itens: [
                createItemPurchase(idRice, 20, 6.30),
                createItemPurchase(idBeans, 10, 4.35)
            ]
        });
        console.log(`Compra registrada com id ${idPurchase} do fornecedor "${supplier.nome}"`);

        await printStock(idRice);
        await printStock(idBeans);
    });

    await step('3. Pedido com baixa de estoque', async () => {
        if (!idCustomer || !idRice || !idBeans) return;

        console.log('Estoque antes do pedido:');
        await printStock(idRice);
        await printStock(idBeans);

        idOrder = await createOrder({
            idPessoa: idCustomer,
            itens: [
                { idProduto: idRice, quantidade: orderRiceQty },
                { idProduto: idBeans, quantidade: orderBeansQty }
            ]
        });
        console.log(`Pedido ${idOrder} criado com status Pendente. Total: ${orderTotal.toFixed(2)}`);

        console.log('Estoque depois do pedido:');
        await printStock(idRice);
        await printStock(idBeans);
    });

    await step('4. Pedido recusado por estoque insuficiente', async () => {
        if (!idCustomer || !idBeans) return;

        const refusedBeansQty = 50;

        console.log('Estoque antes da tentativa:');
        await printStock(idBeans);
        console.log(`Tentando pedir ${refusedBeansQty} de feijão...`);

        try {
            await createOrder({
                idPessoa: idCustomer,
                itens: [{ idProduto: idBeans, quantidade: refusedBeansQty }]
            });
            console.log('ATENÇÃO: o pedido deveria ter sido recusado');
        } catch (error) {
            showError(error, 'Pedido recusado');
        }

        console.log('Estoque depois da tentativa (deve estar inalterado):');
        await printStock(idBeans);
    });

    await step('5. Cancelamento com devolução ao estoque', async () => {
        if (!idCustomer || !idRice) return;

        console.log('Estoque antes do pedido:');
        await printStock(idRice);

        const idOrderToCancel = await createOrder({
            idPessoa: idCustomer,
            itens: [{ idProduto: idRice, quantidade: 3 }]
        });
        console.log(`Pedido ${idOrderToCancel} criado para o cancelamento (3 de arroz)`);
        console.log('Estoque depois do pedido:');
        await printStock(idRice);

        await cancelOrder(idOrderToCancel);
        console.log(`Pedido ${idOrderToCancel} cancelado`);
        console.log('Estoque depois do cancelamento (deve voltar ao valor anterior ao pedido):');
        await printStock(idRice);

        await printOrders(1);
    });

    await step('6. Pagamento de pedido', async () => {
        if (!idOrder) return;

        const idPayment = await createPayment({
            idPedido: idOrder,
            forma: 'PIX',
            valor: orderTotal
        });
        console.log(`Pagamento ${idPayment} registrado para o pedido ${idOrder}: PIX, valor ${orderTotal.toFixed(2)}`);
    });

    await step('7. Outros erros tratados', async () => {
        // Erro 2: cancelar um pedido que não existe
        await expectRefusal('Cancelando um pedido inexistente...', () => cancelOrder(999999999));

        if (!idOrder) return;
        const paidOrder = idOrder;

        // Erro 3: pagar de novo um pedido que já foi pago
        await expectRefusal(`Pagando novamente o pedido ${paidOrder}...`, () =>
            createPayment({ idPedido: paidOrder, forma: 'PIX', valor: orderTotal })
        );

        if (!idCustomer || !idRice) return;
        const customer = idCustomer;
        const rice = idRice;

        // Erro 4: pagar um valor diferente do total do pedido
        const unpaidOrder = await createOrder({
            idPessoa: customer,
            itens: [{ idProduto: rice, quantidade: 2 }]
        });
        console.log(`Pedido ${unpaidOrder} criado sem pagamento (2 de arroz, total 21.00)`);

        await expectRefusal(`Pagando 10.00 no pedido ${unpaidOrder}...`, () =>
            createPayment({ idPedido: unpaidOrder, forma: 'Boleto', valor: 10.00 })
        );
    });

    await step('8. Relatórios', async () => {
        await productWithStock();
        await productWithOutStock();
        await sumOrderWithValue();
        await soldProducts();
        await pendingPaymentOrders();
        await printOrders(5);
    });
}
