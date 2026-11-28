# Automação de reportagem de campo com Galaxy S26 (Pautas de Campo)

## 1. Objetivo

Transformar o smartphone do repórter (piloto: Samsung Galaxy S26) em um **terminal de produção de campo** integrado à API do Fala Cidadão / Rede Correio:

```
Rua (S26) → API /field/ingest → fila editorial → rascunho por IA → revisão humana → CMS / publicação
```

O aparelho apenas **captura e envia**. A lógica de negócio, a IA, a auditoria e os dados ficam no backend próprio. Assim reduzimos a dependência de recursos do fabricante, que podem mudar, ser cobrados ou variar por região.

## 2. Arquitetura

| Camada | Componente | Responsabilidade |
|---|---|---|
| Aparelho: gatilhos | Modes and Routines (nativo Samsung) | Ativar o "Modo Reportagem" por local, horário, NFC ou atalho |
| Aparelho: integração | Tasker ou MacroDroid | Ler a mídia, montar o JSON, enviar por HTTP com fila de reenvio |
| API | `apps/api/src/field-ingest.js` | Validação, idempotência, rotas e IA editorial |
| Persistência | `apps/api/src/field-repository.js` | JSON local (protótipo) ou PostgreSQL (produção) |
| Storage | Local, S3 ou GCS (configuração existente) | Mídias em `field/<deviceId>/<itemId>.<ext>` |
| Gestão da frota | Samsung Knox (recomendado a partir de 5 aparelhos) | Políticas, bloqueio remoto, apps obrigatórios |

### Modelo de dados

- `api_field_devices`: aparelho vinculado a um usuário da equipe. Guarda **apenas o hash SHA-256 da chave** e um prefixo para identificação. Status `active` ou `revoked`, mais `last_seen_at`.
- `api_field_items`: item capturado (`note`, `photo`, `audio` ou `video`), com texto, transcrição, geolocalização, metadados da mídia, status editorial e rascunho (JSONB). A restrição `UNIQUE (device_id, client_id)` garante a idempotência.

### Fluxo de status

```
received → draft_generated → approved
                          ↘ discarded
(approved/discarded podem voltar para received)
```

## 3. Endpoints

| Método | Rota | Autenticação | Permissão |
|---|---|---|---|
| POST | `/field/ingest` | Header `X-Device-Key` | dispositivo ativo |
| GET | `/admin/field-devices` | Bearer | `field:manage` (admin geral) |
| POST | `/admin/field-devices` | Bearer | `field:manage` |
| POST | `/admin/field-devices/:id/revoke` | Bearer | `field:manage` |
| GET | `/admin/field-items?status=received` | Bearer | `field:read` (jornalismo) |
| GET | `/admin/field-items/:id/media` | Bearer | `field:read` |
| POST | `/admin/field-items/:id/generate-draft` | Bearer | `field:write` |
| PATCH | `/admin/field-items/:id/status` | Bearer | `field:write` |

### Payload de `/field/ingest`

```json
{
  "clientId": "s26-1764325200-IMG_20261128.jpg",
  "kind": "photo",
  "text": "Anotação do repórter (opcional)",
  "transcript": "Transcrição feita no aparelho (opcional)",
  "capturedAt": 1764325200,
  "latitude": -19.7477,
  "longitude": -47.9392,
  "accuracy": 8,
  "locationLabel": "Centro, Uberaba",
  "fileName": "IMG_20261128.jpg",
  "mimeType": "image/jpeg",
  "dataBase64": "<conteúdo em base64>"
}
```

- `clientId` é **obrigatório** e serve como chave de idempotência. Se o mesmo `clientId` for reenviado pelo mesmo aparelho, a API devolve `200` com `duplicated: true` em vez de duplicar o item. Isso permite usar uma fila offline com reenvio sem medo.
- `capturedAt` aceita ISO 8601 ou epoch em segundos ou milissegundos.
- `kind` é inferido pelo `mimeType` quando omitido. Sem arquivo, o item vira `note`.
- Tipos aceitos: JPEG, PNG, WebP e HEIC; M4A/MP4, AAC, MP3, OGG, WebM, WAV e 3GP (áudio); MP4 e WebM (vídeo).
- O limite por mídia vem de `FALACIDADAO_FIELD_MAX_MEDIA_BYTES` (padrão de 8 MB). O base64 aumenta o tamanho em cerca de 33%, então o limite precisa caber em `FALACIDADAO_MAX_JSON_BODY_BYTES`.

Respostas: `201` (criado), `200` (duplicado), `400` (validação), `401` (chave inválida ou revogada).

## 4. Provisionamento de um aparelho

1. O administrador geral cria o dispositivo:

```bash
curl -X POST https://API/admin/field-devices \
  -H "Authorization: Bearer <token-admin>" -H "Content-Type: application/json" \
  -d '{"label":"Galaxy S26 - Reporter 01","userId":"<id-do-jornalista>"}'
```

2. A resposta traz `deviceKey` (formato `fcd_...`) **uma única vez**. Cadastre a chave no Tasker como variável protegida e não a envie por WhatsApp nem por e-mail.
3. Se o aparelho for perdido ou trocado, use `POST /admin/field-devices/:id/revoke`. O bloqueio é imediato.

## 5. Configuração no Galaxy S26 (piloto)

> Os nomes de ações e variáveis do Tasker e do Modes and Routines podem mudar entre versões. Valide na versão instalada antes de padronizar para a equipe.

### 5.1 Modo Reportagem (Modes and Routines, nativo)

