--
-- PostgreSQL database dump
--

-- Dumped from database version 12.22
-- Dumped by pg_dump version 17.0

--
-- Name: lojavirtual; Type: DATABASE; Schema: -; Owner: -
--
-- Executar com psql, conectado ao banco "postgres":
--   psql -U postgres -d postgres -v ON_ERROR_STOP=1 -f database/schema.sql
--

CREATE DATABASE lojavirtual WITH TEMPLATE = template0 ENCODING = 'UTF8';

\connect lojavirtual

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: pessoas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pessoas (
    id_pessoas bigint NOT NULL,
    nome character varying(100) NOT NULL,
    email character varying(250) NOT NULL,
    documento character varying(14) NOT NULL
);


--
-- Name: pessoas_id_pessoas_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.pessoas ALTER COLUMN id_pessoas ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.pessoas_id_pessoas_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: produtos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.produtos (
    id_produtos bigint NOT NULL,
    descricao character varying(120) NOT NULL,    
    preco numeric(18,2) NOT NULL,
    estoque numeric(18,4) DEFAULT 0 NOT NULL
);


--
-- Name: produtos_id_produtos_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.produtos ALTER COLUMN id_produtos ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.produtos_id_produtos_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: pagamentos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pagamentos (
    id_pagamentos bigint NOT NULL,
    id_pedidos bigint NOT NULL,
    data date NOT NULL,
    forma character varying(50) NOT NULL,
    valor numeric(18,2) NOT NULL
);


--
-- Name: pagamentos_id_pagamentos_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.pagamentos ALTER COLUMN id_pagamentos ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.pagamentos_id_pagamentos_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: pedidos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pedidos (
    id_pedidos bigint NOT NULL,
    data timestamp with time zone NOT NULL,
    status character varying(20) NOT NULL,
    id_pessoas bigint NOT NULL
);


--
-- Name: pedidos_id_pedidos_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.pedidos ALTER COLUMN id_pedidos ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.pedidos_id_pedidos_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: pedidos_itens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pedidos_itens (
    id_pedidos_itens bigint NOT NULL,
    id_pedidos bigint NOT NULL,
    id_produtos bigint NOT NULL,
    quantidade numeric(18,4) NOT NULL,
    preco_unitario numeric(18,2) NOT NULL
);


--
-- Name: pedidos_itens_id_pedidos_itens_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.pedidos_itens ALTER COLUMN id_pedidos_itens ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.pedidos_itens_id_pedidos_itens_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: compras; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.compras (
    id_compras bigint NOT NULL,
    data timestamp with time zone NOT NULL,
    id_pessoas bigint NOT NULL
);


--
-- Name: compras_id_compras_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.compras ALTER COLUMN id_compras ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.compras_id_compras_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: compras_itens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.compras_itens (
    id_compras_itens bigint NOT NULL,
    id_compras bigint NOT NULL,
    id_produtos bigint NOT NULL,
    quantidade numeric(18,4) NOT NULL,
    preco_unitario numeric(18,2) NOT NULL
);


--
-- Name: compras_itens_id_compras_itens_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.compras_itens ALTER COLUMN id_compras_itens ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.compras_itens_id_compras_itens_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);

--
-- Data for Name: pessoas; Type: TABLE DATA; Schema: public; Owner: -
--

-- (tabela sem registros no dump)


--
-- Data for Name: pagamentos; Type: TABLE DATA; Schema: public; Owner: -
--

-- (tabela sem registros no dump)


--
-- Data for Name: pedidos; Type: TABLE DATA; Schema: public; Owner: -
--

-- (tabela sem registros no dump)


--
-- Data for Name: pedidos_itens; Type: TABLE DATA; Schema: public; Owner: -
--

-- (tabela sem registros no dump)


--
-- Data for Name: produtos; Type: TABLE DATA; Schema: public; Owner: -
--

-- (tabela sem registros no dump)


--
-- Name: pessoas_id_pessoas_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pessoas_id_pessoas_seq', 1, false);


--
-- Name: produtos_id_produtos_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.produtos_id_produtos_seq', 1, false);


--
-- Name: pagamentos_id_pagamentos_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pagamentos_id_pagamentos_seq', 1, false);


--
-- Name: pedidos_id_pedidos_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pedidos_id_pedidos_seq', 1, false);


--
-- Name: pedidos_itens_id_pedidos_itens_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pedidos_itens_id_pedidos_itens_seq', 1, false);


--
-- Name: pessoas pessoas_documento_uk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pessoas
    ADD CONSTRAINT pessoas_documento_uk UNIQUE (documento);


--
-- Name: pessoas pessoas_email_uk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pessoas
    ADD CONSTRAINT pessoas_email_uk UNIQUE (email);


--
-- Name: pessoas pessoas_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pessoas
    ADD CONSTRAINT pessoas_pk PRIMARY KEY (id_pessoas);


--
-- Name: produtos produtos_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.produtos
    ADD CONSTRAINT produtos_pk PRIMARY KEY (id_produtos);


