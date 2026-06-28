-- Modelo relacional sugerido para evoluir o JSON local para PostgreSQL/MySQL.
-- No prototipo atual, o backend usa database/data.json para simplificar o deploy inicial.

CREATE TABLE propriedades (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(180) NOT NULL,
  responsavel VARCHAR(180) NOT NULL,
  tipo VARCHAR(180),
  cidade VARCHAR(120),
  estado CHAR(2),
  telefone VARCHAR(40),
  email VARCHAR(180),
  observacoes TEXT
);

CREATE TABLE usuarios (
  id VARCHAR(40) PRIMARY KEY,
  nome VARCHAR(180) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  perfil VARCHAR(30) NOT NULL
);

CREATE TABLE funcionarios (
  id VARCHAR(40) PRIMARY KEY,
  nome VARCHAR(180) NOT NULL,
  telefone VARCHAR(40),
  salario DECIMAL(12, 2) NOT NULL DEFAULT 0
);

CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE movimentacoes (
  id VARCHAR(40) PRIMARY KEY,
  tipo VARCHAR(20) NOT NULL,
  data DATE NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  categoria VARCHAR(120) NOT NULL,
  origem VARCHAR(180),
  valor DECIMAL(12, 2) NOT NULL,
  observacao TEXT,
  despesa_link_id VARCHAR(40)
);

CREATE TABLE despesas (
  id VARCHAR(40) PRIMARY KEY,
  data DATE NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  categoria VARCHAR(120) NOT NULL,
  origem VARCHAR(180),
  valor DECIMAL(12, 2) NOT NULL,
  forma_pagamento VARCHAR(80),
  status VARCHAR(30),
  observacao TEXT,
  comprovante_nome VARCHAR(255),
  comprovante_file TEXT,
  funcionario_id VARCHAR(40) REFERENCES funcionarios(id)
);

CREATE TABLE epis (
  id VARCHAR(40) PRIMARY KEY,
  funcionario VARCHAR(180) NOT NULL,
  cargo VARCHAR(120),
  data DATE NOT NULL,
  epi_nome VARCHAR(180) NOT NULL,
  quantidade INTEGER NOT NULL,
  ca VARCHAR(80),
  observacao TEXT,
  confirmado BOOLEAN NOT NULL DEFAULT FALSE,
  data_confirmacao DATE
);

CREATE TABLE metas (
  id VARCHAR(40) PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  data_criacao DATE NOT NULL,
  prazo DATE NOT NULL,
  periodo VARCHAR(40),
  responsavel VARCHAR(180),
  status VARCHAR(40),
  observacao TEXT
);

CREATE TABLE meta_acoes (
  id VARCHAR(40) PRIMARY KEY,
  meta_id VARCHAR(40) NOT NULL REFERENCES metas(id) ON DELETE CASCADE,
  descricao TEXT NOT NULL,
  prazo DATE NOT NULL,
  status VARCHAR(40) NOT NULL
);
