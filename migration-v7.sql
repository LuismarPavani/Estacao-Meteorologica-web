-- Rode no Supabase > SQL Editor (depois do migration-v6.sql). Não apaga nada.
-- Estado de carga da bateria, enviado pelo firmware 3.12+ no campo charge_state:
-- 'battery' (na bateria), 'plugged' (na tomada), 'charging' (carregando), 'full' (carga completa)
-- ou null (ESP sem bateria ou sem placa UPS ativas, ou firmware antigo).
-- Sem esta coluna o painel continua recebendo as leituras, só não guarda o estado de carga.
alter table devices add column if not exists charge_state text;
