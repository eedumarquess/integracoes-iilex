CREATE SCHEMA IF NOT EXISTS app_util;

CREATE TABLE IF NOT EXISTS public.acme_finalizados_json (
  id_documento SERIAL PRIMARY KEY,
  processo_judicial VARCHAR(4000) NULL,
  partes_processuais VARCHAR(4000) NULL
);

CREATE TABLE IF NOT EXISTS public.acme_documentos_status (
  id SERIAL PRIMARY KEY,
  npu VARCHAR(4000) NULL,
  status VARCHAR(4000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.acme_logs (
  id SERIAL PRIMARY KEY,
  id_documento_origem BIGINT NULL,
  npu VARCHAR(50) NULL,
  correlation_id VARCHAR(100) NULL,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  level_log VARCHAR(20) NOT NULL,
  modulo VARCHAR(100) NOT NULL,
  operacao VARCHAR(100) NOT NULL,
  mensagem VARCHAR(500) NOT NULL,
  id_externo VARCHAR(100) NULL,
  codigo_erro VARCHAR(100) NULL,
  detalhes_erro TEXT NULL,
  stack_trace TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_acme_logs_correlation_id ON public.acme_logs (correlation_id);

CREATE TABLE IF NOT EXISTS public.acme_audit_logs (
  id SERIAL PRIMARY KEY,
  level_log VARCHAR(20) NOT NULL,
  modulo VARCHAR(100) NULL,
  operacao VARCHAR(100) NOT NULL,
  usuario_id VARCHAR(100) NULL,
  ip_address VARCHAR(45) NULL,
  mensagem TEXT NOT NULL,
  dados_criptografados TEXT NULL,
  npu VARCHAR(50) NULL,
  id_externo VARCHAR(100) NULL,
  acao_critica VARCHAR(100) NULL,
  resultado VARCHAR(50) NULL,
  stack_trace TEXT NULL,
  log_timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  retention_until TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS app_util.acme_processos_espera (
  id INTEGER PRIMARY KEY,
  npu VARCHAR(255) NOT NULL,
  status VARCHAR(255) NOT NULL,
  idmanager_citacao VARCHAR(255) NULL,
  idmanager_inicial VARCHAR(255) NULL
);

CREATE TABLE IF NOT EXISTS app_util.pre_cap_fila (
  id_captura INTEGER PRIMARY KEY,
  n_processo VARCHAR(255) NOT NULL,
  data_autuacao TIMESTAMP NULL,
  data_captura TIMESTAMP NOT NULL,
  id_param_pesquisa INTEGER NOT NULL,
  portal VARCHAR(255) NOT NULL,
  tribunal VARCHAR(255) NOT NULL,
  id_status INTEGER NOT NULL,
  id_documento INTEGER NULL,
  link_processo VARCHAR(1000) NULL,
  id_param_manager INTEGER NULL,
  id_tipo_proc INTEGER NULL,
  classe_processual VARCHAR(255) NULL,
  data_atualizacao TIMESTAMP NOT NULL
);
