# Etapa 03 - Permissoes Reais por Perfil

Data: 09/07/2026

## Objetivo

Aplicar controle de acesso por permissao nas rotas administrativas da API.

## Implementado

- `general_admin` possui acesso total.
- `commercial` possui:
  - `ads:read`
  - `ads:write`
  - `metrics:commercial`
- `bi_management` possui:
  - `dashboard:read`
  - `reports:aggregate`
- `marketing` permanece sem acesso a anuncios/dashboard nesta etapa.
- `journalism` permanece sem acesso a anuncios/dashboard nesta etapa.
- `citizen` continua bloqueado em rotas administrativas.

## Rotas protegidas

- `GET /admin/advertisements` exige `ads:read`.
- `POST /admin/advertisements` exige `ads:write`.
- `PATCH /admin/advertisements/:id` exige `ads:write`.
- `GET /admin/dashboard/summary` exige `dashboard:read`.

## Teste criado

```text
tests/api-permissions-smoke.js
```

O teste valida:

- Comercial lista anuncios.
- Comercial cria anuncio.
- BI/Gestao acessa dashboard.
- Comercial nao acessa dashboard.
- Marketing nao acessa anuncios.
- BI/Gestao nao acessa anuncios.
- Jornalismo nao acessa anuncios.
- Cidadao nao acessa anuncios.

## Validacao executada

```bash
npm.cmd test
npm.cmd run test:api:pg
npm.cmd run test:permissions
```

Resultado:

- Auditoria local aprovada.
- API smoke test aprovada.
- API PostgreSQL smoke test aprovada.
- API permissions smoke test aprovada.

## Status

Concluida.

## Proxima etapa recomendada

Etapa 04 - envio real de e-mail para confirmacao de cadastro.
