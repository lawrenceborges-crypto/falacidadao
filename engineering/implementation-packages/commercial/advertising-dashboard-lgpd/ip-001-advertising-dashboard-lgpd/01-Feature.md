# Feature - Publicidade, Dashboard e Base LGPD

## Publicidade no aplicativo

O aplicativo deverá possuir espaços comerciais para anúncios do Jornal de Uberaba, parceiros comerciais, campanhas institucionais e campanhas de utilidade pública.

## Canal oficial de e-mail

O e-mail oficial do sistema Fala Cidadão, inclusive para recebimento de denúncias, é:

- `falacidadao@jornaldeuberaba.com.br`

### Locais obrigatórios

- Tela de abertura do aplicativo.
- Tela inicial do cidadão.
- Tela de cadastro/login.
- Tela de nova denúncia.
- Tela de envio de fotos e vídeos.
- Tela de protocolo gerado após o envio.
- Tela de acompanhamento da denúncia.

### Tipos de publicidade

- Banner fixo.
- Banner rotativo.
- Card patrocinado.
- Publicidade institucional do Jornal de Uberaba.
- Publicidade de parceiros comerciais.
- Campanhas de utilidade pública.

## Painel de controle de publicidade

O Jornal de Uberaba deverá ter um painel para cadastrar, editar, ativar, pausar e encerrar anúncios.

### Campos do anúncio

- Nome do anunciante.
- Título da campanha.
- Imagem do anúncio.
- Link de destino.
- Data inicial.
- Data final.
- Tela onde será exibido.
- Status: ativo, pausado ou encerrado.
- Quantidade de impressões.
- Quantidade de cliques.

## Dashboard estratégico

O painel administrativo deverá apresentar indicadores estratégicos para operação, jornalismo, gestão, BI, marketing e comercial.

### Indicadores obrigatórios

- Quantidade de aplicativos baixados.
- Quantidade de usuários cadastrados.
- Quantidade de denúncias por mês.
- Quantidade de denúncias por período.
- Quantidade de denúncias por categoria.
- Quantidade de denúncias por bairro/local.
- Denúncias resolvidas.
- Denúncias em aberto.
- Denúncias aguardando resposta.
- Denúncias por usuário.
- Denúncias encaminhadas para órgãos públicos.
- Denúncias que viraram reportagem.
- Tempo médio de resposta.
- Tempo médio de solução.
- Órgãos mais acionados.
- Categorias mais recorrentes.
- Bairros com mais reclamações.
- Publicidades mais exibidas.
- Publicidades mais clicadas.

## Banco de dados estratégico

O sistema deverá formar uma base segura de cidadãos cadastrados, respeitando LGPD e consentimento explícito.

### Finalidades

- Controle dos usuários cadastrados.
- Histórico de denúncias por cidadão.
- Segmentação por bairro.
- Segmentação por interesse/categoria.
- Envio futuro de comunicados.
- Envio futuro de campanhas por WhatsApp.
- Envio futuro de campanhas por e-mail.
- Relacionamento com leitores do Jornal de Uberaba.
- Apoio à estratégia comercial e editorial.

## Fluxo de cadastro atualizado

O fluxo de primeiro acesso deve seguir:

1. Splash Screen.
2. Cadastro/Login.
3. Cadastro de dados.
4. Termos de Uso e Política de Privacidade.
5. Confirmação de e-mail.
6. Ativação da conta.
7. Tela inicial do cidadão.

## Splash Screen

Ao iniciar o aplicativo ou acessar a versão web, o sistema deve exibir uma Splash Screen por aproximadamente 3 segundos contendo:

- Logomarca oficial do FALACIDADÃO.
- Logomarca do Jornal de Uberaba, quando disponível.
- Fundo institucional.
- Animação suave da marca.
- Carregamento automático sem interação do usuário.

Após o carregamento, o sistema deve direcionar automaticamente para autenticação.

## Primeiro acesso

O cadastro deve solicitar:

- Nome completo.
- Data de nascimento.
- E-mail.
- WhatsApp com verificação.
- Senha.
- Confirmação da senha.

Após preencher os dados, o cidadão deve visualizar os Termos de Uso e a Política de Privacidade.

## Termos obrigatórios

O cadastro somente pode ser concluído após leitura e aceite de:

- Li e aceito os Termos de Uso.
- Li e aceito a Política de Privacidade.
- Declaro que todas as informações fornecidas são verdadeiras.
- Declaro que sou responsável pelo conteúdo enviado por meio do aplicativo.
- Estou ciente de que o Jornal de Uberaba atuará na apuração jornalística dos fatos.
- Autorizo o tratamento dos meus dados pessoais para operação do sistema, conforme a LGPD.
- Autorizo o recebimento de notícias, campanhas institucionais e pesquisas de opinião.
- Autorizo o contato por WhatsApp, e-mail e notificações do aplicativo.

## Confirmação de e-mail

Após o aceite dos termos, o cidadão deve confirmar o e-mail informado no cadastro.

Requisitos:

- Envio de código numérico de 4 dígitos para o e-mail cadastrado.
- Campo para digitação do código recebido.
- Validação obrigatória do código antes de ativar a conta.
- Cadastro permanece pendente enquanto o e-mail não for confirmado.
- Possibilidade de reenvio do código, respeitando limite de tentativas.

## Disparos futuros

A base deverá preparar integrações futuras com:

- WhatsApp Business API.
- E-mail marketing.
- Notificações push.
- SMS, se necessário.

### Tipos de mensagem

- Atualização de denúncia.
- Protocolo recebido.
- Solicitação de informação complementar.
- Aviso de matéria publicada.
- Campanhas institucionais.
- Alertas de utilidade pública.
- Notícias do Jornal de Uberaba.
- Comunicados comerciais autorizados.
