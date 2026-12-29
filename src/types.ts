export type tpMovement = 'E' | 'S';

export type tpPaymentMethod = 'Boleto' | 'Cartão de Débito' | 'Cartão de Crédito' | 'PIX';

export type Person = {
    id: number;
    nome: string;
    email: string;
    documento: string;
};

export interface ProductData {
    id: number;
    descricao: string;
    preco: number;
    estoque: number;
}

export type PurchaseItem = {
    idProduto: number;
    quantidade: number;
    precoUnitario: number;
};

export type NewPurchase = {
    idPessoa: number;
    itens: PurchaseItem[];
};

export type Purchase = NewPurchase & { id: number; data: Date };

export type tpOrderStatus = 'Entregue' | 'Pendente' | 'Cancelado';

export interface OrderItem {
    idProduto: number;
    quantidade: number;
}

export interface NewOrder {
    idPessoa: number;
    itens: OrderItem[];
}

export interface NewPayment {
    idPedido: number;
    forma: string;
    valor: number;
}
