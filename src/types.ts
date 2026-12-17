export type tpMovement = 'E' | 'S';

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
};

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

