# Etapa 04 - E-mail Real de Confirmacao

Data: 09/07/2026

## Objetivo

Substituir o retorno simples de `demoEmailCode` por uma camada de envio de e-mail real via SMTP, mantendo modo demo apenas para desenvolvimento local.

## Implementado

- Servico SMTP em `apps/api/src/email-service.js`.
- Cadastro chama `sendEmailConfirmation` no fluxo PostgreSQL.
- Cadastro chama `sendEmailConfirmation` no fallback `db.json`.
- Quando SMTP esta configurado e `EMAIL_DEMO_MODE=false`, a API envia o codigo por SMTP.
- Quando SMTP nao esta configurado, ou `EMAIL_DEMO_MODE=true`, a API usa modo demo.
- O codigo de confirmacao continua armazenado apenas como hash.
- Expiracao de codigo permanece em 15 minutos.
- Limite de tentativas permanece aplicado.

## Variaveis de ambiente

```text
EMAIL_DEMO_MODE=true
SMTP_HOST=smtp.seudominio.com.br
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=usuario-smtp
SMTP_PASS=senha-smtp
SMTP_FROM=falacidadao@jornaldeuberaba.com.br
SMTP_HELO=falacidadao.local
```

## Como rodar em modo demo

```bash
set EMAIL_DEMO_MODE=true
npm.cmd run api:pg
```

Nesse modo, a resposta de cadastro inclui:

```json
{
  "email": {
    "sent": false,
    "mode": "demo",
    "demoEmailCode": "1234"
  }
}
```

## Como rodar com SMTP real

```bash
set EMAIL_DEMO_MODE=false
set SMTP_HOST=smtp.seudominio.com.br
set SMTP_PORT=587
set SMTP_SECURE=false
set SMTP_USER=usuario-smtp
set SMTP_PASS=senha-smtp
set SMTP_FROM=falacidadao@jornaldeuberaba.com.br
npm.cmd run api:pg
```

Nesse modo, a resposta de cadastro nao retorna o codigo de confirmacao.

## Teste criado

```text
tests/email-smtp-smoke.js
```

O teste sobe um servidor SMTP falso local e valida que:

- a API envia o e-mail via SMTP;
- a resposta indica `sent: true`;
- a resposta indica `mode: smtp`;
- o codigo nao aparece na resposta da API;
- a mensagem entregue contem o destinatario e texto de confirmacao.

## Validacao executada

```bash
npm.cmd test
npm.cmd run test:api:pg
npm.cmd run test:permissions
npm.cmd run test:email
```

Resultado:

- Auditoria local aprovada.
- API smoke test aprovada.
- API PostgreSQL smoke test aprovada.
- API permissions smoke test aprovada.
- SMTP smoke test aprovada.

## Status

Concluida.

## Proxima etapa recomendada

Etapa 05 - configuracao operacional de ambiente/segredos para producao.
