# Auditoria - Modulo Comercial, Publicidade, Dashboard, LGPD e Banco Estrategico

Data da auditoria: 03/07/2026

## Escopo auditado

- Interface local de referencia em `apps/falacidadao-commercial-reference`.
- Termo de Uso, Responsabilidade, Consentimento e Politica de Privacidade.
- Migration PostgreSQL `13-PostgreSQL-Migration.sql`.
- Relatorio de implementacao `14-Implementation-Report.md`.
- Documentacao funcional e tecnica do pacote.

## Resultado geral

Status: aprovado com pendencias.

O modulo esta organizado como demonstracao local e pacote tecnico. A interface cobre publicidade, onboarding, termo, confirmacao de e-mail, painel de anuncios, dashboard, LGPD e tela Sobre. A migration cobre as tabelas principais e versoes legais.

Ainda existem pontos que devem ser corrigidos antes de considerar a entrega pronta para implantacao real.

## Achados

### A-001 Divergencia na contagem de tabelas

Severidade: media.

A migration cria 14 tabelas:

- `advertisement_positions`
- `advertisements`
- `advertisement_impressions`
- `advertisement_clicks`
- `app_downloads`
- `user_marketing_consents`
- `legal_document_versions`
- `user_identity_onboarding`
- `user_segments`
- `notification_preferences`
- `email_campaigns`
- `whatsapp_campaigns`
- `campaign_recipients`
- `access_profiles`

O relatorio `14-Implementation-Report.md` informa que a consulta deve retornar 13 tabelas. O documento deve ser ajustado para 14 tabelas.

### A-002 Caminho absoluto da logomarca

Severidade: media.

A interface referencia a logomarca por caminho absoluto:

`file:///C:/Users/USER/Pictures/falacidadao.png`

Isso funciona na maquina atual, mas nao funciona em outro computador, hospedagem web ou ambiente mobile. Para entrega real, a imagem deve ser copiada para uma pasta de assets do projeto e referenciada por caminho relativo.

### A-003 Demonstracao local nao substitui sistema real

Severidade: alta.

O workspace nao contem backend, app mobile, painel administrativo real ou API executavel. A entrega atual e uma interface local de referencia e documentacao tecnica. Para producao, sera necessario integrar em codigo real.

### A-004 Migration usa `user_id` sem chave estrangeira real

Severidade: media.

As tabelas usam `user_id UUID`, mas nao ha FK para uma tabela real de usuarios. Isso foi esperado porque o schema real nao esta no workspace, mas deve ser corrigido na integracao.

### A-005 Codigo de confirmacao de e-mail precisa de estrategia de seguranca

Severidade: alta.

A tabela `user_identity_onboarding` possui campos para confirmacao de e-mail. Antes da implantacao real, falta definir:

- geracao segura do codigo de 4 numeros;
- armazenamento apenas do hash do codigo;
- validade/expiracao do codigo;
- limite de tentativas;
- regra de reenvio;
- controle de acesso;
- auditoria de confirmacao.

### A-006 Consentimentos opcionais e obrigatorios precisam ser separados no backend real

Severidade: media.

Na tela, parte dos aceites e obrigatoria e parte e opcional. No backend real, essa distincao precisa ser validada para impedir conclusao de cadastro sem os aceites obrigatorios, sem forcar consentimentos opcionais.

### A-007 Termo juridico precisa de revisao legal

Severidade: alta.

O termo foi incorporado conforme texto fornecido, com data de 01/07/2026. Antes de uso publico, recomenda-se revisao juridica, especialmente nos pontos de confirmacao de e-mail, grupo economico, comunicacoes comerciais e limitacao de responsabilidade.

### A-008 Sem testes automatizados

Severidade: media.

Nao ha suite de testes automatizados neste workspace para validar:

- comportamento da Splash;
- abertura do termo;
- obrigatoriedade dos aceites;
- regras de consentimento;
- integridade da migration;
- renderizacao da interface.

### A-009 Sem validacao visual automatizada

Severidade: baixa.

A abertura via `file://` no navegador interno foi bloqueada pela politica do ambiente. A validacao visual deve ser feita manualmente no navegador local ou com servidor local quando houver app real.

## Pontos verificados

- Arquivo `index.html` existe.
- Arquivo `styles.css` existe.
- Arquivo `app.js` existe.
- Arquivo `termo-uso-privacidade.html` existe.
- Link para o termo foi incluido na tela de cadastro e confirmacao de e-mail.
- Data do termo foi ajustada para 01/07/2026.
- Migration inclui `legal_document_versions`.
- Migration inclui `user_identity_onboarding`.
- Migration inclui campos de confirmacao de e-mail no onboarding.
- Migration inclui perfis administrativos.

## Riscos

- Implantar a demonstracao como se fosse sistema real.
- Usar logomarca por caminho local absoluto.
- Implementar codigo de confirmacao sem expiracao, limite de tentativas ou armazenamento seguro.
- Executar migration sem adaptar FKs ao banco real.
- Usar consentimentos opcionais como se fossem obrigatorios.
- Publicar termo sem revisao juridica.

## Recomendacoes

1. Corrigir o relatorio para informar 14 tabelas.
2. Copiar a logomarca para assets do projeto e trocar o caminho absoluto por caminho relativo.
3. Integrar a interface ao projeto real do FALACIDADÃO quando o codigo fonte estiver disponivel.
4. Adaptar `user_id`, `created_by` e demais referencias para FKs reais.
5. Definir politica de seguranca para codigo de confirmacao de e-mail.
6. Criar testes automatizados para termo, aceite, consentimentos e migration.
7. Submeter o termo a revisao juridica antes de uso publico.

## Conclusao

Auditoria concluida.

O material esta adequado como prototipo tecnico e especificacao de implementacao, mas ainda nao esta pronto para producao sem os ajustes indicados.
