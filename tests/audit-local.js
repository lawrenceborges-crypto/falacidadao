const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const appDir = path.join(root, "apps", "falacidadao-commercial-reference");
const htmlPath = path.join(appDir, "index.html");
const jsPath = path.join(appDir, "app.js");
const runtimeConfigPath = path.join(appDir, "runtime-config.js");
const apiServerPath = path.join(root, "apps", "api", "src", "server.js");
const migrationPath = path.join(
  root,
  "engineering",
  "implementation-packages",
  "commercial",
  "advertising-dashboard-lgpd",
  "ip-001-advertising-dashboard-lgpd",
  "13-PostgreSQL-Migration.sql"
);
const implementationReportPath = path.join(
  root,
  "engineering",
  "implementation-packages",
  "commercial",
  "advertising-dashboard-lgpd",
  "ip-001-advertising-dashboard-lgpd",
  "14-Implementation-Report.md"
);

const html = fs.readFileSync(htmlPath, "utf8");
const appJs = fs.readFileSync(jsPath, "utf8");
const apiServer = fs.readFileSync(apiServerPath, "utf8");
const runtimeConfig = fs.readFileSync(runtimeConfigPath, "utf8");
const migration = fs.readFileSync(migrationPath, "utf8");
const implementationReport = fs.readFileSync(implementationReportPath, "utf8");

const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function unique(values) {
  return [...new Set(values)];
}

new vm.Script(appJs, { filename: jsPath });
new vm.Script(runtimeConfig, { filename: runtimeConfigPath });

