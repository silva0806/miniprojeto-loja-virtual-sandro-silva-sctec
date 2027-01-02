-- =====================================================================
-- Carga inicial (seed) da loja virtual - PostgreSQL 12
--
-- Pré-requisito: tabelas criadas por database/schema.sql.
-- Execute conectado ao banco lojavirtual.
--   DBeaver: abrir o arquivo (UTF-8) e usar "Executar script" (Alt+X).
--   psql:    psql -U postgres -d lojavirtual -v ON_ERROR_STOP=1 -f database/seed.sql
--
-- Não usa ids fixos: os relacionamentos são resolvidos por documento do cliente,
-- data/hora do pedido e descrição do produto. Não apaga dados existentes.
-- Se algum documento, e-mail ou descrição já existir (por exemplo, ao executar
-- duas vezes), ocorre erro de unicidade e nada deve ser gravado. Neste
-- caso execute ROLLBACK, não ignore o erro.
--
-- Todos os dados são fictícios. Os documentos têm dígito verificador inválido
-- e os e-mails usam o domínio reservado example.com.
--
-- Conteúdo: 25 pessoas (20 clientes e 5 fornecedores), 51 produtos, 100 pedidos,
-- 230 itens, 88 pagamentos, 41 compras com 63 itens, 63 entradas
-- (origem: itens de compra) e 206 saídas de estoque (origem: itens de pedido).
-- =====================================================================

SET client_encoding = 'UTF8';

BEGIN;

-- Pessoas (20 clientes e 5 fornecedores, identificados pelo documento)
INSERT INTO public.pessoas (nome, email, documento) VALUES
    ('Marcelo Vieira Pinto', 'marcelo.pinto@example.com', '31102274952'),
    ('Eduarda Carvalho Pereira', 'eduarda.pereira@example.com', '95392108790'),
    ('Thiago Azevedo Ramos', 'thiago.ramos@example.com', '67740017503'),
    ('Camila Fernandes Lima', 'camila.lima@example.com', '13875482802'),
    ('Patrícia Rezende Dias', 'patricia.dias@example.com', '38318953094'),
    ('Henrique Barbosa Costa', 'henrique.costa@example.com', '47234100079'),
    ('Vanessa Duarte Campos', 'vanessa.campos@example.com', '93437066932'),
    ('Bruno Henrique Oliveira', 'bruno.oliveira@example.com', '80352563864'),
    ('Larissa Gomes Teixeira', 'larissa.teixeira@example.com', '93811247602'),
    ('Rafael Monteiro Farias', 'rafael.farias@example.com', '15883406272'),
    ('Ana Beatriz Souza', 'ana.souza@example.com', '43123708429'),
    ('Otávio Mendes Araújo', 'otavio.araujo@example.com', '16008992775'),
    ('Isabela Moreira Santos', 'isabela.santos@example.com', '24319532898'),
    ('Vinícius Peixoto Moura', 'vinicius.moura@example.com', '65881277078'),
    ('Gabriela Nunes Alves', 'gabriela.alves@example.com', '88052764649'),
    ('Diego Martins Rocha', 'diego.rocha@example.com', '38309409474'),
    ('Sabrina Cunha Machado', 'sabrina.machado@example.com', '37230203052'),
    ('João Pedro Cardoso', 'joao.cardoso@example.com', '96842556165'),
    ('Natália Correia Freitas', 'natalia.freitas@example.com', '06326865536'),
    ('Felipe Augusto Ribeiro', 'felipe.ribeiro@example.com', '44105328124'),
    ('Distribuidora Alimentos Brasil Ltda', 'compras@alimentosbrasil.example.com', '12345678000100'),
    ('Confecções Estrela do Sul Ltda', 'vendas@estreladosul.example.com', '23456789000100'),
    ('Eletrodomésticos Nova Casa S.A.', 'comercial@novacasa.example.com', '34567890000100'),
    ('Tecnologia Conecta Importadora Ltda', 'pedidos@conecta.example.com', '45678901000100'),
    ('Calçados Passo Firme Ltda', 'atendimento@passofirme.example.com', '56789012000199');

-- Produtos (estoque inicia em 0 e é calculado após os movimentos)
INSERT INTO public.produtos (descricao, preco, estoque) VALUES
    -- Gêneros alimentícios
    ('Arroz branco tipo 1 - pacote 5 kg', 28.90, 0),
    ('Feijão carioca tipo 1 - pacote 1 kg', 8.49, 0),
    ('Açúcar refinado - pacote 1 kg', 4.79, 0),
    ('Café torrado e moído - pacote 500 g', 24.90, 0),
    ('Óleo de soja - garrafa 900 ml', 7.89, 0),
    ('Macarrão espaguete de sêmola - pacote 500 g', 4.59, 0),
    ('Leite integral UHT - caixa 1 L', 5.49, 0),
    ('Farinha de trigo especial - pacote 1 kg', 5.99, 0),
    ('Biscoito cream cracker - pacote 350 g', 5.29, 0),
    ('Molho de tomate tradicional - sachê 300 g', 2.89, 0),
    -- Vestuário
    ('Camiseta masculina de algodão gola redonda', 49.90, 0),
    ('Calça jeans feminina cintura alta', 139.90, 0),
    ('Camisa social masculina manga longa', 119.90, 0),
    ('Vestido midi floral feminino', 159.90, 0),
    ('Bermuda masculina de sarja', 79.90, 0),
    ('Jaqueta corta-vento unissex', 189.90, 0),
    ('Blusa de moletom com capuz unissex', 129.90, 0),
    ('Saia jeans feminina curta', 89.90, 0),
    ('Kit 3 pares de meias esportivas', 29.90, 0),
    ('Pijama adulto de malha duas peças', 89.90, 0),
    -- Eletrodomésticos
    ('Geladeira frost free duplex 375 L', 3299.00, 0),
    ('Fogão 4 bocas com acendimento automático', 899.00, 0),
    ('Máquina de lavar roupas 12 kg', 1999.00, 0),
    ('Micro-ondas 32 L', 699.00, 0),
    ('Liquidificador 1200 W com jarra de vidro', 189.90, 0),
    ('Batedeira planetária 600 W', 399.90, 0),
    ('Aspirador de pó vertical 1000 W', 279.90, 0),
    ('Ferro de passar a vapor', 129.90, 0),
    ('Fritadeira elétrica sem óleo 4 L', 349.90, 0),
    ('Ventilador de coluna 40 cm', 219.90, 0),
    -- Eletrônicos
    ('Smart TV LED 50 polegadas 4K', 2299.00, 0),
    ('Smartphone 128 GB tela 6,5 polegadas', 1499.00, 0),
    ('Notebook 15,6 polegadas 8 GB RAM SSD 256 GB', 2899.00, 0),
    ('Tablet 10 polegadas 64 GB', 1199.00, 0),
    ('Fone de ouvido Bluetooth intra-auricular', 149.90, 0),
    ('Caixa de som portátil à prova d''água', 249.90, 0),
    ('Monitor LED 24 polegadas Full HD', 699.00, 0),
    ('Teclado e mouse sem fio - combo', 139.90, 0),
    ('Smartwatch com monitor cardíaco', 399.90, 0),
    ('Roteador Wi-Fi dual band', 179.90, 0),
    -- Calçados
    ('Tênis de corrida masculino', 299.90, 0),
    ('Tênis casual feminino branco', 199.90, 0),
    ('Sapato social masculino de couro', 249.90, 0),
    ('Sandália feminina de salto bloco', 129.90, 0),
    ('Chinelo de dedo unissex', 34.90, 0),
    ('Bota coturno feminina', 229.90, 0),
    ('Sapatênis masculino', 159.90, 0),
    ('Sapatilha feminina bico fino', 89.90, 0),
    ('Tênis infantil com velcro', 119.90, 0),
    ('Botina de segurança com bico de aço', 139.90, 0),
    -- Produto sem movimentos: permanece com estoque 0 (relatório de produtos sem estoque)
    ('Cafeteira elétrica 15 xícaras', 189.90, 0);

