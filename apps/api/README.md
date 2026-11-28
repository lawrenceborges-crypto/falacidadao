# Fala Cidadao API

API local sem dependencias externas para validar autenticacao, persistencia e contratos principais do prototipo.

## Executar

```bash
npm run api
```

URL padrao:

```text
http://localhost:3001
```

## Testar

```bash
npm run test:api
```

## Verificar prontidao de deploy

Antes de iniciar a API em producao, configure as variaveis reais no `.env` ou no ambiente do servidor e execute:

```bash
npm run deploy:check
```

Esse comando valida:

- configuracao obrigatoria de producao;
- segredo de token diferente do segredo local;
- e-mail em modo SMTP real;
- CORS restrito ao dominio informado;
- conexao com PostgreSQL;
- tabelas obrigatorias criadas.

## Dados persistidos

Sem `DATABASE_URL`, os dados ficam em:

```text
apps/api/data/db.json
```

Com `DATABASE_URL`, a API usa PostgreSQL.

## E-mail

Em desenvolvimento:

```bash
set EMAIL_DEMO_MODE=true
```

Com SMTP real:

```bash
set SMTP_HOST=smtp.seudominio.com.br
set SMTP_PORT=587
set SMTP_SECURE=false
set SMTP_USER=usuario-smtp
set SMTP_PASS=senha-smtp
set SMTP_FROM=falacidadao@jornaldeuberaba.com.br
```

Quando `EMAIL_DEMO_MODE=true` ou SMTP nao estiver configurado, o codigo de confirmacao volta na resposta da API apenas para teste local.

## Deploy em servidor

Modelos incluidos:

```text
deploy/api.production.env.example
infrastructure/nginx/falacidadao-api.conf
infrastructure/systemd/falacidadao-api.service
```

Sequencia recomendada:

```bash
npm install --prefix apps/api
npm run db:migrate
npm run deploy:check
npm run api
```

Em producao, rode a API por um servico permanente, como o modelo `systemd`, e publique HTTPS por um proxy, como o modelo `nginx`.

## Pautas de campo (dispositivos de reportagem)

Ingestao de notas, fotos, audios e videos enviados por smartphones de reportagem (piloto: Galaxy S26 com Modes and Routines + Tasker), com fila editorial, rascunho por IA e revisao humana.

- Codigo: `src/field-ingest.js` (rotas e regras) e `src/field-repository.js` (JSON/PostgreSQL)
- Teste: `npm run test:field`
- Guia completo: `docs/AUTOMACAO-GALAXY-S26.md`