const ids = [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = unique(ids.filter((id, index) => ids.indexOf(id) !== index));
assert(duplicateIds.length === 0, `IDs duplicados: ${duplicateIds.join(", ")}`);

const views = new Set([...html.matchAll(/<section id="([^"]+)" class="view/g)].map((match) => match[1]));
const dataViews = [...html.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
const dataTargets = [...html.matchAll(/data-view-target="([^"]+)"/g)].map((match) => match[1]);
const missingTargets = unique([...dataViews, ...dataTargets].filter((target) => !views.has(target)));
assert(missingTargets.length === 0, `Alvos de navegacao inexistentes: ${missingTargets.join(", ")}`);

const sidebarHtml = html.match(/<aside class="sidebar">([\s\S]*?)<\/aside>/)?.[1] || "";
const citizenSidebarViews = [...sidebarHtml.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
assert(
  JSON.stringify(citizenSidebarViews) === JSON.stringify(["citizen", "lgpd", "about"]),
  `Menu do cidadao deve exibir somente App cidadao, LGPD e Sobre. Atual: ${citizenSidebarViews.join(", ")}`
);
assert(appJs.includes('"#admin": "users"'), "Acesso administrativo direto #admin nao abre a tela de login administrativo.");
assert(appJs.includes("openDirectViewFromHash"), "Aplicativo nao processa rota direta para o modulo administrativo.");
assert(html.includes('class="admin-login-card"'), "Login administrativo deve ter tela limpa e exclusiva.");
assert(html.includes('data-admin-view-target="erp"'), "Painel administrativo nao possui menu para ERP de denuncias.");
assert(html.includes('data-admin-view-target="dashboard"'), "Painel administrativo nao possui menu para dashboard.");
assert(
  html.indexOf('data-admin-view-target="dashboard"') < html.indexOf('data-admin-view-target="erp"'),
  "Menu administrativo deve exibir Dashboard antes do ERP."
);
assert(html.includes('data-admin-view-target="admin-users"'), "Painel administrativo nao possui menu para cadastro/controle de usuarios.");
assert(html.includes('data-admin-view-target="admin-permissions"'), "Painel administrativo nao possui menu para permissoes.");
assert(appJs.includes("adminPanelViews"), "Aplicativo nao separa o modo administrativo apos login.");
assert(appJs.includes('showView("dashboard")'), "Login administrativo deve abrir primeiro o Dashboard.");
assert(html.includes('<button type="submit">Acessar</button>'), "Botao do login administrativo deve exibir somente Acessar.");
assert(!html.includes("OK / acessar"), "Botao antigo OK / acessar ainda aparece no login administrativo.");
assert(html.includes('id="citizen-dashboard"'), "Painel do cidadao nao existe.");
assert(html.includes('id="citizen-dashboard-list"'), "Painel do cidadao nao possui lista de denuncias.");
assert(html.includes('data-view-target="report-form">Fazer nova denuncia</button>'), "Painel do cidadao nao possui botao para nova denuncia.");
assert(html.includes("Denuncias ja efetivadas"), "Painel do cidadao deve exibir denuncias ja efetivadas para teste.");
assert(appJs.includes('showView("citizen-dashboard")'), "Login do cidadao deve abrir o painel do cidadao.");
assert(appJs.includes("loadCitizenDashboard"), "Painel do cidadao nao carrega denuncias do usuario.");
assert(appJs.includes("/reports/my"), "Painel do cidadao nao consulta denuncias do usuario na API.");
assert(appJs.includes("citizenPanelDemoReports"), "Painel do cidadao nao possui denuncias demonstrativas para teste.");
[
  "Denuncia cadastrada",
  "Aguardando apuracao",
  "Concluida",
  "Aguardando resposta"
].forEach((status) => {
  assert(appJs.includes(status), `Painel de acompanhamento nao contem status do cidadao: ${status}`);
});
assert(html.includes('id="citizen-followup-actions"'), "Acompanhamento nao possui acoes do cidadao.");
assert(html.includes('id="citizen-finish-report-button"'), "Acompanhamento nao possui opcao de finalizar.");
assert(html.includes('id="citizen-answer-report-button"'), "Acompanhamento nao possui opcao de responder.");
assert(appJs.includes("renderCitizenStatusFlow"), "Acompanhamento nao renderiza fluxo de status.");
assert(appJs.includes("updateCitizenReportStatus"), "Acompanhamento nao atualiza status e historico do cidadao.");
assert(appJs.includes("Status alterado para"), "Historico nao registra a mudanca de status.");
assert(
  appJs.includes("Mensagem enviada ao Falacidadao. Status alterado para Aguardando apuracao."),
  "Resposta do cidadao nao informa a mudanca para Aguardando apuracao."
);
assert(
  appJs.includes("Acompanhamento finalizado. Status: Concluida."),
  "Finalizacao do acompanhamento nao informa a mudanca para Concluida."
);
["Protocolo:", "Categoria:", "Resumo:", "Status:"].forEach((label) => {
  assert(appJs.includes(label), `Painel de acompanhamento nao exibe campo: ${label}`);
});

const reportDetailHtml = html.match(/<section id="report-detail" class="view">([\s\S]*?)<\/section>/)?.[1] || "";
[
  "Protocolo",
  "Categoria",
  "Denuncia",
  "Situacao",
  "Resposta do Falacidadao",
  "Enviar o Falacidadao",
  "Historico da interacao",
  "Voltar para o painel do cidadao"
].reduce((lastIndex, label) => {
  const index = reportDetailHtml.indexOf(label);
  assert(index > lastIndex, `Ordem incorreta ou item ausente no acompanhamento: ${label}`);
  return index;
}, -1);

const citizenSectionHtml = html.match(/<section id="citizen" class="view active">([\s\S]*?)<\/section>/)?.[1] || "";
assert(!citizenSectionHtml.includes("Denuncias ja efetivadas"), "Tela Conecte nao deve exibir denuncias demonstrativas.");
assert(!citizenSectionHtml.includes("phone-grid"), "Tela Conecte nao deve exibir grade demonstrativa de telas.");
assert(!citizenSectionHtml.includes("ad-slot"), "Tela Conecte nao deve exibir banners demonstrativos abaixo do conteudo.");

const assetRefs = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)]
  .map((match) => match[1].split("?")[0])
  .filter((ref) => !ref.endsWith(".html"));
const missingAssets = assetRefs.filter((ref) => !fs.existsSync(path.join(appDir, ref)));
assert(missingAssets.length === 0, `Assets ausentes: ${missingAssets.join(", ")}`);

const requiredAdSlots = ["new_report"];
const adSlots = [...html.matchAll(/data-screen="([^"]+)"/g)].map((match) => match[1]);
const missingAdSlots = requiredAdSlots.filter((slot) => !adSlots.includes(slot));
assert(missingAdSlots.length === 0, `Espacos publicitarios ausentes: ${missingAdSlots.join(", ")}`);