-- Pedidos
INSERT INTO public.pedidos (data, status, id_pessoas)
SELECT v.data::timestamptz, v.status, c.id_pessoas
FROM (VALUES
    ('2026-06-01 08:01:13-03', 'Entregue', '93811247602'),
    ('2026-06-02 09:16:39-03', 'Entregue', '93437066932'),
    ('2026-06-04 10:31:12-03', 'Cancelado', '44105328124'),
    ('2026-06-06 11:53:25-03', 'Entregue', '37230203052'),
    ('2026-06-08 12:56:57-03', 'Cancelado', '31102274952'),
    ('2026-06-10 13:37:54-03', 'Cancelado', '95392108790'),
    ('2026-06-11 14:19:36-03', 'Entregue', '95392108790'),
    ('2026-06-13 15:37:04-03', 'Entregue', '43123708429'),
    ('2026-06-15 16:59:28-03', 'Entregue', '80352563864'),
    ('2026-06-17 17:16:00-03', 'Cancelado', '15883406272'),
    ('2026-06-19 18:24:04-03', 'Entregue', '65881277078'),
    ('2026-06-20 19:46:23-03', 'Entregue', '47234100079'),
    ('2026-06-22 08:03:16-03', 'Entregue', '67740017503'),
    ('2026-06-24 09:10:38-03', 'Entregue', '24319532898'),
    ('2026-06-26 10:54:33-03', 'Entregue', '93811247602'),
    ('2026-06-28 11:30:16-03', 'Entregue', '38318953094'),
    ('2026-06-29 12:45:01-03', 'Entregue', '96842556165'),
    ('2026-07-01 13:04:45-03', 'Entregue', '43123708429'),
    ('2026-07-03 14:44:42-03', 'Entregue', '96842556165'),
    ('2026-07-05 15:53:25-03', 'Entregue', '15883406272'),
    ('2026-07-07 16:17:41-03', 'Entregue', '80352563864'),
    ('2026-07-08 17:38:49-03', 'Entregue', '06326865536'),
    ('2026-07-10 18:04:25-03', 'Entregue', '38318953094'),
    ('2026-07-12 19:01:31-03', 'Entregue', '31102274952'),
    ('2026-07-14 08:31:28-03', 'Entregue', '24319532898'),
    ('2026-07-16 09:53:28-03', 'Entregue', '38309409474'),
    ('2026-07-18 10:27:29-03', 'Entregue', '47234100079'),
    ('2026-07-19 11:12:08-03', 'Entregue', '16008992775'),
    ('2026-07-21 12:26:33-03', 'Entregue', '06326865536'),
    ('2026-07-23 13:10:27-03', 'Entregue', '37230203052'),
    ('2026-07-25 14:59:58-03', 'Cancelado', '93437066932'),
    ('2026-07-27 15:30:49-03', 'Entregue', '96842556165'),
    ('2026-07-28 16:11:12-03', 'Cancelado', '38309409474'),
    ('2026-07-30 17:50:02-03', 'Entregue', '47234100079'),
    ('2026-08-01 18:58:56-03', 'Entregue', '44105328124'),
    ('2026-08-03 19:38:51-03', 'Entregue', '65881277078'),
    ('2026-08-05 08:08:36-03', 'Entregue', '43123708429'),
    ('2026-08-06 09:05:48-03', 'Entregue', '38309409474'),
    ('2026-08-08 10:32:33-03', 'Cancelado', '88052764649'),
    ('2026-08-10 11:05:53-03', 'Entregue', '44105328124'),
    ('2026-08-12 12:50:29-03', 'Entregue', '15883406272'),
    ('2026-08-14 13:49:35-03', 'Entregue', '67740017503'),
    ('2026-08-15 14:09:02-03', 'Entregue', '80352563864'),
    ('2026-08-17 15:51:27-03', 'Entregue', '31102274952'),
    ('2026-08-19 16:43:41-03', 'Cancelado', '38318953094'),
    ('2026-08-21 17:40:53-03', 'Entregue', '93437066932'),
    ('2026-08-23 18:47:37-03', 'Entregue', '13875482802'),
    ('2026-08-24 19:14:00-03', 'Entregue', '31102274952'),
    ('2026-08-26 08:31:56-03', 'Cancelado', '88052764649'),
    ('2026-08-28 09:12:19-03', 'Entregue', '16008992775'),
    ('2026-08-30 10:03:18-03', 'Entregue', '96842556165'),
    ('2026-09-01 11:16:37-03', 'Entregue', '16008992775'),
    ('2026-09-03 12:09:57-03', 'Entregue', '47234100079'),
    ('2026-09-04 13:00:19-03', 'Entregue', '88052764649'),
    ('2026-09-06 14:24:17-03', 'Entregue', '38318953094'),
    ('2026-09-08 15:50:59-03', 'Entregue', '93811247602'),
    ('2026-09-10 16:18:08-03', 'Entregue', '37230203052'),
    ('2026-09-12 17:19:42-03', 'Entregue', '43123708429'),
    ('2026-09-13 18:27:50-03', 'Entregue', '13875482802'),
    ('2026-09-15 19:07:59-03', 'Entregue', '37230203052'),
    ('2026-09-17 08:25:39-03', 'Entregue', '65881277078'),
    ('2026-09-19 09:03:17-03', 'Entregue', '88052764649'),
    ('2026-09-21 10:54:47-03', 'Entregue', '80352563864'),
    ('2026-09-22 11:34:24-03', 'Entregue', '37230203052'),
    ('2026-09-24 12:06:13-03', 'Entregue', '38318953094'),
    ('2026-09-26 13:50:22-03', 'Entregue', '24319532898'),
    ('2026-09-28 14:00:39-03', 'Entregue', '31102274952'),
    ('2026-09-30 15:27:38-03', 'Entregue', '15883406272'),
    ('2026-10-01 16:51:02-03', 'Entregue', '43123708429'),
    ('2026-10-03 17:38:37-03', 'Entregue', '67740017503'),
    ('2026-10-05 18:08:59-03', 'Entregue', '06326865536'),
    ('2026-10-07 19:08:32-03', 'Entregue', '67740017503'),
    ('2026-10-09 08:51:18-03', 'Cancelado', '65881277078'),
    ('2026-10-10 09:48:14-03', 'Entregue', '88052764649'),
    ('2026-10-12 10:02:23-03', 'Entregue', '95392108790'),
    ('2026-10-14 11:39:10-03', 'Entregue', '38309409474'),
    ('2026-10-16 12:40:11-03', 'Entregue', '38309409474'),
    ('2026-10-18 13:49:58-03', 'Entregue', '96842556165'),
    ('2026-10-20 14:47:08-03', 'Entregue', '80352563864'),
    ('2026-10-21 15:26:21-03', 'Entregue', '44105328124'),
    ('2026-10-23 16:44:37-03', 'Pendente', '93811247602'),
    ('2026-10-25 17:50:12-03', 'Pendente', '93437066932'),
    ('2026-10-27 18:06:43-03', 'Pendente', '16008992775'),
    ('2026-10-29 19:11:08-03', 'Pendente', '24319532898'),
    ('2026-10-30 08:49:10-03', 'Pendente', '93811247602'),
    ('2026-11-01 09:59:20-03', 'Pendente', '15883406272'),
    ('2026-11-03 10:56:49-03', 'Cancelado', '67740017503'),
    ('2026-11-05 11:24:40-03', 'Pendente', '16008992775'),
    ('2026-11-07 12:34:13-03', 'Pendente', '06326865536'),
    ('2026-11-08 13:35:52-03', 'Pendente', '06326865536'),
    ('2026-11-10 14:54:38-03', 'Pendente', '13875482802'),
    ('2026-11-12 15:38:44-03', 'Pendente', '47234100079'),
    ('2026-11-14 16:44:15-03', 'Pendente', '13875482802'),
    ('2026-11-16 17:24:16-03', 'Pendente', '44105328124'),
    ('2026-11-17 18:50:55-03', 'Cancelado', '24319532898'),
    ('2026-11-19 19:39:16-03', 'Pendente', '95392108790'),
    ('2026-11-21 08:57:58-03', 'Pendente', '93437066932'),
    ('2026-11-23 09:46:23-03', 'Cancelado', '95392108790'),
    ('2026-11-25 10:42:36-03', 'Pendente', '65881277078'),
    ('2026-11-27 11:19:35-03', 'Pendente', '13875482802')
) AS v (data, status, documento)
JOIN public.pessoas c ON c.documento = v.documento
ORDER BY v.data::timestamptz;

