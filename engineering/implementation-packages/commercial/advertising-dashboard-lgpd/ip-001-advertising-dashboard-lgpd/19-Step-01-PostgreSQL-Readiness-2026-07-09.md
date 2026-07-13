# Etapa 01 - PostgreSQL Real

Data: 09/07/2026

## Objetivo

Substituir a dependencia de banco local JSON por uma base PostgreSQL preparada para persistencia real.

## O que foi preparado

- `docker-compose.yml` com PostgreSQL 16.
- `.env.example` com `DATABASE_URL`.
- `apps/api/sql/001_api_schema.sql` com schema operacional da API.
- `apps/api/sql/002_seed_api_data.sql` com usuarios, anuncio e denuncia iniciais.
- `apps/api/scripts/migrate-postgres.js` para aplicar schema e dados iniciais.
- `tests/postgres-readiness.js` para validar se o banco esta pronto.
- Scripts na raiz:
  - `npm run db:up`
  - `npm run db:migrate`
  - `npm run test:db`

## Como executar

1. Abrir Docker Desktop.
2. Subir o banco:

```bash
npm.cmd run db:up
```

3. Aplicar migration e carga inicial:

```bash
npm.cmd run db:migrate
```

4. Validar:

```bash
npm.cmd run test:db
```

## Criterio para seguir para a etapa 02

A etapa 01 sera considerada pronta quando:

- Docker Desktop estiver rodando.
- `npm.cmd run db:up` subir o container PostgreSQL.
- `npm.cmd run db:migrate` concluir com sucesso.
- `npm.cmd run test:db` retornar `PostgreSQL pronto para a proxima etapa.`

## Bloqueio atual

Nesta sessao, o Docker CLI existe, mas o daemon Docker nao estava rodando:

```text
failed to connect to the docker API
```

Tambem houve bloqueio de rede/permissao ao baixar a dependencia `pg`.

Para nao bloquear a etapa, a migracao e a validacao foram ajustadas para usar o `psql` dentro do container Docker.
