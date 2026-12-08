import { ProductData } from './types';

export class Product implements ProductData {
    readonly id: number;
    descricao: string;
    preco: number;    
    constructor(
        id: number,
        descricao: string,
        preco: number,
        private _estoque: number
    ) {
        this.id = id;
        this.descricao = descricao;
        this.preco = preco;        
    }
    get estoque(): number {
        return this._estoque;
    }

}