-- Itens dos pedidos (preco_unitario igual ao preço do produto)
INSERT INTO public.pedidos_itens (id_pedidos, id_produtos, quantidade, preco_unitario)
SELECT pe.id_pedidos, pr.id_produtos, v.quantidade, v.preco_unitario
FROM (VALUES
    ('93811247602', '2026-06-01 08:01:13-03', 'Molho de tomate tradicional - sachê 300 g', 3, 2.89),
    ('93811247602', '2026-06-01 08:01:13-03', 'Teclado e mouse sem fio - combo', 1, 139.90),
    ('93811247602', '2026-06-01 08:01:13-03', 'Feijão carioca tipo 1 - pacote 1 kg', 3, 8.49),
    ('93811247602', '2026-06-01 08:01:13-03', 'Ventilador de coluna 40 cm', 2, 219.90),
    ('93437066932', '2026-06-02 09:16:39-03', 'Arroz branco tipo 1 - pacote 5 kg', 3, 28.90),
    ('44105328124', '2026-06-04 10:31:12-03', 'Camiseta masculina de algodão gola redonda', 3, 49.90),
    ('37230203052', '2026-06-06 11:53:25-03', 'Smartwatch com monitor cardíaco', 1, 399.90),
    ('37230203052', '2026-06-06 11:53:25-03', 'Leite integral UHT - caixa 1 L', 5, 5.49),
    ('31102274952', '2026-06-08 12:56:57-03', 'Sapatilha feminina bico fino', 1, 89.90),
    ('31102274952', '2026-06-08 12:56:57-03', 'Farinha de trigo especial - pacote 1 kg', 6, 5.99),
    ('95392108790', '2026-06-10 13:37:54-03', 'Tablet 10 polegadas 64 GB', 2, 1199.00),
    ('95392108790', '2026-06-10 13:37:54-03', 'Roteador Wi-Fi dual band', 2, 179.90),
    ('95392108790', '2026-06-10 13:37:54-03', 'Batedeira planetária 600 W', 2, 399.90),
    ('95392108790', '2026-06-10 13:37:54-03', 'Feijão carioca tipo 1 - pacote 1 kg', 5, 8.49),
    ('95392108790', '2026-06-11 14:19:36-03', 'Macarrão espaguete de sêmola - pacote 500 g', 5, 4.59),
    ('43123708429', '2026-06-13 15:37:04-03', 'Bermuda masculina de sarja', 3, 79.90),
    ('43123708429', '2026-06-13 15:37:04-03', 'Óleo de soja - garrafa 900 ml', 6, 7.89),
    ('80352563864', '2026-06-15 16:59:28-03', 'Ferro de passar a vapor', 1, 129.90),
    ('80352563864', '2026-06-15 16:59:28-03', 'Smartphone 128 GB tela 6,5 polegadas', 1, 1499.00),
    ('15883406272', '2026-06-17 17:16:00-03', 'Monitor LED 24 polegadas Full HD', 2, 699.00),
    ('65881277078', '2026-06-19 18:24:04-03', 'Camisa social masculina manga longa', 1, 119.90),
    ('65881277078', '2026-06-19 18:24:04-03', 'Ferro de passar a vapor', 1, 129.90),
    ('47234100079', '2026-06-20 19:46:23-03', 'Micro-ondas 32 L', 2, 699.00),
    ('47234100079', '2026-06-20 19:46:23-03', 'Molho de tomate tradicional - sachê 300 g', 6, 2.89),
    ('47234100079', '2026-06-20 19:46:23-03', 'Calça jeans feminina cintura alta', 1, 139.90),
    ('67740017503', '2026-06-22 08:03:16-03', 'Caixa de som portátil à prova d''água', 1, 249.90),
    ('67740017503', '2026-06-22 08:03:16-03', 'Bota coturno feminina', 1, 229.90),
    ('67740017503', '2026-06-22 08:03:16-03', 'Açúcar refinado - pacote 1 kg', 4, 4.79),
    ('24319532898', '2026-06-24 09:10:38-03', 'Kit 3 pares de meias esportivas', 2, 29.90),
    ('24319532898', '2026-06-24 09:10:38-03', 'Roteador Wi-Fi dual band', 1, 179.90),
    ('24319532898', '2026-06-24 09:10:38-03', 'Tênis casual feminino branco', 1, 199.90),
    ('93811247602', '2026-06-26 10:54:33-03', 'Vestido midi floral feminino', 2, 159.90),
    ('93811247602', '2026-06-26 10:54:33-03', 'Roteador Wi-Fi dual band', 2, 179.90),
    ('93811247602', '2026-06-26 10:54:33-03', 'Macarrão espaguete de sêmola - pacote 500 g', 3, 4.59),
    ('38318953094', '2026-06-28 11:30:16-03', 'Batedeira planetária 600 W', 2, 399.90),
    ('38318953094', '2026-06-28 11:30:16-03', 'Café torrado e moído - pacote 500 g', 2, 24.90),
    ('38318953094', '2026-06-28 11:30:16-03', 'Caixa de som portátil à prova d''água', 2, 249.90),
    ('96842556165', '2026-06-29 12:45:01-03', 'Fritadeira elétrica sem óleo 4 L', 1, 349.90),
    ('43123708429', '2026-07-01 13:04:45-03', 'Tênis infantil com velcro', 1, 119.90),
    ('43123708429', '2026-07-01 13:04:45-03', 'Blusa de moletom com capuz unissex', 3, 129.90),
    ('96842556165', '2026-07-03 14:44:42-03', 'Fogão 4 bocas com acendimento automático', 1, 899.00),
    ('96842556165', '2026-07-03 14:44:42-03', 'Biscoito cream cracker - pacote 350 g', 4, 5.29),
    ('96842556165', '2026-07-03 14:44:42-03', 'Camiseta masculina de algodão gola redonda', 2, 49.90),
    ('15883406272', '2026-07-05 15:53:25-03', 'Ventilador de coluna 40 cm', 1, 219.90),
    ('15883406272', '2026-07-05 15:53:25-03', 'Biscoito cream cracker - pacote 350 g', 5, 5.29),
    ('80352563864', '2026-07-07 16:17:41-03', 'Tênis de corrida masculino', 1, 299.90),
    ('80352563864', '2026-07-07 16:17:41-03', 'Arroz branco tipo 1 - pacote 5 kg', 5, 28.90),
    ('80352563864', '2026-07-07 16:17:41-03', 'Café torrado e moído - pacote 500 g', 3, 24.90),
    ('80352563864', '2026-07-07 16:17:41-03', 'Vestido midi floral feminino', 2, 159.90),
    ('06326865536', '2026-07-08 17:38:49-03', 'Óleo de soja - garrafa 900 ml', 1, 7.89),
    ('06326865536', '2026-07-08 17:38:49-03', 'Sapatilha feminina bico fino', 1, 89.90),
    ('06326865536', '2026-07-08 17:38:49-03', 'Bermuda masculina de sarja', 1, 79.90),
    ('38318953094', '2026-07-10 18:04:25-03', 'Teclado e mouse sem fio - combo', 2, 139.90),
    ('31102274952', '2026-07-12 19:01:31-03', 'Leite integral UHT - caixa 1 L', 6, 5.49),
    ('31102274952', '2026-07-12 19:01:31-03', 'Blusa de moletom com capuz unissex', 2, 129.90),
    ('24319532898', '2026-07-14 08:31:28-03', 'Geladeira frost free duplex 375 L', 2, 3299.00),
    ('24319532898', '2026-07-14 08:31:28-03', 'Biscoito cream cracker - pacote 350 g', 4, 5.29),
    ('24319532898', '2026-07-14 08:31:28-03', 'Botina de segurança com bico de aço', 2, 139.90),
    ('24319532898', '2026-07-14 08:31:28-03', 'Óleo de soja - garrafa 900 ml', 2, 7.89),
    ('38309409474', '2026-07-16 09:53:28-03', 'Fone de ouvido Bluetooth intra-auricular', 2, 149.90),
    ('38309409474', '2026-07-16 09:53:28-03', 'Sapato social masculino de couro', 2, 249.90),
    ('47234100079', '2026-07-18 10:27:29-03', 'Máquina de lavar roupas 12 kg', 1, 1999.00),
    ('47234100079', '2026-07-18 10:27:29-03', 'Notebook 15,6 polegadas 8 GB RAM SSD 256 GB', 2, 2899.00),
    ('16008992775', '2026-07-19 11:12:08-03', 'Smart TV LED 50 polegadas 4K', 2, 2299.00),
    ('06326865536', '2026-07-21 12:26:33-03', 'Sandália feminina de salto bloco', 2, 129.90),
    ('06326865536', '2026-07-21 12:26:33-03', 'Ventilador de coluna 40 cm', 1, 219.90),
    ('06326865536', '2026-07-21 12:26:33-03', 'Chinelo de dedo unissex', 1, 34.90),
    ('06326865536', '2026-07-21 12:26:33-03', 'Roteador Wi-Fi dual band', 2, 179.90),
    ('37230203052', '2026-07-23 13:10:27-03', 'Tênis casual feminino branco', 2, 199.90),
    ('37230203052', '2026-07-23 13:10:27-03', 'Jaqueta corta-vento unissex', 2, 189.90),
    ('93437066932', '2026-07-25 14:59:58-03', 'Liquidificador 1200 W com jarra de vidro', 2, 189.90),
    ('93437066932', '2026-07-25 14:59:58-03', 'Tênis de corrida masculino', 2, 299.90),
    ('93437066932', '2026-07-25 14:59:58-03', 'Óleo de soja - garrafa 900 ml', 1, 7.89),
    ('93437066932', '2026-07-25 14:59:58-03', 'Chinelo de dedo unissex', 1, 34.90),
    ('96842556165', '2026-07-27 15:30:49-03', 'Pijama adulto de malha duas peças', 3, 89.90),
    ('96842556165', '2026-07-27 15:30:49-03', 'Molho de tomate tradicional - sachê 300 g', 5, 2.89),
    ('38309409474', '2026-07-28 16:11:12-03', 'Sapatênis masculino', 2, 159.90),
    ('47234100079', '2026-07-30 17:50:02-03', 'Calça jeans feminina cintura alta', 3, 139.90),
    ('47234100079', '2026-07-30 17:50:02-03', 'Vestido midi floral feminino', 3, 159.90),
    ('47234100079', '2026-07-30 17:50:02-03', 'Ventilador de coluna 40 cm', 2, 219.90),
    ('47234100079', '2026-07-30 17:50:02-03', 'Tablet 10 polegadas 64 GB', 2, 1199.00),
    ('44105328124', '2026-08-01 18:58:56-03', 'Açúcar refinado - pacote 1 kg', 3, 4.79),
    ('44105328124', '2026-08-01 18:58:56-03', 'Calça jeans feminina cintura alta', 2, 139.90),
    ('44105328124', '2026-08-01 18:58:56-03', 'Jaqueta corta-vento unissex', 1, 189.90),
    ('44105328124', '2026-08-01 18:58:56-03', 'Fogão 4 bocas com acendimento automático', 2, 899.00),
    ('65881277078', '2026-08-03 19:38:51-03', 'Biscoito cream cracker - pacote 350 g', 6, 5.29),
    ('65881277078', '2026-08-03 19:38:51-03', 'Notebook 15,6 polegadas 8 GB RAM SSD 256 GB', 1, 2899.00),
    ('65881277078', '2026-08-03 19:38:51-03', 'Açúcar refinado - pacote 1 kg', 2, 4.79),
    ('43123708429', '2026-08-05 08:08:36-03', 'Smartphone 128 GB tela 6,5 polegadas', 1, 1499.00),
    ('38309409474', '2026-08-06 09:05:48-03', 'Chinelo de dedo unissex', 2, 34.90),
    ('38309409474', '2026-08-06 09:05:48-03', 'Tênis de corrida masculino', 1, 299.90),
    ('38309409474', '2026-08-06 09:05:48-03', 'Fogão 4 bocas com acendimento automático', 2, 899.00),
    ('88052764649', '2026-08-08 10:32:33-03', 'Roteador Wi-Fi dual band', 2, 179.90),
    ('88052764649', '2026-08-08 10:32:33-03', 'Açúcar refinado - pacote 1 kg', 3, 4.79),
    ('44105328124', '2026-08-10 11:05:53-03', 'Café torrado e moído - pacote 500 g', 4, 24.90),
    ('44105328124', '2026-08-10 11:05:53-03', 'Sapatilha feminina bico fino', 2, 89.90),
    ('15883406272', '2026-08-12 12:50:29-03', 'Blusa de moletom com capuz unissex', 3, 129.90),
    ('15883406272', '2026-08-12 12:50:29-03', 'Camiseta masculina de algodão gola redonda', 1, 49.90),
    ('15883406272', '2026-08-12 12:50:29-03', 'Liquidificador 1200 W com jarra de vidro', 1, 189.90),
    ('15883406272', '2026-08-12 12:50:29-03', 'Café torrado e moído - pacote 500 g', 1, 24.90),
    ('67740017503', '2026-08-14 13:49:35-03', 'Bota coturno feminina', 1, 229.90),
    ('80352563864', '2026-08-15 14:09:02-03', 'Jaqueta corta-vento unissex', 3, 189.90),
    ('80352563864', '2026-08-15 14:09:02-03', 'Aspirador de pó vertical 1000 W', 1, 279.90),
    ('31102274952', '2026-08-17 15:51:27-03', 'Notebook 15,6 polegadas 8 GB RAM SSD 256 GB', 2, 2899.00),
    ('31102274952', '2026-08-17 15:51:27-03', 'Camiseta masculina de algodão gola redonda', 3, 49.90),
    ('31102274952', '2026-08-17 15:51:27-03', 'Micro-ondas 32 L', 2, 699.00),
    ('38318953094', '2026-08-19 16:43:41-03', 'Saia jeans feminina curta', 3, 89.90),
    ('93437066932', '2026-08-21 17:40:53-03', 'Farinha de trigo especial - pacote 1 kg', 4, 5.99),
    ('93437066932', '2026-08-21 17:40:53-03', 'Saia jeans feminina curta', 3, 89.90),
    ('93437066932', '2026-08-21 17:40:53-03', 'Tênis de corrida masculino', 2, 299.90),
    ('93437066932', '2026-08-21 17:40:53-03', 'Fogão 4 bocas com acendimento automático', 2, 899.00),
    ('13875482802', '2026-08-23 18:47:37-03', 'Botina de segurança com bico de aço', 1, 139.90),
    ('31102274952', '2026-08-24 19:14:00-03', 'Sapato social masculino de couro', 2, 249.90),
    ('31102274952', '2026-08-24 19:14:00-03', 'Fritadeira elétrica sem óleo 4 L', 1, 349.90),
    ('88052764649', '2026-08-26 08:31:56-03', 'Aspirador de pó vertical 1000 W', 2, 279.90),
    ('16008992775', '2026-08-28 09:12:19-03', 'Feijão carioca tipo 1 - pacote 1 kg', 3, 8.49),
    ('16008992775', '2026-08-28 09:12:19-03', 'Fone de ouvido Bluetooth intra-auricular', 1, 149.90),
    ('16008992775', '2026-08-28 09:12:19-03', 'Tênis infantil com velcro', 2, 119.90),
    ('16008992775', '2026-08-28 09:12:19-03', 'Botina de segurança com bico de aço', 2, 139.90),
    ('96842556165', '2026-08-30 10:03:18-03', 'Notebook 15,6 polegadas 8 GB RAM SSD 256 GB', 2, 2899.00),
    ('16008992775', '2026-09-01 11:16:37-03', 'Calça jeans feminina cintura alta', 3, 139.90),
    ('47234100079', '2026-09-03 12:09:57-03', 'Smart TV LED 50 polegadas 4K', 1, 2299.00),
    ('88052764649', '2026-09-04 13:00:19-03', 'Molho de tomate tradicional - sachê 300 g', 5, 2.89),
    ('88052764649', '2026-09-04 13:00:19-03', 'Biscoito cream cracker - pacote 350 g', 4, 5.29),
    ('88052764649', '2026-09-04 13:00:19-03', 'Smartwatch com monitor cardíaco', 1, 399.90),
    ('38318953094', '2026-09-06 14:24:17-03', 'Camisa social masculina manga longa', 2, 119.90),
    ('38318953094', '2026-09-06 14:24:17-03', 'Botina de segurança com bico de aço', 1, 139.90),
    ('38318953094', '2026-09-06 14:24:17-03', 'Tênis de corrida masculino', 2, 299.90),
    ('93811247602', '2026-09-08 15:50:59-03', 'Caixa de som portátil à prova d''água', 2, 249.90),
    ('37230203052', '2026-09-10 16:18:08-03', 'Ventilador de coluna 40 cm', 2, 219.90),
    ('37230203052', '2026-09-10 16:18:08-03', 'Micro-ondas 32 L', 1, 699.00),
    ('43123708429', '2026-09-12 17:19:42-03', 'Smartwatch com monitor cardíaco', 2, 399.90),
    ('43123708429', '2026-09-12 17:19:42-03', 'Chinelo de dedo unissex', 1, 34.90),
    ('43123708429', '2026-09-12 17:19:42-03', 'Macarrão espaguete de sêmola - pacote 500 g', 2, 4.59),
    ('13875482802', '2026-09-13 18:27:50-03', 'Máquina de lavar roupas 12 kg', 1, 1999.00),
    ('37230203052', '2026-09-15 19:07:59-03', 'Ferro de passar a vapor', 1, 129.90),
    ('37230203052', '2026-09-15 19:07:59-03', 'Óleo de soja - garrafa 900 ml', 3, 7.89),
    ('37230203052', '2026-09-15 19:07:59-03', 'Leite integral UHT - caixa 1 L', 4, 5.49),
    ('37230203052', '2026-09-15 19:07:59-03', 'Pijama adulto de malha duas peças', 1, 89.90),
    ('65881277078', '2026-09-17 08:25:39-03', 'Feijão carioca tipo 1 - pacote 1 kg', 5, 8.49),
    ('65881277078', '2026-09-17 08:25:39-03', 'Caixa de som portátil à prova d''água', 1, 249.90),
    ('88052764649', '2026-09-19 09:03:17-03', 'Botina de segurança com bico de aço', 1, 139.90),
    ('88052764649', '2026-09-19 09:03:17-03', 'Saia jeans feminina curta', 2, 89.90),
    ('88052764649', '2026-09-19 09:03:17-03', 'Smartphone 128 GB tela 6,5 polegadas', 2, 1499.00),
    ('88052764649', '2026-09-19 09:03:17-03', 'Ferro de passar a vapor', 2, 129.90),
    ('80352563864', '2026-09-21 10:54:47-03', 'Café torrado e moído - pacote 500 g', 3, 24.90),
    ('80352563864', '2026-09-21 10:54:47-03', 'Caixa de som portátil à prova d''água', 1, 249.90),
    ('80352563864', '2026-09-21 10:54:47-03', 'Molho de tomate tradicional - sachê 300 g', 1, 2.89),
    ('37230203052', '2026-09-22 11:34:24-03', 'Bermuda masculina de sarja', 1, 79.90),
    ('37230203052', '2026-09-22 11:34:24-03', 'Feijão carioca tipo 1 - pacote 1 kg', 3, 8.49),
    ('37230203052', '2026-09-22 11:34:24-03', 'Farinha de trigo especial - pacote 1 kg', 5, 5.99),
    ('37230203052', '2026-09-22 11:34:24-03', 'Tênis infantil com velcro', 1, 119.90),
    ('38318953094', '2026-09-24 12:06:13-03', 'Caixa de som portátil à prova d''água', 2, 249.90),
    ('38318953094', '2026-09-24 12:06:13-03', 'Fogão 4 bocas com acendimento automático', 2, 899.00),
    ('38318953094', '2026-09-24 12:06:13-03', 'Kit 3 pares de meias esportivas', 2, 29.90),
    ('24319532898', '2026-09-26 13:50:22-03', 'Biscoito cream cracker - pacote 350 g', 2, 5.29),
    ('31102274952', '2026-09-28 14:00:39-03', 'Pijama adulto de malha duas peças', 1, 89.90),
    ('31102274952', '2026-09-28 14:00:39-03', 'Ventilador de coluna 40 cm', 1, 219.90),
    ('15883406272', '2026-09-30 15:27:38-03', 'Smartphone 128 GB tela 6,5 polegadas', 1, 1499.00),
    ('15883406272', '2026-09-30 15:27:38-03', 'Smartwatch com monitor cardíaco', 1, 399.90),
    ('43123708429', '2026-10-01 16:51:02-03', 'Fone de ouvido Bluetooth intra-auricular', 1, 149.90),
    ('43123708429', '2026-10-01 16:51:02-03', 'Chinelo de dedo unissex', 2, 34.90),
    ('67740017503', '2026-10-03 17:38:37-03', 'Chinelo de dedo unissex', 2, 34.90),
    ('06326865536', '2026-10-05 18:08:59-03', 'Café torrado e moído - pacote 500 g', 2, 24.90),
    ('06326865536', '2026-10-05 18:08:59-03', 'Macarrão espaguete de sêmola - pacote 500 g', 2, 4.59),
    ('67740017503', '2026-10-07 19:08:32-03', 'Sapato social masculino de couro', 1, 249.90),
    ('67740017503', '2026-10-07 19:08:32-03', 'Tênis de corrida masculino', 2, 299.90),
    ('65881277078', '2026-10-09 08:51:18-03', 'Kit 3 pares de meias esportivas', 2, 29.90),
    ('65881277078', '2026-10-09 08:51:18-03', 'Ventilador de coluna 40 cm', 2, 219.90),
    ('88052764649', '2026-10-10 09:48:14-03', 'Micro-ondas 32 L', 2, 699.00),
    ('88052764649', '2026-10-10 09:48:14-03', 'Sapato social masculino de couro', 2, 249.90),
    ('88052764649', '2026-10-10 09:48:14-03', 'Máquina de lavar roupas 12 kg', 1, 1999.00),
    ('95392108790', '2026-10-12 10:02:23-03', 'Ferro de passar a vapor', 2, 129.90),
    ('95392108790', '2026-10-12 10:02:23-03', 'Café torrado e moído - pacote 500 g', 4, 24.90),
    ('95392108790', '2026-10-12 10:02:23-03', 'Sapatilha feminina bico fino', 1, 89.90),
    ('38309409474', '2026-10-14 11:39:10-03', 'Fogão 4 bocas com acendimento automático', 1, 899.00),
    ('38309409474', '2026-10-14 11:39:10-03', 'Teclado e mouse sem fio - combo', 1, 139.90),
    ('38309409474', '2026-10-14 11:39:10-03', 'Arroz branco tipo 1 - pacote 5 kg', 6, 28.90),
    ('38309409474', '2026-10-16 12:40:11-03', 'Aspirador de pó vertical 1000 W', 2, 279.90),
    ('38309409474', '2026-10-16 12:40:11-03', 'Smart TV LED 50 polegadas 4K', 2, 2299.00),
    ('38309409474', '2026-10-16 12:40:11-03', 'Monitor LED 24 polegadas Full HD', 1, 699.00),
    ('96842556165', '2026-10-18 13:49:58-03', 'Leite integral UHT - caixa 1 L', 5, 5.49),
    ('96842556165', '2026-10-18 13:49:58-03', 'Kit 3 pares de meias esportivas', 3, 29.90),
    ('96842556165', '2026-10-18 13:49:58-03', 'Ferro de passar a vapor', 2, 129.90),
    ('80352563864', '2026-10-20 14:47:08-03', 'Leite integral UHT - caixa 1 L', 6, 5.49),
    ('80352563864', '2026-10-20 14:47:08-03', 'Calça jeans feminina cintura alta', 3, 139.90),
    ('80352563864', '2026-10-20 14:47:08-03', 'Bermuda masculina de sarja', 3, 79.90),
    ('44105328124', '2026-10-21 15:26:21-03', 'Camiseta masculina de algodão gola redonda', 1, 49.90),
    ('93811247602', '2026-10-23 16:44:37-03', 'Liquidificador 1200 W com jarra de vidro', 1, 189.90),
    ('93811247602', '2026-10-23 16:44:37-03', 'Monitor LED 24 polegadas Full HD', 2, 699.00),
    ('93437066932', '2026-10-25 17:50:12-03', 'Bota coturno feminina', 2, 229.90),
    ('93437066932', '2026-10-25 17:50:12-03', 'Teclado e mouse sem fio - combo', 1, 139.90),
    ('16008992775', '2026-10-27 18:06:43-03', 'Vestido midi floral feminino', 3, 159.90),
    ('16008992775', '2026-10-27 18:06:43-03', 'Feijão carioca tipo 1 - pacote 1 kg', 6, 8.49),
    ('16008992775', '2026-10-27 18:06:43-03', 'Tênis casual feminino branco', 1, 199.90),
    ('24319532898', '2026-10-29 19:11:08-03', 'Máquina de lavar roupas 12 kg', 2, 1999.00),
    ('24319532898', '2026-10-29 19:11:08-03', 'Aspirador de pó vertical 1000 W', 1, 279.90),
    ('93811247602', '2026-10-30 08:49:10-03', 'Saia jeans feminina curta', 1, 89.90),
    ('93811247602', '2026-10-30 08:49:10-03', 'Máquina de lavar roupas 12 kg', 2, 1999.00),
    ('15883406272', '2026-11-01 09:59:20-03', 'Ferro de passar a vapor', 1, 129.90),
    ('15883406272', '2026-11-01 09:59:20-03', 'Sandália feminina de salto bloco', 2, 129.90),
    ('15883406272', '2026-11-01 09:59:20-03', 'Botina de segurança com bico de aço', 1, 139.90),
    ('15883406272', '2026-11-01 09:59:20-03', 'Sapatênis masculino', 1, 159.90),
    ('67740017503', '2026-11-03 10:56:49-03', 'Camiseta masculina de algodão gola redonda', 3, 49.90),
    ('16008992775', '2026-11-05 11:24:40-03', 'Sapatilha feminina bico fino', 1, 89.90),
    ('16008992775', '2026-11-05 11:24:40-03', 'Tênis casual feminino branco', 2, 199.90),
    ('06326865536', '2026-11-07 12:34:13-03', 'Tablet 10 polegadas 64 GB', 1, 1199.00),
    ('06326865536', '2026-11-07 12:34:13-03', 'Smartwatch com monitor cardíaco', 2, 399.90),
    ('06326865536', '2026-11-08 13:35:52-03', 'Pijama adulto de malha duas peças', 2, 89.90),
    ('06326865536', '2026-11-08 13:35:52-03', 'Feijão carioca tipo 1 - pacote 1 kg', 1, 8.49),
    ('13875482802', '2026-11-10 14:54:38-03', 'Caixa de som portátil à prova d''água', 2, 249.90),
    ('13875482802', '2026-11-10 14:54:38-03', 'Geladeira frost free duplex 375 L', 1, 3299.00),
    ('47234100079', '2026-11-12 15:38:44-03', 'Smartwatch com monitor cardíaco', 1, 399.90),
    ('47234100079', '2026-11-12 15:38:44-03', 'Vestido midi floral feminino', 1, 159.90),
    ('13875482802', '2026-11-14 16:44:15-03', 'Sapato social masculino de couro', 1, 249.90),
    ('13875482802', '2026-11-14 16:44:15-03', 'Bermuda masculina de sarja', 2, 79.90),
    ('13875482802', '2026-11-14 16:44:15-03', 'Molho de tomate tradicional - sachê 300 g', 6, 2.89),
    ('44105328124', '2026-11-16 17:24:16-03', 'Chinelo de dedo unissex', 2, 34.90),
    ('44105328124', '2026-11-16 17:24:16-03', 'Micro-ondas 32 L', 1, 699.00),
    ('24319532898', '2026-11-17 18:50:55-03', 'Sandália feminina de salto bloco', 1, 129.90),
    ('24319532898', '2026-11-17 18:50:55-03', 'Biscoito cream cracker - pacote 350 g', 1, 5.29),
    ('95392108790', '2026-11-19 19:39:16-03', 'Calça jeans feminina cintura alta', 2, 139.90),
    ('95392108790', '2026-11-19 19:39:16-03', 'Camisa social masculina manga longa', 1, 119.90),
    ('93437066932', '2026-11-21 08:57:58-03', 'Teclado e mouse sem fio - combo', 2, 139.90),
    ('93437066932', '2026-11-21 08:57:58-03', 'Smart TV LED 50 polegadas 4K', 1, 2299.00),
    ('95392108790', '2026-11-23 09:46:23-03', 'Teclado e mouse sem fio - combo', 1, 139.90),
    ('95392108790', '2026-11-23 09:46:23-03', 'Caixa de som portátil à prova d''água', 2, 249.90),
    ('65881277078', '2026-11-25 10:42:36-03', 'Calça jeans feminina cintura alta', 1, 139.90),
    ('13875482802', '2026-11-27 11:19:35-03', 'Café torrado e moído - pacote 500 g', 6, 24.90),
    ('13875482802', '2026-11-27 11:19:35-03', 'Sapato social masculino de couro', 1, 249.90)
) AS v (documento, data, descricao, quantidade, preco_unitario)
JOIN public.pessoas c ON c.documento = v.documento
JOIN public.pedidos pe ON pe.id_pessoas = c.id_pessoas AND pe.data = v.data::timestamptz
JOIN public.produtos pr ON pr.descricao = v.descricao
ORDER BY pe.data, pr.id_produtos;

