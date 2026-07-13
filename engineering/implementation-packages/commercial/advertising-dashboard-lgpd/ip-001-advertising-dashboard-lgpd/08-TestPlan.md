# Test Plan

## Publicidade no app

- Validar que cada tela obrigatória possui espaço publicitário.
- Validar que o app não quebra quando não houver anúncio ativo.
- Validar exibição de banner fixo.
- Validar rotação de banner quando houver múltiplos anúncios elegíveis.
- Validar card patrocinado com identificação visual.
- Validar fallback para publicidade institucional.
- Validar registro de impressão ao exibir anúncio.
- Validar registro de clique ao tocar no anúncio.
- Validar que o link não apaga dados já preenchidos na denúncia.

## Painel de publicidade

- Criar anúncio com dados válidos.
- Bloquear anúncio sem anunciante, título, imagem, posição, data inicial ou data final.
- Bloquear data final anterior à data inicial.
- Editar anúncio.
- Ativar, pausar e encerrar anúncio.
- Filtrar anúncios por status.
- Exibir contadores de impressões e cliques.
- Impedir acesso de perfis sem permissão.

## Dashboard

- Conferir usuários cadastrados.
- Conferir downloads de aplicativos.
- Conferir denúncias por mês.
- Conferir denúncias por período.
- Conferir denúncias por status.
- Conferir denúncias por categoria.
- Conferir denúncias por bairro/local.
- Conferir denúncias resolvidas, abertas e aguardando resposta.
- Conferir publicidades mais exibidas.
- Conferir publicidades mais clicadas.
- Validar filtros de data.

## LGPD e consentimentos

- Exigir aceite de Termos de Uso no cadastro.
- Exigir aceite de Política de Privacidade no cadastro.
- Permitir consentimentos opcionais independentes.
- Permitir alteração posterior das permissões.
- Registrar data, origem e versão dos consentimentos.
- Bloquear campanhas comerciais para usuários sem autorização compatível.

## Campanhas futuras

- Criar campanhas de e-mail em rascunho.
- Criar campanhas de WhatsApp em rascunho.
- Gerar destinatários respeitando bairro, categoria e consentimentos.
- Registrar status de destinatário.
- Validar preferências por canal.

## Segurança e privacidade

- Validar controle de acesso dos perfis Comercial, Marketing, BI/Gestão, Jornalismo e Administrador geral.
- Validar que dashboards usam dados agregados.
- Validar que dados sensíveis não aparecem para perfis indevidos.
- Validar idempotência de eventos por `event_key`.