--
-- Name: pagamentos pagamentos_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagamentos
    ADD CONSTRAINT pagamentos_pk PRIMARY KEY (id_pagamentos);


--
-- Name: pedidos_itens pedidos_itens_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos_itens
    ADD CONSTRAINT pedidos_itens_pk PRIMARY KEY (id_pedidos_itens);


--
-- Name: pedidos pedidos_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_pk PRIMARY KEY (id_pedidos);

--
-- Name: compras compras_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compras
    ADD CONSTRAINT compras_pk PRIMARY KEY (id_compras);

--
-- Name: compras_itens compras_itens_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compras_itens
    ADD CONSTRAINT compras_itens_pk PRIMARY KEY (id_compras_itens);


--
-- Name: pessoas_nome_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pessoas_nome_idx ON public.pessoas USING btree (nome);


--
-- Name: pagamentos_id_pedidos_uk; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX pagamentos_id_pedidos_uk ON public.pagamentos USING btree (id_pedidos);


--
-- Name: pedidos_id_pessoas_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pedidos_id_pessoas_idx ON public.pedidos USING btree (id_pessoas);


--
-- Name: pedidos_itens_id_pedidos_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pedidos_itens_id_pedidos_idx ON public.pedidos_itens USING btree (id_pedidos);


--
-- Name: pedidos_itens_id_produtos_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pedidos_itens_id_produtos_idx ON public.pedidos_itens USING btree (id_produtos);

--
-- Name: compras_id_pessoas_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX compras_id_pessoas_idx ON public.compras USING btree (id_pessoas);

--
-- Name: compras_itens_id_compras_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX compras_itens_id_compras_idx ON public.compras_itens USING btree (id_compras);

--
-- Name: compras_itens_id_produtos_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX compras_itens_id_produtos_idx ON public.compras_itens USING btree (id_produtos);

--
-- Name: produtos_descricao_lower_uk; Type: INDEX; Schema: public; Owner: -
-- Descrição única sem diferenciar maiúsculas de minúsculas
--

CREATE UNIQUE INDEX produtos_descricao_lower_uk ON public.produtos USING btree (lower(descricao));


--
-- Name: pagamentos pagamentos_pedidos_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagamentos
    ADD CONSTRAINT pagamentos_pedidos_fk FOREIGN KEY (id_pedidos) REFERENCES public.pedidos(id_pedidos);


--
-- Name: pedidos pedidos_pessoas_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_pessoas_fk FOREIGN KEY (id_pessoas) REFERENCES public.pessoas(id_pessoas);


--
-- Name: pedidos_itens pedidos_itens_pedidos_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos_itens
    ADD CONSTRAINT pedidos_itens_pedidos_fk FOREIGN KEY (id_pedidos) REFERENCES public.pedidos(id_pedidos);


--
-- Name: pedidos_itens pedidos_itens_produtos_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pedidos_itens
    ADD CONSTRAINT pedidos_itens_produtos_fk FOREIGN KEY (id_produtos) REFERENCES public.produtos(id_produtos);

--
-- Name: compras compras_pessoas_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compras
    ADD CONSTRAINT compras_pessoas_fk FOREIGN KEY (id_pessoas) REFERENCES public.pessoas(id_pessoas);

--
-- Name: compras_itens compras_itens_compras_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compras_itens
    ADD CONSTRAINT compras_itens_compras_fk FOREIGN KEY (id_compras) REFERENCES public.compras(id_compras);

--
-- Name: compras_itens compras_itens_produtos_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compras_itens
    ADD CONSTRAINT compras_itens_produtos_fk FOREIGN KEY (id_produtos) REFERENCES public.produtos(id_produtos);

--
-- Name: movimentosprodutos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.movimentosprodutos (
	id_movimentoprodutos int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	id_produtos int8 NOT NULL,
	quantidade numeric(18, 4) NOT NULL,
	tipo varchar(1) NOT NULL,
	data_movimento timestamptz DEFAULT now() NOT NULL,
	id_pedidos_itens int8 NULL,
    id_compras_itens int8 NULL,
	CONSTRAINT movimentosprodutos_pk PRIMARY KEY (id_movimentoprodutos),
	CONSTRAINT movimentosprodutos_produtos_fk FOREIGN KEY (id_produtos) REFERENCES public.produtos(id_produtos),
	CONSTRAINT movimentosprodutos_pedidos_itens_fk FOREIGN KEY (id_pedidos_itens) REFERENCES public.pedidos_itens(id_pedidos_itens),
    CONSTRAINT movimentosprodutos_compras_itens_fk FOREIGN KEY (id_compras_itens) REFERENCES public.compras_itens(id_compras_itens)
);
CREATE INDEX movimentosprodutos_produto_data_idx ON public.movimentosprodutos (id_produtos,data_movimento);
CREATE INDEX movimentosprodutos_pedidos_itens_idx ON public.movimentosprodutos (id_pedidos_itens);
CREATE INDEX movimentosprodutos_compras_itens_idx ON public.movimentosprodutos (id_compras_itens);


--
-- PostgreSQL database dump complete
--