-- Pagamentos (no máximo um por pedido; valor = soma dos itens).
-- 12 pedidos Pendente, os mais recentes, ficam sem pagamento (pendentes de pagamento).
INSERT INTO public.pagamentos (id_pedidos, data, forma, valor)
SELECT pe.id_pedidos, v.data_pagamento::date, v.forma, v.valor
FROM (VALUES
    ('93811247602', '2026-06-01 08:01:13-03', '2026-06-01', 'Cartão de Débito', 613.84),
    ('93437066932', '2026-06-02 09:16:39-03', '2026-06-04', 'Boleto', 86.70),
    ('44105328124', '2026-06-04 10:31:12-03', '2026-06-04', 'PIX', 149.70),
    ('37230203052', '2026-06-06 11:53:25-03', '2026-06-06', 'PIX', 427.35),
    ('31102274952', '2026-06-08 12:56:57-03', '2026-06-08', 'Cartão de Crédito', 125.84),
    ('95392108790', '2026-06-10 13:37:54-03', '2026-06-12', 'Boleto', 3600.05),
    ('95392108790', '2026-06-11 14:19:36-03', '2026-06-13', 'Boleto', 22.95),
    ('43123708429', '2026-06-13 15:37:04-03', '2026-06-13', 'Cartão de Crédito', 287.04),
    ('80352563864', '2026-06-15 16:59:28-03', '2026-06-15', 'Cartão de Débito', 1628.90),
    ('15883406272', '2026-06-17 17:16:00-03', '2026-06-17', 'Cartão de Crédito', 1398.00),
    ('65881277078', '2026-06-19 18:24:04-03', '2026-06-19', 'Cartão de Débito', 249.80),
    ('47234100079', '2026-06-20 19:46:23-03', '2026-06-21', 'Boleto', 1555.24),
    ('67740017503', '2026-06-22 08:03:16-03', '2026-06-22', 'Cartão de Crédito', 498.96),
    ('24319532898', '2026-06-24 09:10:38-03', '2026-06-24', 'Cartão de Débito', 439.60),
    ('93811247602', '2026-06-26 10:54:33-03', '2026-06-29', 'Boleto', 693.37),
    ('38318953094', '2026-06-28 11:30:16-03', '2026-06-28', 'PIX', 1349.40),
    ('96842556165', '2026-06-29 12:45:01-03', '2026-06-30', 'Boleto', 349.90),
    ('43123708429', '2026-07-01 13:04:45-03', '2026-07-02', 'Boleto', 509.60),
    ('96842556165', '2026-07-03 14:44:42-03', '2026-07-03', 'Cartão de Débito', 1019.96),
    ('15883406272', '2026-07-05 15:53:25-03', '2026-07-05', 'Cartão de Crédito', 246.35),
    ('80352563864', '2026-07-07 16:17:41-03', '2026-07-09', 'Boleto', 838.90),
    ('06326865536', '2026-07-08 17:38:49-03', '2026-07-08', 'Cartão de Crédito', 177.69),
    ('38318953094', '2026-07-10 18:04:25-03', '2026-07-12', 'Boleto', 279.80),
    ('31102274952', '2026-07-12 19:01:31-03', '2026-07-12', 'Cartão de Débito', 292.74),
    ('24319532898', '2026-07-14 08:31:28-03', '2026-07-17', 'Boleto', 6914.74),
    ('38309409474', '2026-07-16 09:53:28-03', '2026-07-18', 'Boleto', 799.60),
    ('47234100079', '2026-07-18 10:27:29-03', '2026-07-21', 'Boleto', 7797.00),
    ('16008992775', '2026-07-19 11:12:08-03', '2026-07-19', 'PIX', 4598.00),
    ('06326865536', '2026-07-21 12:26:33-03', '2026-07-21', 'Cartão de Crédito', 874.40),
    ('37230203052', '2026-07-23 13:10:27-03', '2026-07-26', 'Boleto', 779.60),
    ('93437066932', '2026-07-25 14:59:58-03', '2026-07-25', 'Cartão de Crédito', 1022.39),
    ('96842556165', '2026-07-27 15:30:49-03', '2026-07-27', 'Cartão de Crédito', 284.15),
    ('38309409474', '2026-07-28 16:11:12-03', '2026-07-28', 'Cartão de Crédito', 319.80),
    ('47234100079', '2026-07-30 17:50:02-03', '2026-07-30', 'Cartão de Débito', 3737.20),
    ('44105328124', '2026-08-01 18:58:56-03', '2026-08-01', 'Cartão de Crédito', 2282.07),
    ('65881277078', '2026-08-03 19:38:51-03', '2026-08-03', 'Cartão de Crédito', 2940.32),
    ('43123708429', '2026-08-05 08:08:36-03', '2026-08-05', 'Cartão de Crédito', 1499.00),
    ('38309409474', '2026-08-06 09:05:48-03', '2026-08-07', 'Boleto', 2167.70),
    ('88052764649', '2026-08-08 10:32:33-03', '2026-08-08', 'Cartão de Débito', 374.17),
    ('44105328124', '2026-08-10 11:05:53-03', '2026-08-10', 'Cartão de Crédito', 279.40),
    ('15883406272', '2026-08-12 12:50:29-03', '2026-08-14', 'Boleto', 654.40),
    ('67740017503', '2026-08-14 13:49:35-03', '2026-08-14', 'Cartão de Crédito', 229.90),
    ('80352563864', '2026-08-15 14:09:02-03', '2026-08-15', 'PIX', 849.60),
    ('31102274952', '2026-08-17 15:51:27-03', '2026-08-18', 'Boleto', 7345.70),
    ('38318953094', '2026-08-19 16:43:41-03', '2026-08-19', 'Cartão de Crédito', 269.70),
    ('93437066932', '2026-08-21 17:40:53-03', '2026-08-21', 'Cartão de Crédito', 2691.46),
    ('13875482802', '2026-08-23 18:47:37-03', '2026-08-24', 'Boleto', 139.90),
    ('31102274952', '2026-08-24 19:14:00-03', '2026-08-24', 'PIX', 849.70),
    ('88052764649', '2026-08-26 08:31:56-03', '2026-08-26', 'Cartão de Crédito', 559.80),
    ('16008992775', '2026-08-28 09:12:19-03', '2026-08-28', 'Cartão de Crédito', 694.97),
    ('96842556165', '2026-08-30 10:03:18-03', '2026-08-31', 'Boleto', 5798.00),
    ('16008992775', '2026-09-01 11:16:37-03', '2026-09-04', 'Boleto', 419.70),
    ('47234100079', '2026-09-03 12:09:57-03', '2026-09-06', 'Boleto', 2299.00),
    ('88052764649', '2026-09-04 13:00:19-03', '2026-09-04', 'PIX', 435.51),
    ('38318953094', '2026-09-06 14:24:17-03', '2026-09-06', 'PIX', 979.50),
    ('93811247602', '2026-09-08 15:50:59-03', '2026-09-08', 'PIX', 499.80),
    ('37230203052', '2026-09-10 16:18:08-03', '2026-09-10', 'Cartão de Crédito', 1138.80),
    ('43123708429', '2026-09-12 17:19:42-03', '2026-09-12', 'Cartão de Crédito', 843.88),
    ('13875482802', '2026-09-13 18:27:50-03', '2026-09-16', 'Boleto', 1999.00),
    ('37230203052', '2026-09-15 19:07:59-03', '2026-09-15', 'PIX', 265.43),
    ('65881277078', '2026-09-17 08:25:39-03', '2026-09-17', 'PIX', 292.35),
    ('88052764649', '2026-09-19 09:03:17-03', '2026-09-19', 'Cartão de Crédito', 3577.50),
    ('80352563864', '2026-09-21 10:54:47-03', '2026-09-21', 'Cartão de Débito', 327.49),
    ('37230203052', '2026-09-22 11:34:24-03', '2026-09-22', 'PIX', 255.22),
    ('38318953094', '2026-09-24 12:06:13-03', '2026-09-24', 'Cartão de Débito', 2357.60),
    ('24319532898', '2026-09-26 13:50:22-03', '2026-09-26', 'PIX', 10.58),
    ('31102274952', '2026-09-28 14:00:39-03', '2026-09-28', 'PIX', 309.80),
    ('15883406272', '2026-09-30 15:27:38-03', '2026-10-02', 'Boleto', 1898.90),
    ('43123708429', '2026-10-01 16:51:02-03', '2026-10-02', 'Boleto', 219.70),
    ('67740017503', '2026-10-03 17:38:37-03', '2026-10-03', 'PIX', 69.80),
    ('06326865536', '2026-10-05 18:08:59-03', '2026-10-05', 'PIX', 58.98),
    ('67740017503', '2026-10-07 19:08:32-03', '2026-10-07', 'Cartão de Débito', 849.70),
    ('65881277078', '2026-10-09 08:51:18-03', '2026-10-09', 'Cartão de Débito', 499.60),
    ('88052764649', '2026-10-10 09:48:14-03', '2026-10-10', 'PIX', 3896.80),
    ('95392108790', '2026-10-12 10:02:23-03', '2026-10-12', 'Cartão de Débito', 449.30),
    ('38309409474', '2026-10-14 11:39:10-03', '2026-10-14', 'Cartão de Crédito', 1212.30),
    ('38309409474', '2026-10-16 12:40:11-03', '2026-10-16', 'Cartão de Débito', 5856.80),
    ('96842556165', '2026-10-18 13:49:58-03', '2026-10-18', 'Cartão de Crédito', 376.95),
    ('80352563864', '2026-10-20 14:47:08-03', '2026-10-20', 'Cartão de Crédito', 692.34),
    ('44105328124', '2026-10-21 15:26:21-03', '2026-10-21', 'Cartão de Débito', 49.90),
    ('93811247602', '2026-10-23 16:44:37-03', '2026-10-23', 'Cartão de Crédito', 1587.90),
    ('93437066932', '2026-10-25 17:50:12-03', '2026-10-25', 'Cartão de Crédito', 599.70),
    ('16008992775', '2026-10-27 18:06:43-03', '2026-10-27', 'PIX', 730.54),
    ('24319532898', '2026-10-29 19:11:08-03', '2026-10-29', 'Cartão de Crédito', 4277.90),
    ('93811247602', '2026-10-30 08:49:10-03', '2026-10-31', 'Boleto', 4087.90),
    ('67740017503', '2026-11-03 10:56:49-03', '2026-11-03', 'PIX', 149.70),
    ('24319532898', '2026-11-17 18:50:55-03', '2026-11-17', 'Cartão de Débito', 135.19),
    ('95392108790', '2026-11-23 09:46:23-03', '2026-11-24', 'Boleto', 639.70)
) AS v (documento, data, data_pagamento, forma, valor)
JOIN public.pessoas c ON c.documento = v.documento
JOIN public.pedidos pe ON pe.id_pessoas = c.id_pessoas AND pe.data = v.data::timestamptz
ORDER BY pe.data;

