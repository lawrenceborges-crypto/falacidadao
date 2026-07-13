# Item 03 - Storage de anexos pronto para producao

Data: 2026-07-09

## Objetivo

Preparar o armazenamento dos anexos para producao, evitando dependencia exclusiva do disco local do servidor.

## Implementado

- Modo local mantido para desenvolvimento e testes.
- Modo `s3` adicionado para storage externo compativel com S3, R2 ou MinIO.
- Validacao de producao passa a exigir `FALACIDADAO_STORAGE_PROVIDER=s3`.
- Validacao de producao passa a exigir:
  - `FALACIDADAO_S3_ENDPOINT`
  - `FALACIDADAO_S3_BUCKET`
  - `FALACIDADAO_S3_ACCESS_KEY_ID`
  - `FALACIDADAO_S3_SECRET_ACCESS_KEY`
- Upload de anexos usa adaptador de storage.
- Download de anexos usa adaptador de storage.
- Banco passou a registrar `storage_provider` em `api_report_attachments`.
- `.env.example` documenta as variaveis de storage.
- Checklist de deploy exibe o storage configurado.

## Arquivos principais

- `apps/api/src/server.js`
- `apps/api/src/config.js`
- `apps/api/sql/001_api_schema.sql`
- `apps/api/scripts/production-readiness.js`
- `.env.example`
- `tests/storage-config-smoke.js`
- `tests/api-attachments-smoke.js`
- `tests/deploy-readiness-smoke.js`
- `tests/ops-config-smoke.js`
- `package.json`

## Validacao executada

- `node --check apps/api/src/server.js`
- `node --check apps/api/src/config.js`
- `node --check tests/storage-config-smoke.js`
- `node --check tests/api-attachments-smoke.js`
- `npm.cmd run test:storage`
- `npm.cmd run test:attachments`
- `npm.cmd run test:deploy`
- `npm.cmd run test:ops`
- `node apps/api/scripts/migrate-postgres.js`
- `npm.cmd run test:reports`
- `npm.cmd run test:frontend`
- `npm.cmd test`

## Resultado

Item 03 implementado e validado. O aplicativo continua usando storage local em desenvolvimento, mas producao agora exige storage externo configurado antes do deploy.

## Como configurar em producao

Definir as variaveis:

```env
FALACIDADAO_STORAGE_PROVIDER=s3
FALACIDADAO_S3_ENDPOINT=https://endpoint-do-storage
FALACIDADAO_S3_BUCKET=falacidadao-anexos
FALACIDADAO_S3_REGION=auto
FALACIDADAO_S3_ACCESS_KEY_ID=...
FALACIDADAO_S3_SECRET_ACCESS_KEY=...
```

Depois validar:

```powershell
npm.cmd run test:storage
npm.cmd run test:deploy
```
