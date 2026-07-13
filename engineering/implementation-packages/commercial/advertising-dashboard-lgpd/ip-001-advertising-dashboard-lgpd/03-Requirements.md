# Requirements

## Requisitos funcionais

### Publicidade

- RF-001 O aplicativo deve exibir publicidade na tela de abertura.
- RF-002 O aplicativo deve exibir publicidade na tela inicial do cidadão.
- RF-003 O aplicativo deve exibir publicidade na tela de cadastro/login.
- RF-004 O aplicativo deve exibir publicidade na tela de nova denúncia.
- RF-005 O aplicativo deve exibir publicidade na tela de envio de fotos e vídeos.
- RF-006 O aplicativo deve exibir publicidade na tela de protocolo gerado após envio.
- RF-007 O aplicativo deve exibir publicidade na tela de acompanhamento da denúncia.
- RF-008 O sistema deve suportar banner fixo, banner rotativo e card patrocinado.
- RF-009 O sistema deve suportar publicidade institucional, de parceiros comerciais e campanhas de utilidade pública.
- RF-010 O app deve registrar impressão quando um anúncio elegível for exibido.
- RF-011 O app deve registrar clique quando o cidadão acionar um anúncio.
- RF-049 O aplicativo deve exibir Splash Screen por aproximadamente 3 segundos.
- RF-050 A Splash Screen deve exibir a logomarca oficial do FALACIDADÃO.
- RF-051 A Splash Screen deve redirecionar automaticamente para autenticação.
- RF-052 O cadastro deve coletar nome completo, data de nascimento, e-mail, WhatsApp, senha e confirmação da senha.
- RF-053 O WhatsApp deve possuir verificação antes da ativação completa da conta.
- RF-054 O cadastro deve exibir Termos de Uso e Política de Privacidade após os dados iniciais.
- RF-055 O cadastro deve exigir declaração de veracidade das informações.
- RF-056 O cadastro deve exigir declaração de responsabilidade pelo conteúdo enviado.
- RF-057 O cadastro deve registrar ciência sobre apuração jornalística pelo Jornal de Uberaba.
- RF-058 O cadastro deve exigir autorização de tratamento de dados para operação do sistema.
- RF-059 Após aceite dos termos, o cadastro deve exigir confirmação de e-mail.
- RF-060 O sistema deve enviar código numérico de 4 dígitos para o e-mail informado.
- RF-061 O usuário deve informar o código recebido para validar o cadastro.
- RF-062 O sistema deve armazenar o código de confirmação de forma segura, preferencialmente como hash.
- RF-063 Sem e-mail confirmado, o cadastro deve permanecer pendente.
- RF-064 O sistema deve permitir reenvio de código respeitando limite de tentativas.
- RF-065 O aceite LGPD/Termos deve ser apresentado como um único aceite obrigatório reunindo todas as cláusulas aplicáveis.
- RF-066 O envio de denúncia deve exigir seleção entre denúncia anônima ou denúncia identificada.
- RF-067 O sistema não deve permitir envio de denúncia sem que uma das opções de identificação tenha sido selecionada.
- RF-068 O sistema deve informar o e-mail oficial `falacidadao@jornaldeuberaba.com.br` como canal do Fala Cidadão.
- RF-069 O e-mail oficial `falacidadao@jornaldeuberaba.com.br` deve ser considerado canal para recebimento de denúncias.

### Painel de publicidade

- RF-012 O painel deve permitir cadastrar anúncio.
- RF-013 O painel deve permitir editar anúncio.
- RF-014 O painel deve permitir ativar, pausar e encerrar anúncio.
- RF-015 O painel deve armazenar anunciante, título, imagem, link, datas, tela, status, impressões e cliques.
- RF-016 O painel deve exibir total de impressões e cliques por anúncio.
- RF-017 O painel deve impedir exibição de anúncio fora do período configurado.

### Dashboard

- RF-018 O dashboard deve exibir quantidade de aplicativos baixados.
- RF-019 O dashboard deve exibir quantidade de usuários cadastrados.
- RF-020 O dashboard deve exibir denúncias por mês.
- RF-021 O dashboard deve exibir denúncias por período.
- RF-022 O dashboard deve exibir denúncias por categoria.
- RF-023 O dashboard deve exibir denúncias por bairro/local.
- RF-024 O dashboard deve exibir denúncias resolvidas, em aberto e aguardando resposta.
- RF-025 O dashboard deve exibir denúncias por usuário.
- RF-026 O dashboard deve exibir denúncias encaminhadas para órgãos públicos.
- RF-027 O dashboard deve exibir denúncias que viraram reportagem.
- RF-028 O dashboard deve exibir tempo médio de resposta e solução.
- RF-029 O dashboard deve exibir órgãos mais acionados, categorias mais recorrentes e bairros com mais reclamações.
- RF-030 O dashboard deve exibir publicidades mais exibidas e mais clicadas.

### LGPD e consentimentos

- RF-031 O cadastro deve exigir aceite dos Termos de Uso.
- RF-032 O cadastro deve exigir aceite da Política de Privacidade.
- RF-033 O cadastro deve permitir autorizar recebimento de comunicados por e-mail.
- RF-034 O cadastro deve permitir autorizar recebimento de mensagens pelo WhatsApp.
- RF-035 O cadastro deve permitir autorizar recebimento de informações sobre denúncias.
- RF-036 O cadastro deve permitir autorizar campanhas, notícias e comunicados institucionais.
- RF-037 O cidadão deve poder alterar permissões depois do cadastro.
- RF-038 O sistema deve manter histórico/auditoria das permissões concedidas e revogadas.

### Campanhas futuras

- RF-039 O sistema deve preparar entidades para campanhas de e-mail.
- RF-040 O sistema deve preparar entidades para campanhas de WhatsApp.
- RF-041 O sistema deve preparar destinatários de campanhas com status de envio.
- RF-042 O sistema deve preparar preferências de notificação por canal.
- RF-043 O sistema deve permitir segmentação por bairro e categoria/interesse.

### Perfis de acesso

- RF-044 O sistema deve incluir perfil Comercial.
- RF-045 O sistema deve incluir perfil Marketing.
- RF-046 O sistema deve incluir perfil BI/Gestão.
- RF-047 O sistema deve incluir perfil Jornalismo.
- RF-048 O sistema deve incluir perfil Administrador geral.

## Requisitos não funcionais

- RNF-001 Dados pessoais devem ser tratados conforme LGPD.
- RNF-002 Consultas de dashboard devem suportar filtro por período.
- RNF-003 Métricas agregadas devem evitar exposição indevida de dados pessoais.
- RNF-004 Registros de impressão e clique devem ser idempotentes quando houver chave de evento do cliente.
- RNF-005 Imagens de anúncios devem ter validação de tipo, tamanho e dimensões mínimas.
- RNF-006 O app deve funcionar mesmo sem anúncio ativo para uma posição.
- RNF-007 O painel administrativo deve aplicar controle de acesso por perfil.
- RNF-008 APIs de métricas devem ser paginadas ou agregadas para evitar respostas pesadas.