-- Compras: uma por fornecedor por dia, agrupando as entradas de estoque iniciais.
-- A data da compra é a da primeira entrada do grupo.
INSERT INTO public.compras (data, id_pessoas)
SELECT v.data::timestamptz, f.id_pessoas
FROM (VALUES
    ('2026-05-04 08:25:00-03', '56789012000199'),
    ('2026-05-04 10:55:00-03', '23456789000100'),
    ('2026-05-04 14:43:00-03', '34567890000100'),
    ('2026-05-04 16:20:00-03', '12345678000100'),
    ('2026-05-05 10:31:00-03', '23456789000100'),
    ('2026-05-05 10:52:00-03', '45678901000100'),
    ('2026-05-05 13:08:00-03', '34567890000100'),
    ('2026-05-05 15:25:00-03', '56789012000199'),
    ('2026-05-06 08:13:00-03', '34567890000100'),
    ('2026-05-06 09:57:00-03', '56789012000199'),
    ('2026-05-06 17:47:00-03', '12345678000100'),
    ('2026-05-07 08:48:00-03', '45678901000100'),
    ('2026-05-07 11:55:00-03', '56789012000199'),
    ('2026-05-07 12:46:00-03', '23456789000100'),
    ('2026-05-08 08:07:00-03', '56789012000199'),
    ('2026-05-08 12:50:00-03', '34567890000100'),
    ('2026-05-08 16:39:00-03', '12345678000100'),
    ('2026-05-09 10:25:00-03', '12345678000100'),
    ('2026-05-09 12:07:00-03', '23456789000100'),
    ('2026-05-09 14:23:00-03', '45678901000100'),
    ('2026-05-10 08:28:00-03', '34567890000100'),
    ('2026-05-10 10:31:00-03', '45678901000100'),
    ('2026-05-10 11:09:00-03', '23456789000100'),
    ('2026-05-11 08:05:00-03', '34567890000100'),
    ('2026-05-11 12:25:00-03', '12345678000100'),
    ('2026-05-11 14:16:00-03', '56789012000199'),
    ('2026-05-11 17:18:00-03', '45678901000100'),
    ('2026-05-11 17:33:00-03', '23456789000100'),
    ('2026-05-12 08:38:00-03', '45678901000100'),
    ('2026-05-12 08:48:00-03', '12345678000100'),
    ('2026-05-12 17:50:00-03', '34567890000100'),
    ('2026-05-18 10:11:00-03', '12345678000100'),
    ('2026-05-18 15:50:00-03', '34567890000100'),
    ('2026-05-19 09:55:00-03', '23456789000100'),
    ('2026-05-21 10:09:00-03', '45678901000100'),
    ('2026-05-23 12:41:00-03', '56789012000199'),
    ('2026-05-24 12:43:00-03', '23456789000100'),
    ('2026-05-24 17:40:00-03', '34567890000100'),
    ('2026-05-25 08:35:00-03', '34567890000100'),
    ('2026-05-25 13:43:00-03', '56789012000199'),
    ('2026-05-25 15:54:00-03', '12345678000100')
) AS v (data, documento)
JOIN public.pessoas f ON f.documento = v.documento
ORDER BY v.data::timestamptz, f.id_pessoas;