- **Gatilhos:** atalho na tela inicial ou tag NFC no crachá. Opcionalmente, chegada a um local cadastrado.
- **Ações:** não perturbe com exceções para a chefia de reportagem, localização ativa, brilho alto e início da tarefa do Tasker "Monitorar pasta de campo".

### 5.2 Tarefa "Enviar item de campo" (Tasker)

1. Gatilho: novo arquivo em uma pasta dedicada (ex.: `DCIM/Campo` ou `Recordings/Campo`). Evite monitorar a galeria inteira, para não enviar fotos pessoais.
2. Obter a localização (latitude, longitude e precisão).
3. Ler o arquivo como base64 (ação de leitura binária do Tasker).
4. Montar o `clientId` com `s26-<epoch>-<nomeDoArquivo>`.
5. Fazer uma requisição HTTP `POST` para `/field/ingest` com os headers `Content-Type: application/json` e `X-Device-Key: <chave>`.
6. Em caso de falha de rede, guardar na fila e reenviar quando houver Wi-Fi ou 5G. A idempotência evita duplicação.
7. Ao receber `201` ou `200`, mover o arquivo para `Campo/Enviados`.

### 5.3 Nota rápida por voz ou texto

Um atalho que abre um diálogo de texto (ou ditado) e envia `kind: "note"` com o texto. Se a transcrição for feita no próprio aparelho, envie o resultado no campo `transcript`.

## 6. IA editorial

`POST /admin/field-items/:id/generate-draft` aceita `{"relatedItemIds": [...]}` para consolidar vários itens da mesma pauta (nota, fotos e áudio transcrito) em um único rascunho.

- Usa os provedores já configurados na API (`OPENAI_API_KEY`, `GEMINI_API_KEY` ou `ANTHROPIC_API_KEY`), na mesma ordem da geração de matérias das denúncias.
- O prompt proíbe inventar fatos e manda marcar lacunas com `[CONFIRMAR: ...]`.
- Sem provedor configurado, ou se ele falhar, é gerado um rascunho local estruturado (`provider: "local"`).
- O rascunho **nunca é publicado automaticamente**: precisa de `PATCH /status` com `approved` por um usuário de jornalismo, e a API registra `reviewedBy`.

## 7. Segurança, LGPD e sigilo da fonte

- **Chaves de dispositivo** com 256 bits de entropia, guardadas apenas como hash e revogáveis individualmente. Cada uso atualiza `last_seen_at`.
- **Auditoria:** eventos `field_item_received`, `field_device_created`, `field_device_revoked`, `field_draft_generated` e `field_item_status_changed` são registrados em log JSON estruturado (stdout, pronto para o Cloud Logging).
- **Sigilo da fonte (CF, art. 5º, XIV):** o envio de transcrições e anotações para IA de terceiros só deve ser habilitado com contrato e política de retenção adequados. Para pautas sensíveis, mantenha o item sem gerar rascunho por IA.
- **Dados pessoais em fotos e áudios:** o acesso à fila é restrito aos perfis `journalism` e `general_admin`. Cidadãos e outros perfis recebem `403`.
- **Aparelho perdido:** revogue a chave e use o bloqueio ou a limpeza remota (Knox ou Find My Mobile).

## 8. Testes

```bash
npm run test:field          # fluxo completo em modo JSON
FIELD_TEST_DATABASE_URL=postgres://... node tests/field-ingest-smoke.js   # mesmo fluxo em PostgreSQL
npm test                    # suíte padrão (inclui pautas de campo)
```

## 9. Checklist de homologação

- [ ] Migration aplicada (`npm run db:migrate`) e `npm run deploy:check` reconhecendo `api_field_devices` e `api_field_items`
- [ ] Dispositivo criado e chave cadastrada no Tasker
- [ ] Envio de nota, foto e áudio a partir do S26 com rede móvel
- [ ] Reenvio após o modo avião sem duplicar itens
- [ ] Download da mídia pela redação
- [ ] Rascunho gerado com marcações `[CONFIRMAR]` e aprovado por um jornalista
- [ ] Revogação bloqueando novos envios
- [ ] Consumo de bateria aceitável em um turno completo (medir)

## 10. Checklist de produção

- [ ] `FALACIDADAO_STORAGE_PROVIDER=gcs` ou `s3` (obrigatório em produção)
- [ ] HTTPS obrigatório (o Tasker envia a chave em header)
- [ ] Limite de tamanho do Nginx ou Cloud Run compatível com `FALACIDADAO_MAX_JSON_BODY_BYTES`
- [ ] Retenção de logs de auditoria definida
- [ ] Política interna de uso de IA e de sigilo de fonte aprovada pela direção de redação
- [ ] Gestão da frota (Knox) configurada se houver mais de 5 aparelhos

## 11. Próximas evoluções

1. **Upload direto e em partes** (URL pré-assinada S3/GCS) para vídeos e áudios longos, sem base64.
2. **Transcrição no servidor** com provedor contratado e retenção zero, ou com modelo próprio.
3. **Painel editorial** da fila de campo no front-end administrativo.
4. **Integração com o CMS** do Correio Media System: publicar o rascunho aprovado como matéria pendente.
5. **Cruzamento com denúncias do Fala Cidadão** por proximidade geográfica, para sugerir pautas ao repórter que está perto.
6. **Rate limiting** por dispositivo e alertas de anomalia (volume fora do padrão).
7. **Indicadores:** tempo entre o fato e a publicação, itens por repórter e taxa de aproveitamento dos rascunhos.
