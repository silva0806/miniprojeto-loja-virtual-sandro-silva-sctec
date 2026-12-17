# miniprojeto-loja-virtual-sandro-silva-sctec

Miniprojeto de uma loja virtual com cadastro de clientes, cadastro de produtos, controle de estoque, pedidos e pagamentos

# Autor

- Sandro Luis da Silva
- Curso Desenvolvedor Backend Node Turma 5
- SENAI SC

# Objetivo

Desenvolver uma aplicação capaz de:
- gerenciar clientes, produtos, estoque, pedidos e pagamentos;
- persistir informações em um banco de dados PostgreSQL;
- aplicar regras de negócio durante as operações do sistema, como o controle de estoque;
- realizar consultas relacionais utilizando SQL;
- gerar relatórios a partir dos dados armazenados;
- dividir o código em arquivos por responsabilidade, promovendo modularização;
- utilizar recursos da linguagem TypeScript, programação orientada a objetos e programação assíncrona;
- documentar a instalação, execução e utilização da aplicação no arquivo README.md

# Instalação

Utilizando o terminal foi executado, nessa ordem, os comando a seguir.
- Criação da pasta do projeto:
mkdir miniprojeto-loja-virtual-sandro-silva-sctec && cd miniprojeto-loja-virtual-sandro-silva-sctec
- Inicialização do projeto:
miniprojeto-loja-virtual-sandro-silva-sctec
- Instalado o TypeScript localmente no projeto:
npm install -D typescript @types/node
- Gerado o arquivo de configuração tsconfig.json:
npx tsc --init
- Criado as pasta src e dist
- Editado arquivo tsconfig.json e descomentado as linhas "rootDir": "./src" e "outDir": "./dist", alterar "verbatimModuleSyntax": false
- Banco de dados instalar com o psql, a partir da pasta do projeto:
psql -U postgres -d postgres -P pager=off -v ON_ERROR_STOP=1 -f database/schema.sql
- Há databasse/seed.sql, com dados para popular o banco. Execute o executando o comando:
psql -U postgres -d lojavirtual -P pager=off -v ON_ERROR_STOP=1 -f database/seed.sql
- pacotes do postgres, executar
npm install pg 
npm install dotenv
npm install -D @types/pg
- pacote debug, instale
npm install -D tsx

## Modelagem: tabela de pessoas

Além dos requisitos do documento do trabalho, o projeto inclui o cadastro de compras (entrada de produtos no estoque a partir de fornecedores). Por isso a tabela `clientes` foi substituída pela tabela `pessoas`, que guarda quem se relaciona com a loja, seja como cliente (compra da loja, em `pedidos`) ou como fornecedor (vende para a loja, em `compras`).

- A mesma pessoa pode ser cliente e fornecedor, sem duplicar o cadastro. Por isso não há campo de papel (cliente/fornecedor) nem `tipo_pessoa`: o papel é definido pela tabela que referencia a pessoa.
- O campo `cpf varchar(11)` passou a ser `documento varchar(14)`, guardado só com os dígitos, sem máscara. Com 11 dígitos é CPF e com 14 é CNPJ, validado no código da aplicação.
- `pedidos` e `compras` apontam para `pessoas` por chave estrangeira.
- A mudança foi feita em um PR próprio, antes de pedidos e compras, para que o restante do sistema já nasça usando a nova estrutura.

## Modelagem: compras

- O que é a compra: entrada de produtos no estoque a partir de um fornecedor, gravada em `compras` (cabeçalho) e `compras_itens`.
- Imutável e sem status: não há cancelamento, edição ou exclusão.
- Não altera `produtos.preco`: o preço de custo fica só em `compras_itens.preco_unitario`.
- Cada item gera um movimento de entrada em `movimentosprodutos`, ligado ao item pela coluna `id_compras_itens`.
- Atomicidade: a compra, os itens, os movimentos e o estoque entram juntos ou nenhum entra. Se qualquer item falhar, tudo é desfeito.
- O mesmo produto pode aparecer mais de uma vez na lista: cada linha é um item e gera o seu movimento.
- Os testes (src/tests/testspurchases.ts) cobrem as recusas e o rollback.