-- Itens das compras (preco_unitario = custo, 60% do preço de venda do produto)
INSERT INTO public.compras_itens (id_compras, id_produtos, quantidade, preco_unitario)
SELECT co.id_compras, pr.id_produtos, v.quantidade, ROUND(pr.preco * 0.60, 2)
FROM (VALUES
    ('56789012000199', '2026-05-04 08:25:00-03', 'Sandália feminina de salto bloco', 15),
    ('56789012000199', '2026-05-04 08:25:00-03', 'Tênis casual feminino branco', 13),
    ('23456789000100', '2026-05-04 10:55:00-03', 'Saia jeans feminina curta', 20),
    ('34567890000100', '2026-05-04 14:43:00-03', 'Micro-ondas 32 L', 18),
    ('12345678000100', '2026-05-04 16:20:00-03', 'Arroz branco tipo 1 - pacote 5 kg', 58),
    ('23456789000100', '2026-05-05 10:31:00-03', 'Camisa social masculina manga longa', 9),
    ('23456789000100', '2026-05-05 10:31:00-03', 'Pijama adulto de malha duas peças', 15),
    ('45678901000100', '2026-05-05 10:52:00-03', 'Fone de ouvido Bluetooth intra-auricular', 10),
    ('34567890000100', '2026-05-05 13:08:00-03', 'Batedeira planetária 600 W', 7),
    ('56789012000199', '2026-05-05 15:25:00-03', 'Sapatênis masculino', 12),
    ('34567890000100', '2026-05-06 08:13:00-03', 'Fritadeira elétrica sem óleo 4 L', 14),
    ('34567890000100', '2026-05-06 08:13:00-03', 'Aspirador de pó vertical 1000 W', 10),
    ('56789012000199', '2026-05-06 09:57:00-03', 'Sapato social masculino de couro', 18),
    ('56789012000199', '2026-05-06 09:57:00-03', 'Sapatilha feminina bico fino', 18),
    ('12345678000100', '2026-05-06 17:47:00-03', 'Café torrado e moído - pacote 500 g', 82),
    ('45678901000100', '2026-05-07 08:48:00-03', 'Tablet 10 polegadas 64 GB', 11),
    ('56789012000199', '2026-05-07 11:55:00-03', 'Tênis de corrida masculino', 13),
    ('56789012000199', '2026-05-07 11:55:00-03', 'Botina de segurança com bico de aço', 20),
    ('23456789000100', '2026-05-07 12:46:00-03', 'Blusa de moletom com capuz unissex', 21),
    ('56789012000199', '2026-05-08 08:07:00-03', 'Tênis infantil com velcro', 7),
    ('34567890000100', '2026-05-08 12:50:00-03', 'Ferro de passar a vapor', 21),
    ('12345678000100', '2026-05-08 16:39:00-03', 'Macarrão espaguete de sêmola - pacote 500 g', 39),
    ('12345678000100', '2026-05-09 10:25:00-03', 'Biscoito cream cracker - pacote 350 g', 48),
    ('12345678000100', '2026-05-09 10:25:00-03', 'Feijão carioca tipo 1 - pacote 1 kg', 45),
    ('23456789000100', '2026-05-09 12:07:00-03', 'Jaqueta corta-vento unissex', 15),
    ('23456789000100', '2026-05-09 12:07:00-03', 'Kit 3 pares de meias esportivas', 20),
    ('23456789000100', '2026-05-09 12:07:00-03', 'Vestido midi floral feminino', 18),
    ('45678901000100', '2026-05-09 14:23:00-03', 'Smartwatch com monitor cardíaco', 23),
    ('45678901000100', '2026-05-09 14:23:00-03', 'Notebook 15,6 polegadas 8 GB RAM SSD 256 GB', 15),
    ('34567890000100', '2026-05-10 08:28:00-03', 'Ventilador de coluna 40 cm', 22),
    ('34567890000100', '2026-05-10 08:28:00-03', 'Fogão 4 bocas com acendimento automático', 15),
    ('45678901000100', '2026-05-10 10:31:00-03', 'Smart TV LED 50 polegadas 4K', 12),
    ('23456789000100', '2026-05-10 11:09:00-03', 'Calça jeans feminina cintura alta', 22),
    ('23456789000100', '2026-05-10 11:09:00-03', 'Camiseta masculina de algodão gola redonda', 16),
    ('34567890000100', '2026-05-11 08:05:00-03', 'Geladeira frost free duplex 375 L', 18),
    ('34567890000100', '2026-05-11 08:05:00-03', 'Liquidificador 1200 W com jarra de vidro', 12),
    ('12345678000100', '2026-05-11 12:25:00-03', 'Leite integral UHT - caixa 1 L', 56),
    ('56789012000199', '2026-05-11 14:16:00-03', 'Bota coturno feminina', 16),
    ('56789012000199', '2026-05-11 14:16:00-03', 'Chinelo de dedo unissex', 18),
    ('45678901000100', '2026-05-11 17:18:00-03', 'Smartphone 128 GB tela 6,5 polegadas', 17),
    ('23456789000100', '2026-05-11 17:33:00-03', 'Bermuda masculina de sarja', 13),
    ('45678901000100', '2026-05-12 08:38:00-03', 'Monitor LED 24 polegadas Full HD', 13),
    ('45678901000100', '2026-05-12 08:38:00-03', 'Roteador Wi-Fi dual band', 19),
    ('45678901000100', '2026-05-12 08:38:00-03', 'Caixa de som portátil à prova d''água', 16),
    ('45678901000100', '2026-05-12 08:38:00-03', 'Teclado e mouse sem fio - combo', 16),
    ('12345678000100', '2026-05-12 08:48:00-03', 'Molho de tomate tradicional - sachê 300 g', 73),
    ('12345678000100', '2026-05-12 08:48:00-03', 'Açúcar refinado - pacote 1 kg', 36),
    ('12345678000100', '2026-05-12 08:48:00-03', 'Farinha de trigo especial - pacote 1 kg', 63),
    ('12345678000100', '2026-05-12 08:48:00-03', 'Óleo de soja - garrafa 900 ml', 50),
    ('34567890000100', '2026-05-12 17:50:00-03', 'Máquina de lavar roupas 12 kg', 11),
    ('12345678000100', '2026-05-18 10:11:00-03', 'Óleo de soja - garrafa 900 ml', 17),
    ('34567890000100', '2026-05-18 15:50:00-03', 'Geladeira frost free duplex 375 L', 20),
    ('23456789000100', '2026-05-19 09:55:00-03', 'Camisa social masculina manga longa', 9),
    ('45678901000100', '2026-05-21 10:09:00-03', 'Notebook 15,6 polegadas 8 GB RAM SSD 256 GB', 13),
    ('45678901000100', '2026-05-21 10:09:00-03', 'Monitor LED 24 polegadas Full HD', 10),
    ('56789012000199', '2026-05-23 12:41:00-03', 'Tênis infantil com velcro', 5),
    ('56789012000199', '2026-05-23 12:41:00-03', 'Tênis de corrida masculino', 14),
    ('23456789000100', '2026-05-24 12:43:00-03', 'Blusa de moletom com capuz unissex', 17),
    ('34567890000100', '2026-05-24 17:40:00-03', 'Fritadeira elétrica sem óleo 4 L', 12),
    ('34567890000100', '2026-05-25 08:35:00-03', 'Liquidificador 1200 W com jarra de vidro', 8),
    ('56789012000199', '2026-05-25 13:43:00-03', 'Chinelo de dedo unissex', 15),
    ('12345678000100', '2026-05-25 15:54:00-03', 'Biscoito cream cracker - pacote 350 g', 5),
    ('12345678000100', '2026-05-25 15:54:00-03', 'Arroz branco tipo 1 - pacote 5 kg', 6)
) AS v (documento, data, descricao, quantidade)
JOIN public.pessoas f ON f.documento = v.documento
JOIN public.compras co ON co.id_pessoas = f.id_pessoas AND co.data = v.data::timestamptz
JOIN public.produtos pr ON pr.descricao = v.descricao
ORDER BY co.data, pr.id_produtos;

