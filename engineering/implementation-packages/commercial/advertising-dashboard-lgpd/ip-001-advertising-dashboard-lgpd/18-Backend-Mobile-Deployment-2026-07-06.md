# Implantacao Backend/API, Persistencia e Mobile Nativo

Data: 06/07/2026

## Status

Backend/API local implantado, banco persistente inicializado, autenticacao real aplicada em API, integracao inicial com o prototipo web criada e projetos nativos Android/iOS gerados via Capacitor.

## Backend/API

Criado em:

```text
apps/api
```

Arquivos principais:

- `apps/api/src/server.js`
- `apps/api/package.json`
- `apps/api/README.md`
- `apps/api/data/db.json`

Recursos implementados:

- API HTTP executavel sem dependencias externas.
- Banco local persistente em JSON.
- Hash de senha com PBKDF2.
- Token assinado com HMAC e expiracao.
- Login real por `/auth/login`.
- Cadastro de cidadao por `/auth/register`.
- Confirmacao de e-mail por `/auth/email-confirmation/confirm`.
- Consulta e atualizacao LGPD por `/users/me/marketing-consents`.
- Servico de anuncios por `/advertisements/serve`.
- Registro idempotente de impressoes e cliques.
- CRUD administrativo basico de anuncios.
- Dashboard administrativo agregado.
- Controle administrativo minimo por perfil.

## Integracao com prototipo web

O arquivo `apps/falacidadao-commercial-reference/app.js` passou a tentar usar a API em:

- login do cidadao;
- login administrativo;
- salvamento de preferencias LGPD;
- cadastro administrativo de anuncios.

Se a API local nao estiver ativa, o prototipo preserva fallback demonstrativo local.

## Mobile nativo

Pacote mobile:

```text
apps/falacidadao-mobile
```

Projetos gerados:

- `apps/falacidadao-mobile/android`
- `apps/falacidadao-mobile/ios`

Capacitor alinhado em:

```text
@capacitor/core 8.4.1
@capacitor/android 8.4.1
@capacitor/ios 8.4.1
@capacitor/cli 8.4.1
```

Comandos executados:

```bash
npm install --cache ..\..\.npm-cache
npm run add:android
npm run add:ios
npm run sync
npm audit fix --force --cache ..\..\.npm-cache
npm install @capacitor/core@8.4.1 @capacitor/android@8.4.1 @capacitor/ios@8.4.1 --save --cache ..\..\.npm-cache
npm run sync
```

## Validacoes executadas

```bash
npm test
npm audit --cache ..\..\.npm-cache
npm exec cap -- doctor
```

Resultados:

- Auditoria do prototipo aprovada.
- Smoke test da API aprovado.
- Dependencias mobile sem vulnerabilidades reportadas pelo npm audit.
- Android validado pelo Capacitor Doctor.
- iOS gerado, mas sem validacao final de build porque Xcode nao esta instalado neste Windows.

## Como executar

API:

```bash
npm run api
```

Prototipo web:

```bash
npm start
```

Testes:

```bash
npm test
```

Mobile:

```bash
cd apps/falacidadao-mobile
npm run sync
npm run android
npm run ios
```

Observacao: `npm run ios` exige macOS com Xcode e CocoaPods.

## Limites restantes para producao

- Trocar banco JSON local por PostgreSQL em ambiente real.
- Ligar a API a um dominio/HTTPS e configurar segredo de token em variavel segura.
- Implementar envio real de e-mail/WhatsApp.
- Criar politicas completas de autorizacao por perfil no backend.
- Rodar build Android em Android Studio com assinatura.
- Rodar build iOS em macOS com Xcode, CocoaPods e conta Apple Developer.
