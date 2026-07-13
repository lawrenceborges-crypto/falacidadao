# Teste offline do Fala Cidadao

Este modo permite testar o sistema sem internet, sem Docker e sem PostgreSQL.

## Validar automaticamente

Na pasta do projeto:

```powershell
cd C:\Users\USER\Documents\falacidadao
npm.cmd run offline:test
```

O teste valida:

- interface sem asset externo obrigatorio;
- API local;
- banco local em arquivo JSON;
- login do cidadao;
- criacao de denuncia;
- upload e download de anexo;
- storage local.

## Abrir o sistema offline

Opcao mais simples no Windows:

1. Abra a pasta `C:\Users\USER\Documents\falacidadao`.
2. De dois cliques em `ABRIR-FALACIDADAO-OFFLINE.bat`.
3. Aguarde o navegador abrir automaticamente.

Se o navegador nao abrir sozinho, acesse:

```text
http://localhost:4173
```

Alternativa pelo terminal:

Na pasta do projeto:

```powershell
cd C:\Users\USER\Documents\falacidadao
npm.cmd run offline:start
```

Depois abra:

```text
http://localhost:4173
```

API local:

```text
http://localhost:3001
```

## Logins de teste

Cidadao:

```text
cidadao@exemplo.com
1234
```

Administrador:

```text
admin@jornaldeuberaba.com.br
1234
```

## Onde os dados offline ficam salvos

```text
C:\Users\USER\Documents\falacidadao\.offline\db.json
C:\Users\USER\Documents\falacidadao\.offline\uploads
```

## Encerrar

No terminal onde `offline:start` estiver rodando, pressione:

```text
Ctrl+C
```

## Observacao

Links para Jornal de Uberaba e Instagram continuam aparecendo na tela, mas nao sao necessarios para testar o fluxo principal offline. Sem internet, esses links externos apenas nao abrem.
