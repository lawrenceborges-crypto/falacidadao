# Teste, Avaliacao e Auditoria - Aplicativo FalaCidadao

Data: 05/07/2026

## Escopo

- Prototipo local em `apps/falacidadao-commercial-reference`.
- Arquivos avaliados: `index.html`, `app.js`, `styles.css`, `termo-uso-privacidade.html`.
- Documentos de referencia: requisitos, plano de teste, criterios de aceite, migration PostgreSQL e relatorio de implementacao.

## Resultado geral

Status: aprovado como prototipo demonstrativo, reprovado para producao.

O prototipo cobre visualmente os principais fluxos: app cidadao, cadastro, confirmacao de e-mail, ERP de denuncias, publicidade, dashboard, LGPD e tela institucional. A estrutura de arquivos esta integra, os assets referenciados existem, os IDs principais nao estao duplicados, os alvos de navegacao internos existem e o JavaScript passou na checagem de sintaxe.

Ainda assim, a entrega nao deve ser tratada como aplicativo pronto para producao. Nao ha backend executavel, persistencia real, autenticacao real, controle de acesso real, testes automatizados nem validacao completa das regras criticas de LGPD, seguranca e publicidade.

## Testes executados

- Checagem de existencia dos arquivos principais.
- Checagem de assets referenciados por caminhos relativos.
- Checagem de IDs duplicados no HTML.
- Checagem de alvos `data-view` e `data-view-target`.
- Checagem dos espacos publicitarios obrigatorios.
- Checagem de sintaxe do `app.js` com `node --check`.
- Inspecao estatica dos formularios principais.
- Comparacao com requisitos, plano de testes e criterios de aceite.
- Inspecao da migration PostgreSQL para perfis, idempotencia de eventos e confirmacao de e-mail.

## Limitacoes do teste

- A abertura direta por `file://` foi bloqueada pela politica do navegador interno.
- A abertura por `localhost` tambem foi bloqueada no ambiente de navegador disponivel.
- Portanto, a validacao visual interativa em navegador nao foi concluida nesta sessao.
- Nao ha suite automatizada de testes no workspace.
- Nao ha banco PostgreSQL ativo ligado ao prototipo.

## Pontos aprovados

- `index.html`, `app.js`, `styles.css` e `termo-uso-privacidade.html` existem.
- Assets `falacidadao.png`, `jornal-de-uberaba-logo.jpg` e `jornal-de-uberaba-icon.jpg` existem.
- Nao foram encontrados caminhos absolutos `file:///` no prototipo atual.
- Os alvos internos de navegacao existem.
- Nao ha IDs duplicados no HTML.
- Os espacos de publicidade exigidos existem: abertura, inicial, cadastro/login, nova denuncia, midia, protocolo e acompanhamento.
- O envio de denuncia exige escolha entre anonima e identificada.
- O e-mail oficial `falacidadao@jornaldeuberaba.com.br` aparece no prototipo.
- O cadastro exibe aceite obrigatorio de termo e politica.
- A migration possui estrutura para `event_key` em impressoes e cliques.
- A migration inclui perfis Comercial, Marketing, BI/Gestao, Jornalismo e Administrador geral.

## Achados

### A-001 Perfis administrativos incompletos na interface

Severidade: alta.

Os requisitos RF-044 a RF-048 pedem perfis Comercial, Marketing, BI/Gestao, Jornalismo e Administrador geral. A migration inclui esses perfis, mas a interface de login/cadastro administrativo exibe apenas Administrador e Colaborador.

Impacto: o prototipo nao demonstra o controle por todos os perfis exigidos.

### A-002 Autenticacao demonstrativa com senhas fixas

Severidade: alta.

O arquivo `app.js` contem usuarios administrativos com senha fixa `1234`.

Impacto: aceitavel apenas em prototipo local. Em producao, isso seria falha critica de seguranca.

### A-003 Confirmacao de e-mail usa codigo fixo

Severidade: alta.

O fluxo de confirmacao aceita o codigo fixo `1234`.

Impacto: nao atende a estrategia real exigida de geracao segura, hash, expiracao, limite de tentativas e reenvio controlado.

### A-004 Tela LGPD nao permite alterar preferencias depois do cadastro

Severidade: alta.

O requisito RF-037 e o criterio AC-010 pedem que o cidadao consiga alterar permissoes depois do cadastro. A tela LGPD atual informa a regra, mas nao oferece formulario funcional de alteracao. O `app.js` possui listener opcional para `#consent-form`, mas esse formulario nao existe no HTML.

Impacto: criterio de aceite nao cumprido no prototipo.

### A-005 Data final anterior a data inicial nao e bloqueada no painel de anuncios

Severidade: media.

O plano de teste exige bloquear data final anterior a data inicial. O formulario possui campos `startsAt` e `endsAt`, mas o `app.js` nao compara as datas antes de cadastrar o anuncio.

Impacto: campanhas invalidas podem ser cadastradas na demonstracao.

### A-006 Periodo do anuncio nao controla exibicao no prototipo

Severidade: media.

O requisito RF-017 pede impedir exibicao fora do periodo configurado. A renderizacao atual filtra apenas `status === "active"` e nao valida `startsAt`/`endsAt`.

Impacto: anuncio ativo poderia aparecer fora do periodo contratado.

### A-007 Impressoes e cliques sao apenas contadores em memoria

Severidade: media.

O prototipo incrementa impressoes e cliques em memoria, sem persistencia, chave de evento do cliente ou idempotencia na camada visual.

Impacto: atende a demonstracao visual, mas nao prova AC-005, AC-006 e AC-027 em sistema real.

### A-008 Montagem HTML dinamica sem sanitizacao

Severidade: media.

O `app.js` usa `innerHTML` em varios pontos para renderizar dados de anuncios, usuarios, denuncias e conversas.

Impacto: seguro apenas enquanto todos os dados forem controlados no codigo. Ao conectar entradas reais de usuario, deve haver sanitizacao ou renderizacao via APIs de texto.

### A-009 Relatorio de implementacao ainda informa 13 tabelas

Severidade: baixa.

A migration cria 14 tabelas, mas `14-Implementation-Report.md` ainda informa que 13 tabelas devem aparecer na consulta.

Impacto: documentacao inconsistente com a migration.

## Recomendacoes

1. Incluir todos os perfis administrativos exigidos na interface e no fluxo de permissao.
2. Remover senhas fixas e codigo fixo quando houver backend real.
3. Implementar confirmacao de e-mail com hash, expiracao, tentativas e reenvio controlado.
4. Criar formulario real para alteracao posterior de preferencias LGPD.
5. Validar `endsAt >= startsAt` no painel de anuncios.
6. Filtrar anuncios por periodo de exibicao antes de renderizar.
7. Persistir impressoes e cliques com `event_key` idempotente.
8. Substituir renderizacoes sensiveis com `innerHTML` por criacao segura de elementos ou sanitizacao.
9. Corrigir o relatorio de implementacao para 14 tabelas.
10. Criar testes automatizados para cadastro, termo, denuncia, publicidade, LGPD e dashboard.

## Conclusao

O aplicativo esta adequado como referencia comercial e demonstracao navegavel, mas ainda nao esta pronto para implantacao real. A prioridade antes de producao deve ser seguranca, controle de acesso, LGPD alteravel, validacao de anuncios por periodo e persistencia real de eventos.