const requiredProfiles = ["Jornalismo", "Comercial", "Administrador"];
for (const profile of requiredProfiles) {
  assert(html.includes(`<option>${profile}</option>`), `Perfil ausente na interface: ${profile}`);
  assert(appJs.includes(`profile: "${profile}"`), `Usuario demonstrativo ausente para perfil: ${profile}`);
}
assert(html.includes("<option>Administrativo</option>"), "Cadastro administrativo nao possui tipo Administrativo.");
assert(html.includes("<option>Colaborador</option>"), "Cadastro administrativo nao possui tipo Colaborador.");
assert(!html.includes("<option>Marketing</option>"), "Perfil Marketing nao deve aparecer nas permissoes solicitadas.");
assert(!html.includes("<option>BI/Gestao</option>"), "Perfil BI/Gestao nao deve aparecer nas permissoes solicitadas.");
assert(html.includes("<option>Bloqueado</option>"), "Controle de usuarios nao possui status Bloqueado.");
assert(appJs.includes("data-admin-status-email"), "Controle de usuarios nao permite alterar status ativo/bloqueado.");

assert(html.includes('id="consent-form"'), "Formulario LGPD posterior ao cadastro nao existe.");
assert(html.includes('id="consent-audit-log"'), "Auditoria visual de consentimento LGPD nao existe.");
assert(appJs.includes("renderConsentPreferences"), "Preferencias LGPD nao sao renderizadas pelo JavaScript.");
assert(html.includes("./assets/lima-tecnologia-logo.png"), "Sobre o sistema nao exibe a logomarca da LIMA.");
assert(fs.existsSync(path.join(appDir, "assets", "lima-tecnologia-logo.png")), "Asset da logomarca da LIMA nao existe.");
assert(html.includes('class="about-development-footer"'), "Sobre o sistema nao possui rodape final de desenvolvimento.");
assert(!html.includes("<dt>Desenvolvido por</dt>"), "Campo Desenvolvido por deve ser omitido.");
assert(!html.includes("Desenvolvimento e Arquitetura de Software"), "Campo Arquitetura de Software deve ser omitido.");
assert(
  html.indexOf('id="terms-of-use"') < html.indexOf('class="about-development-footer"'),
  "Bloco Desenvolvimento deve ficar no final da tela Sobre o sistema."
);

