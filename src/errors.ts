import { DatabaseError } from 'pg';
export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'ValidationError';    
  }
}

export function translateError(error: unknown): Error {
  if (error instanceof DatabaseError && error.code) {
    if (error.code.startsWith('22') || error.code.startsWith('23')) {
      const message = getMessageByCodeDataBaseError(error);
      return new ValidationError(message);
    } else {      
      return error;
    }
  }  
  return error instanceof Error ? error : new Error('Erro desconhecido');
}

export function getMessageByCodeDataBaseError(error: unknown): string {
  const code = (error as { code?: string }).code;
  
  switch (code) {
    case '23505':
      return 'Erro: Informação duplicada.';
    case '23503':
      return 'Erro: Informação já usada, com dependência.';
    case '23502': 
      return 'Erro: informação obrigatória não informada.';
    case '23514':
      return 'Erro: Valor não atende à regra definida.';
    case '22001':
      return 'Erro: Valor excede o tamanho máximo permitido.';
    case '42P01':
      return 'Erro: Tabela não encontrada.';
    case '42601':
      return 'Erro: Erro de sintaxe na instrução SQL.';
    case '42703':
      return 'Erro: Coluna informada não existe na tabela.';
    case '42883':
      return 'Erro: Função não existe ou os tipos dos parâmetros passados não correspondem.';
    case '42501':
      return 'Erro: Usuário sem permissão no banco de dados.';
    case '42P07':
      return 'Erro: Tentativa de criar uma tabela que já existe.';
    case '42701':
      return 'Erro: Tentativa de adicionar uma coluna com nome já existente na tabela.';
    case '42804':
      return 'Erro: Incompatibilidade de tipos de dados (ex.: comparar texto com inteiro sem conversão).';
    case '22P02':
      return "Erro: Formato de entrada inválido para o tipo esperado (ex.: 'abc' em coluna INTEGER ou UUID).";
    case '22003':
      return 'Erro: Número maior ou menor do que o suportado pelo tipo numérico.';
    case '22007':
      return 'Erro: Formato de data ou hora inválido.';
    case '22008':
      return 'Erro: Data ou hora fora do intervalo válido (ex.: mês 13 ou dia 32).';
    case '22012':
      return 'Erro: Tentativa de dividir um número por zero.';
    case '40P01':
      return 'Erro: Duas ou mais transações ficaram bloqueadas aguardando recursos uma da outra.';
    case '40001':
      return 'Erro: Falha de serialização por conflito simultâneo (exige repetir a transação).';
    case '25P02':
      return 'Erro: Comando executado dentro de uma transação que já falhou e precisa de ROLLBACK.';
    case '08001':
      return 'Erro: Falha ao tentar abrir conexão com o servidor PostgreSQL.';
    case '08006':
      return 'Erro: Conexão perdida ou encerrada inesperadamente durante o uso.';
    case '53300':
      return 'Erro: Limite máximo de conexões simultâneas (max_connections) atingido.';
    case '57014':
      return 'Erro: Consulta cancelada pelo usuário ou por estouro de tempo (statement_timeout).';
    case '55P03':
      return 'Erro: Não foi possível obter bloqueio (LOCK) no tempo limite (lock_timeout ou NOWAIT).';
    default:
      return `Erro interno desconhecido`;
  }
}

export function showError(error: unknown, context: string): void {
    if (error instanceof ValidationError) {
        console.log(error.message);
    } else {
        console.error(`${context}:`, error);
    }
}
