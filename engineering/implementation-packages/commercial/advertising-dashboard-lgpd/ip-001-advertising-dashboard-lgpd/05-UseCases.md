# Use Cases

## UC-001 Cadastrar anúncio

Ator: Comercial ou Administrador geral.

Fluxo:

1. Usuário acessa painel de publicidade.
2. Informa anunciante, título, imagem, link, datas, posição e status.
3. Sistema valida período, imagem e campos obrigatórios.
4. Sistema salva anúncio.
5. Anúncio fica disponível conforme status e período.

## UC-002 Exibir anúncio no app

Ator: Cidadão.

Fluxo:

1. Cidadão abre uma tela com posição publicitária.
2. App solicita anúncio ativo para a posição.
3. API retorna anúncio elegível ou vazio.
4. App exibe publicidade.
5. App registra impressão.

## UC-003 Registrar clique em anúncio

Ator: Cidadão.

Fluxo:

1. Cidadão toca no anúncio.
2. App registra clique.
3. Sistema incrementa métrica do anúncio.
4. App abre link de destino preservando o fluxo do cidadão.

## UC-004 Consultar dashboard estratégico

Ator: BI/Gestão, Administrador geral.

Fluxo:

1. Usuário acessa dashboard.
2. Seleciona período.
3. Sistema calcula indicadores agregados.
4. Painel exibe métricas de app, usuários, denúncias, órgãos, categorias, bairros e anúncios.

## UC-005 Registrar consentimentos no cadastro

Ator: Cidadão.

Fluxo:

1. Cidadão preenche cadastro.
2. Aceita Termos de Uso e Política de Privacidade.
3. Escolhe permissões opcionais de e-mail, WhatsApp, informações de denúncias, campanhas, notícias e comunicados.
4. Sistema registra consentimentos com data, origem e versão.

## UC-006 Alterar preferências

Ator: Cidadão.

Fluxo:

1. Cidadão acessa suas preferências.
2. Altera permissões de contato e canais.
3. Sistema salva nova versão das preferências.
4. Sistema passa a respeitar as novas permissões em campanhas futuras.

## UC-007 Preparar campanha futura

Ator: Marketing, Administrador geral.

Fluxo:

1. Usuário cria campanha por canal.
2. Define público-alvo por bairro, categoria/interesse e consentimentos.
3. Sistema lista destinatários elegíveis.
4. Campanha fica pronta para integração futura de envio.
