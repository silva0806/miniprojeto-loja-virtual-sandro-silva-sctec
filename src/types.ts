export type tpMovement = 'E' | 'S';

export type Client = {
    id: number;
    nome: string;
    email: string;
    cpf: string;
};

export interface ProductData {
    id: number;
    descricao: string;
    preco: number;
    estoque: number;
}