-- Entradas de estoque (tipo 'E'): uma por item de compra, com a data da compra,
-- anteriores a todos os pedidos. O filtro por documento limita a carga às compras
-- criadas por este script.
INSERT INTO public.movimentosprodutos (id_produtos, quantidade, tipo, data_movimento, id_compras_itens)
SELECT ci.id_produtos, ci.quantidade, 'E', co.data, ci.id_compras_itens
FROM public.compras_itens ci
JOIN public.compras co ON co.id_compras = ci.id_compras
JOIN public.pessoas f ON f.id_pessoas = co.id_pessoas
WHERE f.documento IN ('12345678000100', '23456789000100', '34567890000100', '45678901000100', '56789012000199')
ORDER BY co.data, ci.id_compras_itens;

-- Saídas de estoque (tipo 'S'): uma por item de pedido pendente ou entregue,
-- com a data do pedido. Pedidos cancelados não geram movimento.
-- O filtro por documento limita a carga aos pedidos criados por este script.
INSERT INTO public.movimentosprodutos (id_produtos, quantidade, tipo, data_movimento, id_pedidos_itens)
SELECT i.id_produtos, i.quantidade, 'S', pe.data, i.id_pedidos_itens
FROM public.pedidos_itens i
JOIN public.pedidos pe ON pe.id_pedidos = i.id_pedidos
JOIN public.pessoas c ON c.id_pessoas = pe.id_pessoas
WHERE pe.status IN ('Pendente', 'Entregue')
  AND c.documento IN (
    '43123708429', '80352563864', '13875482802', '38309409474', '95392108790',
    '44105328124', '88052764649', '47234100079', '24319532898', '96842556165',
    '93811247602', '31102274952', '06326865536', '16008992775', '38318953094',
    '15883406272', '37230203052', '67740017503', '93437066932', '65881277078'
  )
