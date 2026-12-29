import { withTransaction } from "./database";
import { translateError, ValidationError } from "./errors";
import { NewPayment, tpOrderStatus, tpPaymentMethod } from "./types";

export function validatePayment(payment: NewPayment) {
    const formaBoleto: tpPaymentMethod = 'Boleto';
    const formaCartaoDeDebito: tpPaymentMethod = 'Cartão de Débito';
    const formaCartaoDeCredito: tpPaymentMethod = 'Cartão de Crédito';
    const formaPix: tpPaymentMethod = 'PIX';
    
    if  (payment.forma !== formaBoleto 
        && payment.forma !== formaCartaoDeCredito
        && payment.forma !== formaCartaoDeDebito
        && payment.forma !== formaPix
    ) {
        throw new ValidationError(`Forma de pagamento inválida: "${payment.forma}"`, "forma");
    }

    validatePaymentValue(payment.valor);
}

export function validatePaymentValue(value: number): void {
    // Para impedir entrada de valor negativo, infinito/NaN e com mais de 2 casas decimais

    if (!Number.isFinite(value)) {
        throw new ValidationError(`O valor do pagamento deve ser um valor válido`, "valor");
    }

    if (value <= 0) {
        throw new ValidationError(`O valor do pagamento deve ser maior que zero`, "valor");
    }

    if (Number(value.toFixed(2)) !== value) {
        throw new ValidationError(`O valor do pagamento deve ter no máximo 2 casas decimais`, "valor");
    }
}

export async function createPayment(payment: NewPayment): Promise<number> {
    const orderStatusCanceled: tpOrderStatus = 'Cancelado';
    validatePayment(payment);

    try {
        return await withTransaction(async (c) => {

            const orderStatus = await c.query<{ status: string }>(
                `select status 
                 from pedidos
                 where id_pedidos = $1
                 for update`,
                [payment.idPedido]
            );

            if (!orderStatus.rows[0]) {
                throw new ValidationError(`Erro ao cadastrar o pagamento. Pedido não encontrado ${payment.idPedido}`, "idPedido");
            }

            if (orderStatus.rows[0]?.status === orderStatusCanceled) {
                throw new ValidationError(`Erro ao cadastrar o pagamento. O pedido ${payment.idPedido} está cancelado`);
            }

            const payments = await c.query<{ idPayment: number | undefined }>(
                `select id_pagamentos as "idPayment"
                from pagamentos
                where id_pedidos = $1`,
                [payment.idPedido]
            );

            if (payments.rows[0]) {
                throw new ValidationError(`Erro ao cadastrar o pagamento. O pedido ${payment.idPedido} já possui um pagamento`);
            }

            const orderTotal = await c.query<{ orderTotal: number | null }>(
                `select sum(quantidade * preco_unitario)::float8 as "orderTotal"
                from pedidos_itens 
                where id_pedidos = $1
                group by id_pedidos`,
                [payment.idPedido]
            );
            
            const orderSum = orderTotal.rows[0]?.orderTotal;            

            if (!orderSum) {
                throw new ValidationError(`Erro ao cadastrar o pagamento. Não encontrado valor do pedido`);
            }            

            if (Math.round(orderSum * 100) !== Math.round(payment.valor * 100)) {
                throw new ValidationError(`Erro ao cadastrar o pagamento. O valor pago ${payment.valor} é diferente do total do pedido ${orderTotal.rows[0]?.orderTotal}`);
            }

            const newPayment = await c.query<{ idPayment: number }>(
                `INSERT INTO pagamentos (id_pedidos, data, forma, valor) VALUES ($1, current_date, $2, $3) RETURNING id_pagamentos::integer as "idPayment"`,
                [payment.idPedido, payment.forma.trim(), payment.valor]
            );
            if (!newPayment.rows[0]) {
                throw new ValidationError('Erro ao cadastrar o pagamento');
            }

            const idPayment = newPayment.rows[0].idPayment;

            return idPayment;
        });
    } catch (error) {
        throw translateError(error);
    }
}
