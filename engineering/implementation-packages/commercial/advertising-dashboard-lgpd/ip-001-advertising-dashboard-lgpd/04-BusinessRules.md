# Business Rules

## Publicidade

- BR-001 Somente anúncios com status ativo podem ser exibidos no aplicativo.
- BR-002 Anúncio ativo só pode aparecer entre data inicial e data final.
- BR-003 Quando não houver anúncio ativo para uma tela, o app pode ocultar o espaço ou exibir publicidade institucional do Jornal de Uberaba.
- BR-004 Banner rotativo deve alternar entre anúncios elegíveis para a mesma posição.
- BR-005 Card patrocinado deve ser identificado visualmente como patrocinado.
- BR-006 Campanhas de utilidade pública podem ser priorizadas em situações definidas pela administração.
- BR-007 Impressões devem ser registradas por anúncio, posição, tela, usuário quando identificado e data/hora.
- BR-008 Cliques devem ser registrados por anúncio, posição, usuário quando identificado, data/hora e destino.
- BR-009 Link de destino deve abrir fora do fluxo crítico de envio de denúncia para não causar perda de dados preenchidos.

## LGPD

- BR-010 Termos de Uso e Política de Privacidade são obrigatórios para cadastro.
- BR-011 Consentimentos de marketing e comunicação são opcionais e independentes.
- BR-012 Nenhuma campanha comercial pode ser enviada a cidadão sem consentimento compatível.
- BR-013 O cidadão pode revogar consentimentos a qualquer momento.
- BR-014 A revogação deve bloquear novos envios daquele tipo de comunicação.
- BR-015 O sistema deve registrar data, origem e versão do termo/política aceitos.
- BR-016 Segmentações devem respeitar finalidade informada ao cidadão.
- BR-017 Dados pessoais em relatórios devem ser minimizados; dashboards estratégicos devem usar agregações sempre que possível.

## Campanhas

- BR-018 Atualização de denúncia e protocolo recebido dependem de autorização para informações sobre denúncias.
- BR-019 Notícias, campanhas institucionais e comunicados comerciais dependem da autorização correspondente.
- BR-020 WhatsApp, e-mail, push e SMS devem respeitar preferência por canal.
- BR-021 Campanhas devem registrar público-alvo, canal, responsável, status e destinatários.
- BR-022 Destinatários devem registrar status: pendente, enviado, entregue, falhou, cancelado ou opt-out.

## Dashboard

- BR-023 Indicadores de denúncia devem considerar filtros de período.
- BR-024 Denúncias resolvidas são aquelas em status final de solução.
- BR-025 Denúncias em aberto são aquelas ainda não resolvidas.
- BR-026 Denúncias aguardando resposta são aquelas pendentes de retorno de órgão público, cidadão ou equipe responsável.
- BR-027 Tempo médio de resposta mede a diferença entre abertura e primeira resposta registrada.
- BR-028 Tempo médio de solução mede a diferença entre abertura e conclusão.
- BR-029 Denúncia que virou reportagem deve ter marcação editorial explícita.

## Acesso

- BR-030 Comercial pode gerenciar anúncios e consultar métricas comerciais.
- BR-031 Marketing pode gerenciar campanhas, segmentos e preferências, sem alterar denúncias.
- BR-032 BI/Gestão pode visualizar dashboards e relatórios agregados.
- BR-033 Jornalismo pode marcar denúncias como pauta/reportagem e acompanhar indicadores editoriais.
- BR-034 Administrador geral pode executar todas as ações administrativas.
- BR-035 O aceite de Termos, Responsabilidade, Consentimento e Política de Privacidade deve ser único, obrigatório e registrar a versão vigente.
- BR-036 A denúncia deve ser classificada obrigatoriamente como anônima ou identificada antes do envio.
- BR-037 Denúncia anônima não deve exibir a identidade do cidadão para fluxos operacionais comuns, preservadas hipóteses legais e auditoria segura.
- BR-038 Denúncia identificada pode vincular o cidadão ao protocolo e permitir comunicação sobre andamento.