assert(appJs.includes("endsAt < startsAt"), "Painel de anuncios nao valida data final anterior a inicial.");
assert(appJs.includes("isAdWithinPeriod"), "Anuncios nao possuem filtro de periodo de exibicao.");
assert(appJs.includes("getEligibleAds"), "Renderizacao de anuncios nao usa elegibilidade por status e periodo.");
assert(appJs.includes("escapeHtml"), "Renderizacao dinamica nao possui escape HTML minimo.");
assert(appJs.includes("loadPublicAdvertisementsFromApi"), "Cliente nao carrega anuncios publicos pela API.");
assert(appJs.includes("/advertisements/serve"), "Cliente nao consulta endpoint publico de anuncios.");
assert(appJs.includes("/impressions"), "Cliente nao registra impressoes de anuncios na API.");
assert(appJs.includes("/clicks"), "Cliente nao registra cliques de anuncios na API.");
assert(appJs.includes("/auth/register"), "Cadastro do cidadao nao esta integrado a API.");
assert(appJs.includes("/auth/email-confirmation/confirm"), "Confirmacao de e-mail nao esta integrada a API.");
assert(html.includes('id="email-demo-code-note"'), "Tela de cadastro nao exibe local fixo para codigo demo/offline.");
assert(html.includes('id="email-code-timer"'), "Tela de cadastro nao exibe tempo de validade do codigo.");
assert(html.includes('id="resend-email-code-button"'), "Tela de cadastro nao possui opcao para gerar outro codigo.");
assert(html.includes('data-view-target="citizen-login">Ir para login</button>'), "Sucesso do cadastro deve levar o usuario para login.");
assert(!html.includes('data-view-target="report-form">Acessar Fala Cidadao</button>'), "Sucesso do cadastro nao deve acessar denuncia sem login.");
assert(appJs.includes("showDemoEmailCode"), "Cliente nao mostra o codigo de confirmacao no modo offline/local.");
assert(appJs.includes("handleResendEmailCode"), "Cliente nao implementa geracao de novo codigo.");
assert(appJs.includes("Codigo expirado"), "Cliente nao bloqueia codigo expirado.");
assert(appJs.includes('apiRequest("/reports"'), "Envio de denuncia nao esta integrado a API.");
[
  "Buraco na Via",
  "Iluminação Pública",
  "Limpeza Urbana",
  "Maus-Tratos e Abandono de Animais",
  "Meio Ambiente",
  "Perturbação do Sossego",
  "Relações de Consumo",
  "Saúde Pública",
  "Segurança Pública",
  "Serviços Públicos",
  "Transporte Coletivo e Trânsito",
  "Vigilância Sanitária",
  "Violência Doméstica",
  "Outros"
].forEach((category) => {
  assert(html.includes(`<option>${category}</option>`), `Categoria de denuncia ausente: ${category}`);
});
assert(html.includes('id="report-other-category-input"'), "Campo para categoria personalizada em Outros nao existe.");
assert(appJs.includes('selectedCategory === "Outros" ? otherCategory : selectedCategory'), "Envio de denuncia nao usa categoria personalizada quando seleciona Outros.");
assert(html.includes('id="report-image-files"'), "Upload de imagens da denuncia nao possui campo identificavel.");
assert(html.includes('id="report-video-files"'), "Upload de videos da denuncia nao possui campo identificavel.");
assert(appJs.includes("uploadReportAttachments"), "Cliente nao envia anexos reais da denuncia para a API.");
assert(appJs.includes("/attachments"), "Cliente nao consulta endpoint de anexos da denuncia.");
assert(appJs.includes("/admin/reports/"), "Resposta/status de denuncia no ERP nao esta integrada a API.");
assert(html.includes('id="erp-email-report-button"'), "ERP administrativo nao possui opcao de enviar denuncia por e-mail.");
assert(html.includes('id="erp-email-from"'), "ERP administrativo nao possui remetente fixo no formulario de e-mail.");
assert(html.includes('falacidadao@jornaldeuberaba.com.br'), "ERP administrativo nao mostra o remetente oficial do Falacidadao.");
assert(html.includes('id="erp-email-to"'), "ERP administrativo nao possui campo de destinatario do e-mail.");
assert(html.includes('id="erp-print-report-button"'), "ERP administrativo nao possui opcao de imprimir denuncia.");
assert(appJs.includes("buildInstitutionalEmailBody"), "ERP administrativo nao prepara o corpo institucional do e-mail.");
assert(appJs.includes("Denuncia Fala Cidadao no"), "ERP administrativo nao gera assunto padrao com numero da denuncia.");
assert(appJs.includes("direito de resposta"), "ERP administrativo nao usa texto formal de direito de resposta no e-mail.");
assert(appJs.includes("A identidade do denunciante e protegida"), "ERP administrativo nao protege a identidade do denunciante no e-mail.");
assert(appJs.includes("Falacidadao - e-mail enviado"), "ERP administrativo nao registra o e-mail enviado no historico.");
assert(appJs.includes("currentErpAttachments"), "ERP administrativo nao vincula os anexos da denuncia ao fluxo de e-mail.");
assert(!html.includes('id="erp-email-reply-button"'), "ERP administrativo nao deve exibir botao manual para retorno de e-mail.");
assert(appJs.includes("registerInboundEmailReply"), "ERP administrativo nao possui rotina para anexar retorno de e-mail ao historico.");
assert(!appJs.includes("simulateInboundEmailReply"), "ERP administrativo nao deve simular retorno manual de e-mail.");
assert(appJs.includes('report.status = "Aguardando JU"'), "ERP administrativo nao altera status para Aguardando JU no retorno do e-mail.");
assert(html.includes('id="erp-generate-article-button"'), "ERP administrativo nao possui botao para gerar materia por IA.");
assert(html.includes('id="erp-publish-article-button"'), "ERP administrativo nao possui botao para registrar publicacao da materia.");
assert(html.includes('id="erp-ai-article"'), "ERP administrativo nao possui area para exibir materia gerada.");
assert(appJs.includes("/generate-article"), "Cliente administrativo nao chama a API de geracao de materia.");
assert(appJs.includes("buildLocalArticleDraft"), "Cliente administrativo nao possui fallback local para materia.");
assert(appJs.includes("printableImages"), "Impressao da denuncia nao inclui fotos anexadas.");
assert(appJs.includes("publishGeneratedErpArticle"), "Cliente administrativo nao possui acao de publicacao da materia.");
assert(appJs.includes("Publicacao da materia"), "Historico nao registra publicacao da materia.");
assert(apiServer.includes("generateArticleWithAi"), "API nao possui rotina para gerar materia por IA.");
assert(apiServer.includes("OPENAI_API_KEY") && apiServer.includes("GEMINI_API_KEY") && apiServer.includes("ANTHROPIC_API_KEY"), "API nao aceita OpenAI, Gemini ou Claude para geracao de materia.");
assert(apiServer.includes("/generate-article"), "API nao possui endpoint administrativo de geracao de materia.");
assert(appJs.includes("window.print()"), "ERP administrativo nao prepara impressao da denuncia.");
assert(appJs.includes('apiRequest("/admin/reports"'), "ERP administrativo nao carrega a lista de denuncias pela API.");
assert(appJs.includes("loadErpReportsFromApi"), "ERP administrativo nao sincroniza denuncias do banco ao abrir.");
assert(html.includes('id="erp-filter-options"'), "ERP administrativo nao possui botoes para acessar demandas por status/bairro.");
assert(html.includes('data-erp-filter-mode="user"'), "ERP administrativo nao possui aba de filtro por usuario.");
assert(html.includes('data-erp-filter-mode="neighborhood"'), "ERP administrativo nao possui aba de filtro por bairros.");
assert(html.includes('data-erp-filter-mode="category"'), "ERP administrativo nao possui aba de filtro por categoria.");
assert(html.includes('data-erp-filter-mode="new"'), "ERP administrativo nao possui aba de denuncias novas.");
assert(html.includes('data-erp-filter-mode="date"'), "ERP administrativo nao possui aba de filtro por data.");
assert(html.includes('id="erp-apply-filters"'), "ERP administrativo nao possui botao OK para aplicar filtros combinados.");
assert(html.includes('id="erp-page-buttons"'), "ERP administrativo nao possui paginacao em blocos de demandas.");
assert(appJs.includes("erpPageSize = 10"), "ERP administrativo nao pagina demandas em blocos de 10.");
assert(appJs.includes("currentErpStatusFilters"), "ERP administrativo nao controla multiplos filtros de status.");
assert(appJs.includes("currentErpUserFilters"), "ERP administrativo nao controla multiplos filtros por usuario.");
assert(appJs.includes("currentErpNeighborhoodFilters"), "ERP administrativo nao controla multiplos filtros por bairro.");
assert(appJs.includes("currentErpCategoryFilters"), "ERP administrativo nao controla multiplos filtros por categoria.");
assert(appJs.includes("pendingErpStatusFilters"), "ERP administrativo nao permite escolher subfiltros antes de clicar em OK.");
assert(appJs.includes("data-erp-remove-filter"), "ERP administrativo nao possui X para cancelar filtro selecionado.");
assert(appJs.includes("togglePendingErpFilter"), "ERP administrativo nao alterna selecao multipla nos dropdowns.");
assert(appJs.includes("currentErpDateFrom"), "ERP administrativo nao filtra demandas por data.");
assert(html.includes('id="erp-search"'), "ERP administrativo nao possui busca/filtro de demandas.");
assert(appJs.includes("/admin/dashboard/summary"), "Dashboard administrativo nao consulta a API.");
assert(html.includes("./runtime-config.js"), "HTML nao carrega configuracao externa da API.");
assert(appJs.includes("window.FALACIDADAO_CONFIG?.apiBaseUrl"), "Cliente nao permite configurar URL da API para release.");

const tableNames = [...migration.matchAll(/CREATE TABLE IF NOT EXISTS\s+([a-z_]+)/g)].map((match) => match[1]);
assert(tableNames.length === 14, `Migration deveria criar 14 tabelas, mas cria ${tableNames.length}.`);
assert(implementationReport.includes("As 14 tabelas"), "Relatorio de implementacao ainda nao informa 14 tabelas.");

if (failures.length) {
  console.error("Auditoria local reprovada:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("Auditoria local aprovada.");
console.log(`Telas: ${views.size}`);
console.log(`Espacos publicitarios: ${requiredAdSlots.length}`);
console.log(`Perfis administrativos: ${requiredProfiles.length}`);
console.log(`Tabelas na migration: ${tableNames.length}`);
