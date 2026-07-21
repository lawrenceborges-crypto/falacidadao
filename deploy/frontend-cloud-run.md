# Publicacao do frontend no Cloud Run

Este roteiro publica a interface web estatica do Fala Cidadao no Google Cloud Run.

## Estado esperado antes de iniciar

- API publicada e respondendo em:
  `https://falacidadao-api-831689792915.southamerica-east1.run.app/health`
- Frontend apontando para a API real em:
  `apps/falacidadao-commercial-reference/runtime-config.js`
- Repositorio GitHub atualizado.

## Publicar imagem do frontend

Execute no Cloud Shell do Google Cloud:

```bash
gcloud config set project falacidadao-502312
rm -rf falacidadao falacidadao.zip falacidadao-main
curl -L -o falacidadao.zip https://github.com/lawrenceborges-crypto/falacidadao/archive/refs/heads/main.zip
unzip falacidadao.zip
mv falacidadao-main falacidadao
cd falacidadao/apps/falacidadao-commercial-reference
gcloud builds submit --tag southamerica-east1-docker.pkg.dev/falacidadao-502312/falacidadao/falacidadao-web:latest .
```

## Criar ou atualizar o servico Cloud Run

Se o servico `falacidadao-web` ainda nao existir:

```bash
gcloud run deploy falacidadao-web \
  --image southamerica-east1-docker.pkg.dev/falacidadao-502312/falacidadao/falacidadao-web:latest \
  --region southamerica-east1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 0 \
  --max-instances 2
```

Se o servico ja existir, use o mesmo comando para implantar uma nova revisao.

## Testes apos publicar

1. Abrir a URL do `falacidadao-web` informada pelo Cloud Run.
2. Abrir `/health` na URL do frontend e confirmar `ok`.
3. Fazer login cidadao.
4. Registrar denuncia sem anexo.
5. Registrar denuncia com uma foto pequena.
6. Entrar no painel administrativo.
7. Abrir a denuncia nova e confirmar que o anexo aparece.

## Dominio final

Depois de validar a URL temporaria do Cloud Run, configurar o dominio:

`https://falacidadao.jornaldeuberaba.com.br`

Quando o dominio final estiver funcionando, atualizar o `CORS_ORIGIN` da API para:

```text
https://falacidadao.jornaldeuberaba.com.br
```
