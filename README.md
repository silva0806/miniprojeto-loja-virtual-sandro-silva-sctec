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
psql -U postgres -d postgres -v ON_ERROR_STOP=1 -f database/schema.sql
- pacotes do postgres, executar
npm install pg 
npm install dotenv
npm install -D @types/pg
- pacote debug, instale
npm install -D tsx