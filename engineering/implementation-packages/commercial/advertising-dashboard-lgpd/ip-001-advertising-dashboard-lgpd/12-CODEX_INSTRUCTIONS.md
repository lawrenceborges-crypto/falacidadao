# CODEX INSTRUCTIONS

## Implementação esperada

Ao implementar este pacote no código, seguir a arquitetura existente do FalaCidadao. Não criar uma arquitetura paralela para publicidade, dashboard ou consentimentos.

## Prioridade

1. MVP de publicidade no app.
2. Consentimentos LGPD no cadastro e preferências do cidadão.
3. Dashboard básico.
4. Perfis de acesso.
5. Painel completo de anúncios.
6. Segmentação e campanhas futuras.
7. Dashboards avançados, mapa de calor e automações.

## Banco

- Adicionar as tabelas listadas em `06-Database.md`.
- Adaptar FKs para os nomes reais das tabelas de usuários, denúncias, órgãos e categorias.
- Criar seeds para `advertisement_positions`.
- Garantir índices para consultas por período, status, posição e usuário.
- Manter auditoria dos consentimentos.

## API

- Usar os contratos de `07-OpenAPI.yaml` como base.
- Proteger endpoints administrativos por perfil.
- Deixar endpoints públicos de publicidade resilientes: quando não houver anúncio, retornar vazio sem erro.
- Registrar impressões e cliques com idempotência por `event_key`.

## App cidadão

- Inserir espaços de publicidade sem atrapalhar o fluxo de denúncia.
- Preservar dados digitados se o cidadão clicar em anúncio.
- Exibir fallback institucional quando configurado.
- Incluir consentimentos no cadastro de forma clara e separada.
- Permitir alteração posterior das permissões.

## Painel administrativo

- Comercial gerencia anúncios.
- Marketing gerencia campanhas e segmentos.
- BI/Gestão visualiza dashboards e relatórios.
- Jornalismo marca e acompanha denúncias que viraram reportagem.
- Administrador geral tem acesso total.

## Testes

- Cobrir regras LGPD, exibição de anúncios, métricas, permissões e dashboard básico.
- Incluir testes de acesso negado para perfis indevidos.
- Incluir testes de data inicial/final e status de anúncios.
