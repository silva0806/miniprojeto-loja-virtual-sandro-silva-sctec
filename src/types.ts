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
}