ORDER BY pe.data, i.id_pedidos_itens;

-- Estoque final = soma das entradas - soma das saídas (somente produtos desta carga)
UPDATE public.produtos p
SET estoque = m.saldo
FROM (
    SELECT id_produtos, SUM(CASE tipo WHEN 'E' THEN quantidade ELSE -quantidade END) AS saldo
    FROM public.movimentosprodutos
    GROUP BY id_produtos
) m
WHERE p.id_produtos = m.id_produtos
  AND p.descricao IN (
    'Arroz branco tipo 1 - pacote 5 kg',
    'Feijão carioca tipo 1 - pacote 1 kg',
    'Açúcar refinado - pacote 1 kg',
    'Café torrado e moído - pacote 500 g',
    'Óleo de soja - garrafa 900 ml',
    'Macarrão espaguete de sêmola - pacote 500 g',
    'Leite integral UHT - caixa 1 L',
    'Farinha de trigo especial - pacote 1 kg',
    'Biscoito cream cracker - pacote 350 g',
    'Molho de tomate tradicional - sachê 300 g',
    'Camiseta masculina de algodão gola redonda',
    'Calça jeans feminina cintura alta',
    'Camisa social masculina manga longa',
    'Vestido midi floral feminino',
    'Bermuda masculina de sarja',
    'Jaqueta corta-vento unissex',
    'Blusa de moletom com capuz unissex',
    'Saia jeans feminina curta',
    'Kit 3 pares de meias esportivas',
    'Pijama adulto de malha duas peças',
    'Geladeira frost free duplex 375 L',
    'Fogão 4 bocas com acendimento automático',
    'Máquina de lavar roupas 12 kg',
    'Micro-ondas 32 L',
    'Liquidificador 1200 W com jarra de vidro',
    'Batedeira planetária 600 W',
    'Aspirador de pó vertical 1000 W',
    'Ferro de passar a vapor',
    'Fritadeira elétrica sem óleo 4 L',
    'Ventilador de coluna 40 cm',
    'Smart TV LED 50 polegadas 4K',
    'Smartphone 128 GB tela 6,5 polegadas',
    'Notebook 15,6 polegadas 8 GB RAM SSD 256 GB',
    'Tablet 10 polegadas 64 GB',
    'Fone de ouvido Bluetooth intra-auricular',
    'Caixa de som portátil à prova d''água',
    'Monitor LED 24 polegadas Full HD',
    'Teclado e mouse sem fio - combo',
    'Smartwatch com monitor cardíaco',
    'Roteador Wi-Fi dual band',
    'Tênis de corrida masculino',
    'Tênis casual feminino branco',
    'Sapato social masculino de couro',
    'Sandália feminina de salto bloco',
    'Chinelo de dedo unissex',
    'Bota coturno feminina',
    'Sapatênis masculino',
    'Sapatilha feminina bico fino',
    'Tênis infantil com velcro',
    'Botina de segurança com bico de aço'
  );

COMMIT;

-- =====================================================================
-- Consultas de conferência (descomente para executar).
-- Os valores esperados consideram um banco que só contém esta carga.
-- =====================================================================
-- Contagens esperadas: 25, 51, 100, 230, 88, 41, 63, 269
-- SELECT (SELECT COUNT(*) FROM public.pessoas) AS pessoas,
--        (SELECT COUNT(*) FROM public.produtos) AS produtos,
--        (SELECT COUNT(*) FROM public.pedidos) AS pedidos,
--        (SELECT COUNT(*) FROM public.pedidos_itens) AS itens,
--        (SELECT COUNT(*) FROM public.pagamentos) AS pagamentos,
--        (SELECT COUNT(*) FROM public.compras) AS compras,
--        (SELECT COUNT(*) FROM public.compras_itens) AS itens_compras,
--        (SELECT COUNT(*) FROM public.movimentosprodutos) AS movimentos;
--
-- Pedidos por status e pagamentos por forma
-- SELECT status, COUNT(*) FROM public.pedidos GROUP BY status ORDER BY status;
-- SELECT forma, COUNT(*), SUM(valor) FROM public.pagamentos GROUP BY forma ORDER BY forma;
--
-- Pagamentos divergentes (esperado: nenhuma linha)
-- SELECT pe.id_pedidos, t.total, pg.valor, pe.data, pg.data
-- FROM public.pedidos pe
-- JOIN (SELECT id_pedidos, SUM(quantidade * preco_unitario) AS total
--       FROM public.pedidos_itens GROUP BY id_pedidos) t ON t.id_pedidos = pe.id_pedidos
-- LEFT JOIN public.pagamentos pg ON pg.id_pedidos = pe.id_pedidos
-- WHERE pg.id_pedidos IS NOT NULL AND (pg.valor <> t.total OR pg.data < pe.data::date);
--
-- Pedidos Pendente sem pagamento (esperado: 12 linhas)
-- SELECT pe.id_pedidos, pe.data FROM public.pedidos pe
-- LEFT JOIN public.pagamentos pg ON pg.id_pedidos = pe.id_pedidos
-- WHERE pe.status = 'Pendente' AND pg.id_pedidos IS NULL ORDER BY pe.data;
--
-- Estoque divergente dos movimentos ou negativo (esperado: nenhuma linha)
-- SELECT p.id_produtos, p.descricao, p.estoque, COALESCE(m.saldo, 0) AS saldo
-- FROM public.produtos p
-- LEFT JOIN (SELECT id_produtos, SUM(CASE tipo WHEN 'E' THEN quantidade ELSE -quantidade END) AS saldo
--            FROM public.movimentosprodutos GROUP BY id_produtos) m ON m.id_produtos = p.id_produtos
-- WHERE p.estoque <> COALESCE(m.saldo, 0) OR p.estoque < 0;
--
-- Movimento sem origem ou com duas origens (esperado: nenhuma linha)
-- SELECT * FROM public.movimentosprodutos
-- WHERE (id_pedidos_itens IS NULL AND id_compras_itens IS NULL)
--    OR (id_pedidos_itens IS NOT NULL AND id_compras_itens IS NOT NULL);
--
-- Saldo acumulado negativo em algum momento (esperado: nenhuma linha)
-- SELECT *
-- FROM (SELECT id_produtos, data_movimento,
--              SUM(CASE tipo WHEN 'E' THEN quantidade ELSE -quantidade END)
--                  OVER (PARTITION BY id_produtos ORDER BY data_movimento, id_movimentoprodutos) AS saldo
--       FROM public.movimentosprodutos) x
-- WHERE saldo < 0;
