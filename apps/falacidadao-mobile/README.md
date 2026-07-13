# Fala Cidadao Mobile

Este pacote prepara o prototipo web do Fala Cidadao para empacotamento mobile com Capacitor.

## URL oficial

https://www.jornaldeuberaba.com.br/pagina/26/falacidadao

## Identificacao do app

- Nome: Fala Cidadao
- App ID: `br.com.jornaldeuberaba.falacidadao`
- Cliente: Jornal de Uberaba
- Suporte: falacidadao@jornaldeuberaba.com.br

## Passos para Android

1. Criar ou acessar a conta no Google Play Console.
2. Instalar Node.js, Java JDK e Android Studio.
3. Nesta pasta, executar `npm install`.
4. Executar `npm run add:android`.
5. Executar `npm run sync`.
6. Executar `npm run android`.
7. No Android Studio, gerar o pacote assinado `.aab`.
8. Enviar o `.aab` no Google Play Console.

## Comandos de build Android

Validar pacote de debug:

```bash
npm run build:android:debug
```

Gerar APK release:

```bash
npm run build:android:release
```

Gerar AAB para Google Play:

```bash
npm run bundle:android:release
```

Antes de publicar, troque a URL da API em:

```text
../falacidadao-commercial-reference/runtime-config.js
```

Use o modelo:

```text
../../deploy/mobile.runtime-config.production.example.js
```

## Passos para iPhone

1. Criar ou acessar a conta Apple Developer.
2. Usar um computador Mac com Xcode.
3. Nesta pasta, executar `npm install`.
4. Executar `npm run add:ios`.
5. Executar `npm run sync`.
6. Executar `npm run ios`.
7. No Xcode, configurar assinatura e gerar o envio para TestFlight/App Store.

## Observacao

Checklist detalhado de release:

```text
../../deploy/mobile-release-checklist.md
```

Para iOS, a validacao final precisa ser feita em macOS com Xcode e CocoaPods.
