import { ValidationError } from "./errors";
import { validateQuantity } from "./inventory";
import { findPersonById } from "./people";
import { findProductById } from "./products";
import { NewOrder } from "./types";

export async function validateOrder(order: NewOrder): Promise<void> {
    if (!await findPersonById(order.idPessoa)) {
        throw new ValidationError(`Cliente não encontrado: ${order.idPessoa}`, "idPessoa");
    }

    if (!order.itens || order.itens.length < 1) {
        throw new ValidationError(`Nenhum item lançado`, "itens");
    }

    for (const item of order.itens) {

        const product = await findProductById(item.idProduto);

        if (!product) {
            throw new ValidationError(`Produto não encontrado: ${item.idProduto}`, "idProduto");
        }

        validateQuantity(item.quantidade, product.descricao);
    }
}
