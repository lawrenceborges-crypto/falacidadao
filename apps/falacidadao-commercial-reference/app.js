const FALACIDADAO_PUBLIC_DOWNLOAD_URL = "https://www.jornaldeuberaba.com.br/pagina/26/falacidadao";
const FALLBACK_API_BASE_URL = "https://falacidadao-api-831689792915.southamerica-east1.run.app";
const API_BASE_URL =
  window.localStorage.getItem("falacidadaoApiBaseUrl") ||
  window.FALACIDADAO_CONFIG?.apiBaseUrl ||
  FALLBACK_API_BASE_URL;
const IS_LOCAL_ENVIRONMENT = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
const apiSessionId = window.localStorage.getItem("falacidadaoApiSessionId") || crypto.randomUUID();
window.localStorage.setItem("falacidadaoApiSessionId", apiSessionId);

const advertisements = [
  {
    id: crypto.randomUUID(),
    advertiserName: "Jornal de Uberaba",
    campaignTitle: "Informacao de utilidade publica",
    imageUrl: "./assets/jornal-de-uberaba-logo.jpg",
    destinationUrl: FALACIDADAO_PUBLIC_DOWNLOAD_URL,
    screen: "all_site",
    startsAt: "2026-01-01",
    endsAt: "2026-12-31",
    status: "active",
    impressions: 1280,
    clicks: 86
  },
  {
    id: crypto.randomUUID(),
    advertiserName: "Parceiro Comercial",
    campaignTitle: "Campanha de bairro",
    imageUrl: "./assets/falacidadao.png",
    destinationUrl: FALACIDADAO_PUBLIC_DOWNLOAD_URL,
    screen: "all_site",
    startsAt: "2026-01-01",
    endsAt: "2026-12-31",
    status: "active",
    impressions: 840,
    clicks: 51
  },
  {
    id: crypto.randomUUID(),
    advertiserName: "Jornal de Uberaba",
    campaignTitle: "Acompanhe seu protocolo",
    imageUrl: "./assets/jornal-de-uberaba-icon.jpg",
    destinationUrl: FALACIDADAO_PUBLIC_DOWNLOAD_URL,
    screen: "all_site",
    startsAt: "2026-01-01",
    endsAt: "2026-12-31",
    status: "active",
    impressions: 610,
    clicks: 44
  }
];

const adImageSizes = {
  all_site: { label: "Publicidade geral", width: 1200, height: 300, type: "banner horizontal rotativo" },
  splash: { label: "Tela de abertura", width: 1080, height: 1920, type: "vertical" },
  citizen_home: { label: "Tela inicial", width: 1200, height: 300, type: "banner horizontal" },
  signup_login: { label: "Cadastro/Login", width: 1200, height: 300, type: "banner horizontal" },
  new_report: { label: "Nova denuncia", width: 1200, height: 300, type: "banner horizontal" },
  media_upload: { label: "Fotos e videos", width: 1200, height: 300, type: "banner horizontal" },
  protocol_generated: { label: "Protocolo gerado", width: 1080, height: 420, type: "card" },
  report_tracking: { label: "Acompanhamento", width: 1080, height: 420, type: "card" }
};

const adClients = [
  {
    id: crypto.randomUUID(),
    clientName: "Jornal de Uberaba",
    cnpj: "00.000.000/0001-00",
    phone: "(34) 0000-0000",
    contactName: "Comercial JU",
    legalRepresentative: "Direcao Jornal de Uberaba"
  },
  {
    id: crypto.randomUUID(),
    clientName: "Parceiro Comercial",
    cnpj: "11.111.111/0001-11",
    phone: "(34) 99999-0000",
    contactName: "Atendimento Comercial",
    legalRepresentative: "Representante Legal"
  }
];

let adRotationIndex = 0;

const metrics = {
  downloads: 4280,
  users: 3164,
  reports: 1298,
  resolved: 734,
  open: 421,
  waiting: 143,
  forwarded: 388,
  published: 52,
  avgResponse: "1,8 dia",
  avgSolution: "6,4 dias"
};

const reportsByMonth = [
  ["Jan", 98],
  ["Fev", 122],
  ["Mar", 164],
  ["Abr", 181],
  ["Mai", 203],
  ["Jun", 246]
];

const reportsByStatus = [
  ["Resolvidas", metrics.resolved],
  ["Abertas", metrics.open],
  ["Aguardando", metrics.waiting]
];

const erpStatusFilters = [
  { value: "all", label: "Todas" },
  { value: "Denuncia cadastrada", label: "Denuncias novas" },
  { value: "Aguardando apuracao", label: "Aguardando apuracao" },
  { value: "Falacidadao aguarda resposta", label: "Fala Cidadao aguarda resposta" },
  { value: "Aguardando resposta", label: "Aguardando resposta" },
  { value: "Aguardando JU", label: "Aguardando JU" },
  { value: "Aguardando Resposta do Falacidado", label: "Aguardando resposta do Falacidadao" },
  { value: "Em andamento", label: "Em andamento" },
  { value: "Denuncia concluida", label: "Concluidas" },
  { value: "Encaminhada", label: "Encaminhadas" },
  { value: "Em apuracao", label: "Em apuracao" },
  { value: "Resolvida", label: "Resolvidas" },
  { value: "Virou reportagem", label: "Viraram reportagem" }
];

const topUsers = [
  ["Maria Souza", 18],
  ["Carlos Lima", 14],
  ["Ana Pereira", 11]
];

const topNeighborhoods = [
  ["Centro", 126],
  ["Abadia", 98],
  ["Boa Vista", 84],
  ["Sao Benedito", 73]
];

const erpReports = [
  {
    protocol: "#FC-2026-0001",
    user: "Maria Souza",
    neighborhood: "Centro",
    category: "Iluminacao publica",
    status: "Aguardando resposta",
    responsible: "Redacao",
    agency: "Secretaria de Servicos Urbanos",
    content: "Poste apagado na Rua Artur Machado, proximo a praca central, deixando o trecho escuro durante a noite.",
    answer: "Denuncia recebida pelo Fala Cidadao. O caso foi registrado e aguarda retorno do orgao responsavel pela iluminacao publica."
  },
  {
    protocol: "#FC-2026-0002",
    user: "Denuncia anonima",
    neighborhood: "Boa Vista",
    category: "Limpeza urbana",
    status: "Encaminhada",
    responsible: "Atendimento JU",
    agency: "Departamento de Limpeza Urbana",
    content: "Acumulo de lixo e entulho em calcada no bairro Boa Vista, dificultando a passagem de pedestres.",
    answer: "Denuncia encaminhada para avaliacao do setor competente. O Jornal de Uberaba acompanha o andamento."
  },
  {
    protocol: "#FC-2026-0003",
    user: "Carlos Lima",
    neighborhood: "Abadia",
    category: "Buraco na via",
    status: "Em apuracao",
    responsible: "Jornalismo",
    agency: "Secretaria de Obras",
    content: "Buraco grande na via publica do bairro Abadia, com risco para motociclistas e veiculos.",
    answer: "Equipe jornalistica iniciou a apuracao e podera solicitar novas informacoes ao denunciante."
  },
  {
    protocol: "#FC-2026-0004",
    user: "Ana Pereira",
    neighborhood: "Sao Benedito",
    category: "Saude",
    status: "Virou reportagem",
    responsible: "Editor",
    agency: "Secretaria de Saude",
    content: "Demora no atendimento de unidade de saude e falta de informacao ao cidadao.",
    answer: "Pauta selecionada pela redacao. O Jornal de Uberaba fara apuracao com as partes envolvidas."
  },
  {
    protocol: "#FC-2026-0005",
    user: "Roberto Alves",
    neighborhood: "Centro",
    category: "Seguranca",
    status: "Resolvida",
    responsible: "BI/Gestao",
    agency: "Guarda Municipal",
    content: "Pedido de reforco de fiscalizacao em area com grande circulacao de pedestres.",
    answer: "Demanda concluida no acompanhamento interno e marcada como resolvida."
  }
];

const citizenPanelDemoReports = [
  {
    protocol: "#FC-2026-0001",
    status: "Aguardando resposta",
    category: "Iluminação Pública",
    neighborhood: "Centro",
    description: "Poste apagado na Rua Artur Machado, proximo a praca central.",
    answer: "Denuncia recebida pelo Fala Cidadao. O caso foi registrado e aguarda retorno."
  },
  {
    protocol: "#FC-2026-0002",
    status: "Em apuracao",
    category: "Limpeza Urbana",
    neighborhood: "Boa Vista",
    description: "Acumulo de lixo e entulho em calcada no bairro Boa Vista.",
    answer: "Denuncia em apuracao pelo Jornal de Uberaba."
  },
  {
    protocol: "#FC-2026-0003",
    status: "Realizada",
    category: "Buraco na Via",
    neighborhood: "Abadia",
    description: "Buraco grande na via publica do bairro Abadia.",
    answer: "Demanda registrada como realizada no painel de acompanhamento."
  }
];

let selectedErpReport = erpReports[0];
let selectedCitizenProtocol = "#FC-2026-0001";
let currentCitizen = null;
let currentCitizenReports = [];
let pendingCitizenSignup = null;
let pendingCitizenConfirmationToken = window.localStorage.getItem("falacidadaoPendingCitizenToken") || "";
let pendingCitizenConfirmationCode = "";
let pendingCitizenConfirmationExpiresAt = 0;
let confirmationTimerInterval = null;
let currentCitizenToken = window.localStorage.getItem("falacidadaoCitizenToken") || "";
let currentAdminToken = window.localStorage.getItem("falacidadaoAdminToken") || "";
let currentAdminUser = null;
let apiDashboardSummary = null;
let currentErpFilterMode = "status";
let currentErpStatusFilters = [];
let currentErpUserFilters = [];
let currentErpNeighborhoodFilters = [];
let currentErpCategoryFilters = [];
let currentErpDateFrom = "";
let currentErpDateTo = "";
let pendingErpStatusFilters = [];
let pendingErpUserFilters = [];
let pendingErpNeighborhoodFilters = [];
let pendingErpCategoryFilters = [];
let pendingErpDateFrom = "";
let pendingErpDateTo = "";
let currentErpAttachments = [];
const generatedErpArticles = {};
let currentErpPage = 1;
const erpPageSize = 10;
const trackedAdEvents = new Set();

const citizenReplies = {};
const reportConversations = Object.fromEntries(
  erpReports.map((report) => [
    report.protocol,
    [
      {
        author: "Cidadao",
        text: report.content,
        date: "Registro inicial"
      },
      {
        author: "Jornal de Uberaba",
        text: report.answer,
        date: "Resposta registrada"
      }
    ]
  ])
);

const adminUsers = [
  {
    name: "Comercial JU",
    email: "comercial@jornaldeuberaba.com.br",
    userType: "Administrativo",
    department: "Comercial",
    profile: "Comercial",
    status: "Ativo",
    password: "1234"
  },
  {
    name: "Redacao JU",
    email: "jornalismo@jornaldeuberaba.com.br",
    userType: "Colaborador",
    department: "Jornalismo",
    profile: "Jornalismo",
    status: "Ativo",
    password: "1234"
  },
  {
    name: "Administrador JU",
    email: "admin@jornaldeuberaba.com.br",
    userType: "Administrativo",
    department: "Direcao",
    profile: "Administrador",
    status: "Ativo",
    password: "1234"
  }
];

const citizenUsers = [
  {
    name: "Cidadao Demonstracao",
    email: "cidadao@exemplo.com",
    whatsapp: "(34) 99999-9999",
    neighborhood: "Centro",
    status: "Ativo",
    password: "1234"
  }
];

const protectedCitizenViews = ["citizen-dashboard", "report-form", "report-detail"];
const adminLoginViews = ["users", "password-recovery"];
const adminPanelViews = ["dashboard", "erp", "ads", "admin-users", "admin-permissions"];
const directViewRoutes = {
  "#admin": "users",
  "#administrador": "users",
  "#usuarios": "users",
  "#login-admin": "users"
};
const accessProfilePermissions = {
  Comercial: "gestao de clientes anunciantes, banners, impressoes e cliques",
  Jornalismo: "tratamento de denuncias, respostas e pautas jornalisticas",
  Administrador: "acesso total aos modulos administrativos"
};

const marketingConsents = {
  allowEmailCommunications: true,
  allowWhatsappMessages: true,
  allowReportUpdates: true,
  allowCampaignsNewsInstitutional: false,
  allowOpinionSurveys: false,
  allowAppNotifications: false,
  updatedAt: "preferencias iniciais registradas"
};

function isCitizenLoggedIn() {
  return Boolean(currentCitizen);
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(body?.error || "Falha ao comunicar com a API.");
    error.status = response.status;
    throw error;
  }
  return body;
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result || "")));
    reader.addEventListener("error", () => reject(new Error("Falha ao ler arquivo.")));
    reader.readAsDataURL(file);
  });
}

async function uploadReportAttachments(report) {
  if (!currentCitizenToken || !report?.protocol) return [];

  const files = [
    ...Array.from(document.querySelector("#report-image-files")?.files || []),
    ...Array.from(document.querySelector("#report-video-files")?.files || [])
  ];
  const uploaded = [];

  for (const file of files) {
    const dataBase64 = await readFileAsBase64(file);
    const attachment = await apiRequest(`/reports/${encodeURIComponent(report.protocol)}/attachments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${currentCitizenToken}` },
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type,
        dataBase64
      })
    });
    uploaded.push(attachment);
  }

  return uploaded;
}

function showDemoEmailCode(code) {
  const note = document.querySelector("#email-demo-code-note");
  if (!note) return;

  if (!code) {
    note.classList.add("hidden");
    note.textContent = "";
    return;
  }

  note.textContent = `Codigo de teste local: ${code}.`;
  note.classList.remove("hidden");
  document.querySelectorAll("[data-code-input]").forEach((input, index) => {
    input.value = String(code)[index] || "";
  });
}

function clearCodeInputs() {
  document.querySelectorAll("[data-code-input]").forEach((input) => {
    input.value = "";
  });
}

function updateConfirmationTimer() {
  const timer = document.querySelector("#email-code-timer");
  if (!timer) return;

  if (!pendingCitizenConfirmationExpiresAt) {
    timer.classList.add("hidden");
    timer.textContent = "";
    return;
  }

  const remainingSeconds = Math.max(0, Math.ceil((pendingCitizenConfirmationExpiresAt - Date.now()) / 1000));
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(remainingSeconds % 60).padStart(2, "0");
  timer.textContent = remainingSeconds
    ? `Codigo valido por ${minutes}:${seconds}.`
    : "Codigo expirado. Gere outro codigo para continuar.";
  timer.classList.remove("hidden");
}

function startConfirmationTimer(expiresAt) {
  pendingCitizenConfirmationExpiresAt = expiresAt ? new Date(expiresAt).getTime() : Date.now() + 15 * 60 * 1000;
  window.clearInterval(confirmationTimerInterval);
  updateConfirmationTimer();
  confirmationTimerInterval = window.setInterval(updateConfirmationTimer, 1000);
}

function applyConfirmationEmailResult(emailResult, fallbackCode = "") {
  const demoCodeValue = emailResult?.demoCode || emailResult?.demoEmailCode || fallbackCode;
  pendingCitizenConfirmationCode = demoCodeValue;
  startConfirmationTimer(emailResult?.expiresAt || new Date(Date.now() + 15 * 60 * 1000).toISOString());
  clearCodeInputs();
  showDemoEmailCode(IS_LOCAL_ENVIRONMENT ? demoCodeValue : "");
  return demoCodeValue;
}

function generateLocalConfirmationCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function normalizeApiAd(ad) {
  return {
    id: ad.id,
    advertiserName: ad.advertiserName || ad.advertiser_name || "Anunciante",
    campaignTitle: ad.campaignTitle || ad.campaign_title || "Campanha",
    imageUrl: ad.imageUrl || ad.image_url || "./assets/jornal-de-uberaba-logo.jpg",
    destinationUrl: ad.destinationUrl || ad.destination_url || FALACIDADAO_PUBLIC_DOWNLOAD_URL,
    screen: ad.screen || "all_site",
    startsAt: ad.startsAt || String(ad.starts_at || "").slice(0, 10),
    endsAt: ad.endsAt || String(ad.ends_at || "").slice(0, 10),
    status: ad.status || "active",
    impressions: Number(ad.impressions || 0),
    clicks: Number(ad.clicks || 0)
  };
}

function replaceAdvertisements(nextAds) {
  if (!Array.isArray(nextAds) || !nextAds.length) return;
  advertisements.splice(0, advertisements.length, ...nextAds.map(normalizeApiAd));
  renderAdSlots();
  renderAdsTable();
  renderDashboard();
}

async function loadPublicAdvertisementsFromApi() {
  const screens = Object.keys(adImageSizes);
  const found = new Map();
  await Promise.all(screens.map(async (screen) => {
    const ad = await apiRequest(`/advertisements/serve?screen=${encodeURIComponent(screen)}`);
    if (ad?.id) found.set(ad.id, ad);
  }));
  replaceAdvertisements([...found.values()]);
}

async function loadAdminAdvertisementsFromApi() {
  if (!currentAdminToken) return;
  const ads = await apiRequest("/admin/advertisements", {
    headers: { Authorization: `Bearer ${currentAdminToken}` }
  });
  replaceAdvertisements(ads);
}

async function loadDashboardFromApi() {
  if (!currentAdminToken) return;
  apiDashboardSummary = await apiRequest("/admin/dashboard/summary", {
    headers: { Authorization: `Bearer ${currentAdminToken}` }
  });
  renderDashboard();
}

function normalizeErpReportFromApi(report) {
  const identityType = report.identityType || report.identity_type || "identified";
  return {
    protocol: report.protocol || "",
    id: report.id || "",
    identityType,
    user: identityType === "anonymous"
      ? "Denuncia anonima"
      : report.createdByName || report.created_by_name || report.user || "Cidadao",
    neighborhood: report.neighborhood || "Nao informado",
    category: report.category || "Outros",
    status: report.status || "Denuncia cadastrada",
    responsible: report.responsible || "Atendimento JU",
    agency: report.agency || "A definir",
    content: report.description || report.content || "",
    answer: report.answer || "Denuncia recebida pelo Fala Cidadao. Aguardando triagem administrativa.",
    createdAt: report.createdAt || report.created_at || ""
  };
}

async function buildAuthenticatedAttachmentPreview(attachment) {
  const response = await fetch(`${API_BASE_URL}${attachment.downloadUrl}`, {
    headers: { Authorization: `Bearer ${currentAdminToken}` }
  });
  if (!response.ok) throw new Error("Falha ao carregar anexo.");
  const blob = await response.blob();
  return {
    ...attachment,
    previewUrl: URL.createObjectURL(blob)
  };
}

function renderErpAttachments(attachments = []) {
  const container = document.querySelector("#erp-attachments-list");
  if (!container) return;
  currentErpAttachments = attachments;

  if (!attachments.length) {
    container.textContent = "Nenhuma foto ou video enviado para esta denuncia.";
    return;
  }

  container.innerHTML = attachments
    .map((attachment) => {
      const url = attachment.previewUrl || `${API_BASE_URL}${attachment.downloadUrl}`;
      const name = escapeHtml(attachment.originalName || attachment.fileName || "Anexo");
      if (String(attachment.mimeType || "").startsWith("image/")) {
        return `
          <a class="erp-attachment-card" href="${escapeHtml(url)}" target="_blank" rel="noopener">
            <img src="${escapeHtml(url)}" alt="${name}" />
            <span>${name}</span>
          </a>
        `;
      }
      if (String(attachment.mimeType || "").startsWith("video/")) {
        return `
          <div class="erp-attachment-card">
            <video src="${escapeHtml(url)}" controls></video>
            <span>${name}</span>
          </div>
        `;
      }
      return `
        <a class="erp-attachment-card" href="${escapeHtml(url)}" target="_blank" rel="noopener">
          <span class="erp-attachment-icon">Anexo</span>
          <span>${name}</span>
        </a>
      `;
    })
    .join("");
}

async function loadErpAttachments(report) {
  renderErpAttachments([]);
  if (!currentAdminToken || !report?.protocol) return;
  const attachments = await apiRequest(`/reports/${encodeURIComponent(report.protocol)}/attachments`, {
    headers: { Authorization: `Bearer ${currentAdminToken}` }
  });
  if (!Array.isArray(attachments) || !attachments.length) {
    renderErpAttachments([]);
    return;
  }
  const previews = await Promise.all(
    attachments.map((attachment) => buildAuthenticatedAttachmentPreview(attachment).catch(() => attachment))
  );
  renderErpAttachments(previews);
}

async function loadErpReportsFromApi() {
  if (!currentAdminToken) return;
  try {
    const reports = await apiRequest("/admin/reports", {
      headers: { Authorization: `Bearer ${currentAdminToken}` }
    });
    if (!Array.isArray(reports)) return;
    erpReports.splice(0, erpReports.length, ...reports.map(normalizeErpReportFromApi));
    selectedErpReport = erpReports[0] || null;
    currentErpFilterMode = "status";
    currentErpStatusFilters = [];
    currentErpUserFilters = [];
    currentErpNeighborhoodFilters = [];
    currentErpCategoryFilters = [];
    currentErpDateFrom = "";
    currentErpDateTo = "";
    syncPendingErpFiltersFromCurrent();
    currentErpPage = 1;
    renderErpReports();
    if (selectedErpReport) {
      showErpReport(selectedErpReport);
    }
    renderDashboard();
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      currentAdminToken = "";
      currentAdminUser = null;
      window.localStorage.removeItem("falacidadaoAdminToken");
    }
    const table = document.querySelector("#erp-reports-table");
    if (table) {
      table.innerHTML = `
        <tr>
          <td colspan="7">Nao foi possivel carregar as denuncias da API. Faca login novamente no painel administrativo.</td>
        </tr>
      `;
    }
    throw error;
  }
}

function trackAdImpression(ad, screen) {
  if (!ad?.id) return;
  const eventKey = `${apiSessionId}:impression:${screen}:${ad.id}`;
  if (trackedAdEvents.has(eventKey)) return;
  trackedAdEvents.add(eventKey);
  void apiRequest(`/advertisements/${encodeURIComponent(ad.id)}/impressions`, {
    method: "POST",
    body: JSON.stringify({ eventKey })
  }).catch(() => {
    trackedAdEvents.delete(eventKey);
  });
}

function trackAdClick(ad) {
  if (!ad?.id) return;
  const eventKey = `${apiSessionId}:click:${ad.id}:${Date.now()}`;
  void apiRequest(`/advertisements/${encodeURIComponent(ad.id)}/clicks`, {
    method: "POST",
    body: JSON.stringify({ eventKey })
  }).catch(() => {});
}

function requireCitizenLogin(viewId) {
  if (!protectedCitizenViews.includes(viewId) || isCitizenLoggedIn()) {
    return true;
  }

  alert("Para acessar o Fala Cidadao, informe seu login e senha. Se for o primeiro acesso, faca seu cadastro.");
  showView("citizen-login");
  return false;
}

function renderNeighborhoodOptions(selector, placeholder) {
  const select = document.querySelector(selector);
  if (!select || !Array.isArray(UBERABA_NEIGHBORHOODS_MASTER)) return;

  select.innerHTML = [
    `<option value="">${placeholder}</option>`,
    ...UBERABA_NEIGHBORHOODS_MASTER.map((item) => `<option value="${item.name}">${item.name}</option>`)
  ].join("");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isAdWithinPeriod(ad, today = new Date()) {
  if (!ad.startsAt || !ad.endsAt) return true;
  const current = new Date(today.toISOString().slice(0, 10));
  const startsAt = new Date(ad.startsAt);
  const endsAt = new Date(ad.endsAt);
  return startsAt <= current && current <= endsAt;
}

function getEligibleAds() {
  return advertisements.filter((item) => item.status === "active" && isAdWithinPeriod(item));
}

function renderAdSlots() {
  const activeAds = getEligibleAds();
  document.querySelectorAll(".ad-slot").forEach((slot) => {
    const screen = slot.dataset.screen || "all_site";
    const screenAds = activeAds.filter((item) => item.screen === "all_site" || item.screen === screen);
    const ad = screenAds.length ? screenAds[adRotationIndex % screenAds.length] : null;
    if (!ad) {
      slot.innerHTML = "<strong>Jornal de Uberaba</strong><span>Espaco institucional disponivel</span>";
      return;
    }

    ad.impressions += 1;
    trackAdImpression(ad, screen);
    slot.innerHTML = `
      <a class="ad-image-link" href="${escapeHtml(ad.destinationUrl)}" target="_blank" rel="noopener" data-click="${escapeHtml(ad.id)}">
        <img src="${escapeHtml(ad.imageUrl)}" alt="${escapeHtml(ad.campaignTitle)}" />
        <span>
          <strong>${escapeHtml(ad.campaignTitle)}</strong>
          <em>${escapeHtml(ad.advertiserName)}</em>
        </span>
      </a>
    `;
  });
}

function rotateAdvertisements() {
  const activeAds = getEligibleAds();
  if (activeAds.length <= 1) return;
  adRotationIndex = (adRotationIndex + 1) % activeAds.length;
  renderAdSlots();
}

function renderAdClients() {
  const clientOptions = document.querySelector("#ad-form select[name='clientId']");
  clientOptions.innerHTML = `
    <option value="">Selecione o cliente anunciante</option>
    ${adClients.map((client) => `<option value="${client.id}">${client.clientName}</option>`).join("")}
  `;

  document.querySelector("#ad-clients-table").innerHTML = adClients
    .map(
      (client) => `
        <tr>
          <td>${client.clientName}</td>
          <td>${client.cnpj}</td>
          <td>${client.phone}</td>
          <td>${client.contactName}</td>
          <td>${client.legalRepresentative}</td>
        </tr>
      `
    )
    .join("");
}

function renderAdsTable() {
  const tbody = document.querySelector("#ads-table");
  tbody.innerHTML = advertisements
    .map(
      (ad) => `
        <tr>
          <td>${ad.advertiserName}</td>
          <td>${ad.campaignTitle}</td>
          <td>${screenLabel(ad.screen)}</td>
          <td>${ad.startsAt} a ${ad.endsAt}</td>
          <td>${statusLabel(ad.status)}</td>
          <td>${ad.impressions}</td>
          <td>${ad.clicks}</td>
          <td>
            <button type="button" data-toggle="${ad.id}">
              ${ad.status === "active" ? "Pausar" : "Ativar"}
            </button>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderDashboard() {
  const dashboardMetrics = apiDashboardSummary
    ? {
        ...metrics,
        users: apiDashboardSummary.registeredUsers,
        reports: apiDashboardSummary.reports
      }
    : metrics;
  const cards = [
    ["Downloads do app", dashboardMetrics.downloads],
    ["Usuarios cadastrados", dashboardMetrics.users],
    ["Denuncias", dashboardMetrics.reports],
    ["Anuncios", apiDashboardSummary?.advertisements ?? advertisements.length],
    ["Impressoes de anuncios", apiDashboardSummary?.advertisementImpressions ?? advertisements.reduce((total, ad) => total + Number(ad.impressions || 0), 0)],
    ["Cliques de anuncios", apiDashboardSummary?.advertisementClicks ?? advertisements.reduce((total, ad) => total + Number(ad.clicks || 0), 0)],
    ["Resolvidas", dashboardMetrics.resolved],
    ["Abertas", dashboardMetrics.open],
    ["Aguardando resposta", dashboardMetrics.waiting],
    ["Tempo medio resposta", dashboardMetrics.avgResponse]
  ];

  document.querySelector("#metric-grid").innerHTML = cards
    .map(([label, value]) => `<article class="metric-card"><span>${label}</span><strong>${value}</strong></article>`)
    .join("");

  renderBars("#reports-by-month", reportsByMonth);
  renderBars("#reports-by-status", reportsByStatus);
  renderBars(
    "#ads-ranking",
    advertisements.map((ad) => [ad.campaignTitle, ad.clicks])
  );
  renderBars("#top-users-ranking", topUsers);
  renderBars("#top-neighborhoods-ranking", topNeighborhoods);
}

function renderErpReports() {
  const search = document.querySelector("#erp-search")?.value.toLowerCase().trim() || "";
  const status = currentErpStatusFilters;
  const user = currentErpUserFilters;
  const neighborhood = currentErpNeighborhoodFilters;
  const category = currentErpCategoryFilters;
  const dateFrom = currentErpDateFrom || "";
  const dateTo = currentErpDateTo || "";
  const filteredRows = erpReports.filter((report) => {
    const matchesStatus = !status.length || status.includes(report.status);
    const matchesUser = !user.length || user.includes(report.user);
    const matchesNeighborhood = !neighborhood.length || neighborhood.includes(report.neighborhood);
    const matchesCategory = !category.length || category.includes(report.category);
    const reportDate = String(report.createdAt || "").slice(0, 10);
    const matchesDateFrom = !dateFrom || (reportDate && reportDate >= dateFrom);
    const matchesDateTo = !dateTo || (reportDate && reportDate <= dateTo);
    const haystack = [
      report.protocol,
      report.user,
      report.neighborhood,
      report.category,
      report.status,
      report.responsible,
      report.content,
      report.answer
    ].join(" ").toLowerCase();
    return matchesStatus && matchesUser && matchesNeighborhood && matchesCategory && matchesDateFrom && matchesDateTo && haystack.includes(search);
  });
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / erpPageSize));
  currentErpPage = Math.min(Math.max(currentErpPage, 1), totalPages);
  const pageStart = (currentErpPage - 1) * erpPageSize;
  const rows = filteredRows.slice(pageStart, pageStart + erpPageSize);

  renderErpFilterControls();
  renderErpPagination(filteredRows.length, pageStart, rows.length);

  document.querySelector("#erp-reports-table").innerHTML = rows
    .map(
      (report) => `
        <tr data-erp-open="${escapeHtml(report.protocol)}" class="${selectedErpReport?.protocol === report.protocol ? "selected-row" : ""}">
          <td>${escapeHtml(report.protocol)}</td>
          <td>${escapeHtml(report.user)}</td>
          <td>${escapeHtml(report.neighborhood)}</td>
          <td>${escapeHtml(report.category)}</td>
          <td><span class="status-pill">${escapeHtml(report.status)}</span></td>
          <td>${escapeHtml(report.responsible)}</td>
          <td><button type="button">Abrir</button></td>
        </tr>
      `
    )
    .join("");

  if (!rows.length) {
    document.querySelector("#erp-reports-table").innerHTML = `
      <tr><td colspan="7">Nenhuma denuncia encontrada.</td></tr>
    `;
  }
}

function resetErpPagination() {
  currentErpPage = 1;
}

function renderErpPagination(totalRows, pageStart, visibleRows) {
  const info = document.querySelector("#erp-pagination-info");
  const buttons = document.querySelector("#erp-page-buttons");
  if (!info || !buttons) return;

  if (!totalRows) {
    info.textContent = "Demandas 0-0 de 0";
    buttons.innerHTML = "";
    return;
  }

  const first = pageStart + 1;
  const last = pageStart + visibleRows;
  const totalPages = Math.ceil(totalRows / erpPageSize);
  info.textContent = `Demandas ${first}-${last} de ${totalRows}`;
  buttons.innerHTML = Array.from({ length: totalPages }, (_, index) => {
    const page = index + 1;
    const start = index * erpPageSize + 1;
    const end = Math.min((index + 1) * erpPageSize, totalRows);
    return `
      <button type="button" class="${page === currentErpPage ? "active" : ""}" data-erp-page="${page}">
        ${start}-${end}
      </button>
    `;
  }).join("");
}

function activeErpFilterLabels() {
  return [
    ...pendingErpStatusFilters.map((value) => ["Status", value, "status"]),
    ...pendingErpUserFilters.map((value) => ["Usuario", value, "user"]),
    ...pendingErpNeighborhoodFilters.map((value) => ["Bairro", value, "neighborhood"]),
    ...pendingErpCategoryFilters.map((value) => ["Categoria", value, "category"]),
    ...(pendingErpDateFrom ? [["Data inicial", pendingErpDateFrom, "dateFrom"]] : []),
    ...(pendingErpDateTo ? [["Data final", pendingErpDateTo, "dateTo"]] : [])
  ];
}

function syncPendingErpFiltersFromCurrent() {
  pendingErpStatusFilters = [...currentErpStatusFilters];
  pendingErpUserFilters = [...currentErpUserFilters];
  pendingErpNeighborhoodFilters = [...currentErpNeighborhoodFilters];
  pendingErpCategoryFilters = [...currentErpCategoryFilters];
  pendingErpDateFrom = currentErpDateFrom;
  pendingErpDateTo = currentErpDateTo;
}

function applyPendingErpFilters() {
  currentErpStatusFilters = [...pendingErpStatusFilters];
  currentErpUserFilters = [...pendingErpUserFilters];
  currentErpNeighborhoodFilters = [...pendingErpNeighborhoodFilters];
  currentErpCategoryFilters = [...pendingErpCategoryFilters];
  currentErpDateFrom = pendingErpDateFrom;
  currentErpDateTo = pendingErpDateTo;
  resetErpPagination();
  renderErpReports();
}

function clearErpFilters() {
  currentErpFilterMode = "status";
  currentErpStatusFilters = [];
  currentErpUserFilters = [];
  currentErpNeighborhoodFilters = [];
  currentErpCategoryFilters = [];
  currentErpDateFrom = "";
  currentErpDateTo = "";
  syncPendingErpFiltersFromCurrent();
  resetErpPagination();
  document.querySelector("#erp-search").value = "";
  renderErpReports();
}

function togglePendingErpFilter(group, value) {
  const lists = {
    status: pendingErpStatusFilters,
    user: pendingErpUserFilters,
    neighborhood: pendingErpNeighborhoodFilters,
    category: pendingErpCategoryFilters
  };
  const list = lists[group];
  if (!list) return;
  const index = list.indexOf(value);
  if (index >= 0) {
    list.splice(index, 1);
  } else {
    list.push(value);
  }
}

function removeCurrentErpFilter(group, value) {
  if (group === "dateFrom") pendingErpDateFrom = "";
  if (group === "dateTo") pendingErpDateTo = "";
  const lists = {
    status: pendingErpStatusFilters,
    user: pendingErpUserFilters,
    neighborhood: pendingErpNeighborhoodFilters,
    category: pendingErpCategoryFilters
  };
  const list = lists[group];
  if (list) {
    const index = list.indexOf(value);
    if (index >= 0) list.splice(index, 1);
  }
  renderErpFilterControls();
}

function renderErpFilterControls() {
  document.querySelectorAll("[data-erp-filter-mode]").forEach((button) => {
    button.classList.toggle("active", button.dataset.erpFilterMode === currentErpFilterMode);
  });

  const container = document.querySelector("#erp-filter-options");
  if (!container) return;
  const datePanel = document.querySelector("#erp-date-filter");
  datePanel?.classList.toggle("hidden", currentErpFilterMode !== "date");
  const dateFromInput = document.querySelector("#erp-date-from");
  const dateToInput = document.querySelector("#erp-date-to");
  if (dateFromInput) dateFromInput.value = pendingErpDateFrom;
  if (dateToInput) dateToInput.value = pendingErpDateTo;

  const counts = erpReports.reduce((acc, report) => {
    acc[report.status] = (acc[report.status] || 0) + 1;
    acc[`usuario:${report.user}`] = (acc[`usuario:${report.user}`] || 0) + 1;
    acc[`bairro:${report.neighborhood}`] = (acc[`bairro:${report.neighborhood}`] || 0) + 1;
    acc[`categoria:${report.category}`] = (acc[`categoria:${report.category}`] || 0) + 1;
    acc.all += 1;
    return acc;
  }, { all: 0 });

  const optionFactories = {
    new: () => [{ value: "Denuncia cadastrada", label: "Denuncias novas", countKey: "Denuncia cadastrada", dataKey: "status" }],
    status: () => erpStatusFilters
      .filter((filter) => filter.value !== "all")
      .map((filter) => ({ ...filter, countKey: filter.value, dataKey: "status" })),
    user: () => [
      ...[...new Set(erpReports.map((report) => report.user).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "pt-BR"))
        .map((item) => ({ value: item, label: item, countKey: `usuario:${item}`, dataKey: "user" }))
    ],
    neighborhood: () => [
      ...[...new Set(erpReports.map((report) => report.neighborhood).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "pt-BR"))
        .map((item) => ({ value: item, label: item, countKey: `bairro:${item}`, dataKey: "neighborhood" }))
    ],
    category: () => [
      ...[...new Set(erpReports.map((report) => report.category).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "pt-BR"))
        .map((item) => ({ value: item, label: item, countKey: `categoria:${item}`, dataKey: "category" }))
    ]
  };

  const filters = (optionFactories[currentErpFilterMode] || optionFactories.status)();
  const pendingValues = {
    status: pendingErpStatusFilters,
    user: pendingErpUserFilters,
    neighborhood: pendingErpNeighborhoodFilters,
    category: pendingErpCategoryFilters
  };

  container.innerHTML = currentErpFilterMode === "date"
    ? "<span class=\"erp-filter-help\">Informe o periodo e clique em OK.</span>"
    : filters
    .filter((filter) => counts[filter.countKey])
    .map((filter) => `
      <button
        type="button"
        class="${pendingValues[filter.dataKey].includes(filter.value) ? "active" : ""}"
        data-erp-${filter.dataKey}-filter="${escapeHtml(filter.value)}"
      >
        <span>${escapeHtml(filter.label)}</span>
        <strong>${counts[filter.countKey] || 0}</strong>
      </button>
    `)
    .join("");

  const activeFilters = document.querySelector("#erp-active-filters");
  if (activeFilters) {
    const labels = activeErpFilterLabels();
    activeFilters.innerHTML = labels.length
      ? labels.map(([label, value, group]) => `
        <span>
          ${escapeHtml(label)}: <strong>${escapeHtml(value)}</strong>
          <button type="button" aria-label="Remover filtro ${escapeHtml(value)}" data-erp-remove-filter="${escapeHtml(group)}" data-erp-remove-value="${escapeHtml(value)}">×</button>
        </span>
      `).join("")
      : "<span>Sem subfiltros aplicados.</span>";
  }
}

function showErpReport(report) {
  if (!report) return;
  selectedErpReport = report;
  document.querySelector("#erp-email-form")?.classList.add("hidden");
  document.querySelector("#erp-detail-protocol").textContent = report.protocol;
  document.querySelector("#erp-detail-identity").textContent = report.identityType === "anonymous" ? "Denuncia anonima" : report.user;
  document.querySelector("#erp-detail-content").textContent = report.content;
  document.querySelector("#erp-detail-answer").textContent = report.answer;
  document.querySelector("#erp-detail-status").textContent = report.status;
  document.querySelector("#erp-detail-agency").textContent = report.agency;
  document.querySelector("#erp-action-status").value = report.status;
  document.querySelector("#erp-action-answer").value = "";
  renderGeneratedErpArticle(report.protocol);
  renderErpConversation(report.protocol);
  void loadErpAttachments(report).catch(() => {
    const container = document.querySelector("#erp-attachments-list");
    if (container) container.textContent = "Nao foi possivel carregar os anexos desta denuncia.";
  });
}

function buildLocalArticleDraft(report) {
  const title = `${report.category || "Demanda publica"} mobiliza apuracao em ${report.neighborhood || "Uberaba"}`;
  const subtitle = `Fala Cidadao recebeu a denuncia ${report.protocol}; Jornal de Uberaba acompanha o caso e preserva a identidade do denunciante.`;
  const description = report.content || "A denuncia encaminhada ao Fala Cidadao relata uma situacao que demanda verificacao jornalistica.";
  return {
    title,
    subtitle,
    paragraphs: [
      `O Jornal de Uberaba recebeu, por meio da plataforma Fala Cidadao, a denuncia registrada sob o protocolo ${report.protocol}, relacionada a ${report.category || "uma demanda de interesse publico"} no bairro ${report.neighborhood || "na cidade"}. A identidade do denunciante permanece preservada, conforme as normas internas do sistema.`,
      `Segundo o relato encaminhado, ${description} A situacao passa por verificacao para que sejam reunidas informacoes complementares e avaliados os possiveis impactos para moradores, usuarios dos servicos publicos e demais pessoas envolvidas.`,
      "A apuracao jornalistica deve buscar dados, ouvir fontes relacionadas ao caso e oportunizar a manifestacao da parte mencionada antes de eventual publicacao. Esse procedimento reforca o compromisso com o contraditorio, a imparcialidade e a correta contextualizacao dos fatos.",
      "O Jornal de Uberaba seguira acompanhando a demanda e podera atualizar a comunidade conforme novas informacoes forem confirmadas. Caso haja resposta oficial ou esclarecimento adicional, o conteudo sera incorporado ao historico da denuncia no sistema Fala Cidadao.",
      "A reportagem, quando concluida, devera apresentar os fatos apurados de forma responsavel, com linguagem clara e foco no interesse publico, sem expor dados pessoais do denunciante."
    ]
  };
}

function renderGeneratedErpArticle(protocol) {
  const container = document.querySelector("#erp-ai-article");
  if (!container) return;
  const article = generatedErpArticles[protocol];
  if (!article) {
    container.textContent = "Nenhuma materia gerada para esta denuncia.";
    return;
  }

  container.innerHTML = `
    <h4>${escapeHtml(article.title)}</h4>
    <strong>${escapeHtml(article.subtitle)}</strong>
    ${(article.paragraphs || []).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
  `;
}

async function generateErpArticle() {
  if (!selectedErpReport) {
    alert("Selecione uma denuncia antes de gerar a materia.");
    return;
  }

  const button = document.querySelector("#erp-generate-article-button");
  if (button) {
    button.disabled = true;
    button.textContent = "Gerando...";
  }

  try {
    let article;
    if (currentAdminToken && currentAdminToken !== "local-admin-session-token") {
      const result = await apiRequest(`/admin/reports/${encodeURIComponent(selectedErpReport.protocol)}/generate-article`, {
        method: "POST",
        headers: { Authorization: `Bearer ${currentAdminToken}` },
        body: JSON.stringify({ provider: "auto" })
      });
      article = result.article;
    }
    if (!article) {
      article = buildLocalArticleDraft(selectedErpReport);
    }
    generatedErpArticles[selectedErpReport.protocol] = article;
    renderGeneratedErpArticle(selectedErpReport.protocol);
    if (!reportConversations[selectedErpReport.protocol]) {
      reportConversations[selectedErpReport.protocol] = [];
    }
    reportConversations[selectedErpReport.protocol].push({
      author: "Materia gerada por IA",
      text: `${article.title}\n${article.subtitle}\n\n${(article.paragraphs || []).join("\n\n")}`,
      date: new Date().toLocaleString("pt-BR")
    });
    renderErpConversation(selectedErpReport.protocol);
    alert("Materia gerada e anexada ao historico da denuncia.");
  } catch (error) {
    const article = buildLocalArticleDraft(selectedErpReport);
    generatedErpArticles[selectedErpReport.protocol] = article;
    renderGeneratedErpArticle(selectedErpReport.protocol);
    alert("A API de IA nao respondeu. Foi gerada uma materia local para teste.");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Gerar materia";
    }
  }
}

function publishGeneratedErpArticle() {
  if (!selectedErpReport) {
    alert("Selecione uma denuncia antes de publicar a materia.");
    return;
  }

  const article = generatedErpArticles[selectedErpReport.protocol];
  if (!article) {
    alert("Gere a materia antes de registrar a publicacao no historico.");
    return;
  }

  if (!reportConversations[selectedErpReport.protocol]) {
    reportConversations[selectedErpReport.protocol] = [];
  }

  const publicationDate = new Date().toLocaleString("pt-BR");
  reportConversations[selectedErpReport.protocol].push({
    author: "Publicacao da materia",
    text: `Materia publicada no Jornal de Uberaba.\nTitulo: ${article.title}\nSubtitulo: ${article.subtitle}\nProtocolo: ${selectedErpReport.protocol}`,
    date: publicationDate
  });
  selectedErpReport.answer = `Materia publicada em ${publicationDate}.`;
  renderErpConversation(selectedErpReport.protocol);
  renderErpReports();
  alert("Publicacao da materia registrada no historico da denuncia.");
}

function buildErpReportText(report) {
  if (!report) return "";
  return [
    `Protocolo: ${report.protocol}`,
    "Identidade: denunciante preservado em sigilo",
    `Bairro: ${report.neighborhood}`,
    `Categoria: ${report.category}`,
    `Situacao: ${report.status}`,
    `Responsavel: ${report.responsible}`,
    `Orgao acionado: ${report.agency}`,
    "",
    "Denuncia:",
    report.content || "Nao informada.",
    "",
    "Resposta do Falacidadao:",
    report.answer || "Sem resposta registrada."
  ].join("\n");
}

function buildInstitutionalEmailBody(report) {
  return [
    "Prezado(a),",
    "",
    `O Jornal de Uberaba, por meio da plataforma Fala Cidadao, recebeu a denuncia registrada sob o protocolo ${report.protocol}.`,
    "",
    "Descricao da denuncia:",
    "",
    report.content || "Denuncia sem descricao informada.",
    "",
    "Em observancia aos principios da etica jornalistica, da imparcialidade, do contraditorio e do direito de resposta, informamos que a denuncia encontra-se em fase de apuracao.",
    "",
    "A identidade do denunciante e protegida pelas normas internas do sistema Fala Cidadao e sera preservada integralmente, nao sendo divulgada em nenhuma etapa da apuracao, tampouco em eventual publicacao da materia.",
    "",
    "Antes da conclusao da reportagem, o Jornal de Uberaba oportuniza a parte mencionada o exercicio do direito de manifestacao, para que possa apresentar sua versao dos fatos, prestar esclarecimentos, encaminhar documentos ou quaisquer outras informacoes que julgue relevantes para a correta compreensao do caso.",
    "",
    "Solicitamos que a manifestacao seja encaminhada respondendo a este mesmo e-mail, preferencialmente no prazo de 24 horas contadas do recebimento desta mensagem, para que possa ser analisada pela equipe de reportagem e anexada ao historico da denuncia no sistema Fala Cidadao.",
    "",
    "Caso nao haja manifestacao dentro do prazo editorial necessario ao fechamento da materia, o Jornal de Uberaba podera publicar a reportagem com as informacoes disponiveis ate o momento, registrando expressamente que foi assegurada a oportunidade de manifestacao da parte envolvida, sem prejuizo da publicacao posterior de eventuais esclarecimentos encaminhados.",
    "",
    "Reiteramos que o objetivo desta comunicacao e assegurar uma apuracao jornalistica responsavel, equilibrada e comprometida com a veracidade dos fatos, garantindo tratamento isonomico a todas as partes envolvidas.",
    "",
    "Permanecemos a disposicao para quaisquer esclarecimentos.",
    "",
    "Atenciosamente,",
    "",
    "Fala Cidadao",
    "Jornal de Uberaba",
    "Sistema de Recebimento e Apuracao de Denuncias",
    "",
    "falacidadao@jornaldeuberaba.com.br"
  ].join("\n");
}

function renderErpEmailAttachments() {
  const container = document.querySelector("#erp-email-attachments");
  if (!container) return;

  if (!currentErpAttachments.length) {
    container.textContent = "Nenhuma foto ou video carregado para anexar ao e-mail.";
    return;
  }

  container.innerHTML = [
    "<strong>Anexos que acompanham esta denuncia:</strong>",
    ...currentErpAttachments.map((attachment) => {
      const name = attachment.originalName || attachment.fileName || "Anexo";
      const type = attachment.mimeType || "arquivo";
      return `<span>${escapeHtml(name)} - ${escapeHtml(type)}</span>`;
    })
  ].join("");
}

function openSelectedErpReportEmailForm() {
  if (!selectedErpReport) {
    alert("Selecione uma denuncia antes de enviar por e-mail.");
    return;
  }

  document.querySelector("#erp-email-from").value = "falacidadao@jornaldeuberaba.com.br";
  document.querySelector("#erp-email-to").value = "";
  document.querySelector("#erp-email-subject").value = `Denuncia Fala Cidadao no ${selectedErpReport.protocol}`;
  document.querySelector("#erp-email-body").value = buildInstitutionalEmailBody(selectedErpReport);
  renderErpEmailAttachments();
  document.querySelector("#erp-email-form").classList.remove("hidden");
  document.querySelector("#erp-email-to").focus();
}

function closeErpEmailForm() {
  document.querySelector("#erp-email-form")?.classList.add("hidden");
}

function handleErpEmailSubmit(event) {
  event.preventDefault();
  if (!selectedErpReport) {
    alert("Selecione uma denuncia antes de enviar por e-mail.");
    return;
  }

  const to = document.querySelector("#erp-email-to").value.trim();
  const from = document.querySelector("#erp-email-from").value.trim();
  const subject = document.querySelector("#erp-email-subject").value.trim();
  const body = document.querySelector("#erp-email-body").value.trim();
  if (!to || !body) {
    alert("Informe o destinatario e confira o corpo do e-mail.");
    return;
  }

  if (!reportConversations[selectedErpReport.protocol]) {
    reportConversations[selectedErpReport.protocol] = [];
  }

  const attachmentNames = currentErpAttachments
    .map((attachment) => attachment.originalName || attachment.fileName || "Anexo")
    .join(", ");
  reportConversations[selectedErpReport.protocol].push({
    author: "Falacidadao - e-mail enviado",
    text: [
      `Remetente: ${from}`,
      `Destinatario: ${to}`,
      `Assunto: ${subject}`,
      attachmentNames ? `Anexos: ${attachmentNames}` : "Anexos: nenhum anexo carregado.",
      "",
      body
    ].join("\n"),
    date: new Date().toLocaleString("pt-BR")
  });
  reportConversations[selectedErpReport.protocol].push({
    author: "Sistema",
    text: "Quando a resposta ao e-mail for recebida pela integracao oficial, ela sera anexada automaticamente a este historico e o status sera alterado para Aguardando JU.",
    date: new Date().toLocaleString("pt-BR")
  });
  renderErpConversation(selectedErpReport.protocol);
  closeErpEmailForm();
  alert("E-mail registrado no historico da denuncia. No ambiente real, o envio deve sair pelo remetente falacidadao@jornaldeuberaba.com.br via servico de e-mail da API.");
}

function registerInboundEmailReply(report, from, message) {
  if (!report) return;
  const replyFrom = from || "destinatario informado";
  const replyMessage = message || "Manifestacao recebida por e-mail e anexada automaticamente ao historico da denuncia.";

  report.status = "Aguardando JU";
  if (!reportConversations[report.protocol]) {
    reportConversations[report.protocol] = [];
  }
  reportConversations[report.protocol].push({
    author: "Retorno de e-mail recebido",
    text: [
      `Remetente: ${replyFrom}`,
      "",
      replyMessage
    ].join("\n"),
    date: new Date().toLocaleString("pt-BR")
  });
  reportConversations[report.protocol].push({
    author: "Sistema",
    text: "Status alterado automaticamente para Aguardando JU apos recebimento do retorno por e-mail.",
    date: new Date().toLocaleString("pt-BR")
  });

  if (selectedErpReport?.protocol === report.protocol) {
    showErpReport(report);
  }
  renderErpReports();
}

function printSelectedErpReport() {
  if (!selectedErpReport) {
    alert("Selecione uma denuncia antes de imprimir.");
    return;
  }

  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) {
    alert("Nao foi possivel abrir a janela de impressao. Verifique o bloqueador de pop-up do navegador.");
    return;
  }

  const text = buildErpReportText(selectedErpReport)
    .split("\n")
    .map((line) => `<p>${escapeHtml(line) || "&nbsp;"}</p>`)
    .join("");
  const printableImages = currentErpAttachments
    .filter((attachment) => String(attachment.mimeType || "").startsWith("image/") && (attachment.previewUrl || attachment.downloadUrl))
    .map((attachment) => {
      const url = attachment.previewUrl || `${API_BASE_URL}${attachment.downloadUrl}`;
      const name = attachment.originalName || attachment.fileName || "Foto da denuncia";
      return `
        <figure>
          <img src="${escapeHtml(url)}" alt="${escapeHtml(name)}" />
          <figcaption>${escapeHtml(name)}</figcaption>
        </figure>
      `;
    })
    .join("");
  printWindow.document.write(`
    <!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(selectedErpReport.protocol)} - Fala Cidadao</title>
        <style>
          body { color: #111; font-family: Arial, sans-serif; margin: 32px; }
          h1 { font-size: 22px; margin: 0 0 18px; }
          p { font-size: 14px; line-height: 1.45; margin: 0 0 8px; white-space: pre-wrap; }
          .brand { border-bottom: 2px solid #d60012; margin-bottom: 20px; padding-bottom: 12px; }
          .attachments { break-before: auto; margin-top: 24px; }
          figure { break-inside: avoid; margin: 0 0 18px; }
          img { border: 1px solid #ddd; max-height: 520px; max-width: 100%; object-fit: contain; }
          figcaption { color: #444; font-size: 12px; margin-top: 6px; }
        </style>
      </head>
      <body>
        <div class="brand">
          <h1>Fala Cidadao - Jornal de Uberaba</h1>
          <strong>${escapeHtml(selectedErpReport.protocol)}</strong>
        </div>
        ${text}
        ${printableImages ? `<section class="attachments"><h2>Anexos fotograficos</h2>${printableImages}</section>` : ""}
        <script>
          window.addEventListener("load", () => {
            window.print();
          });
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

function renderErpConversation(protocol) {
  const messages = reportConversations[protocol] || [];
  const container = document.querySelector("#erp-conversation-list");
  if (!container) return;

  if (!messages.length) {
    container.textContent = "Nenhuma conversa registrada.";
    return;
  }

  container.innerHTML = messages
    .map(
      (message) => `
        <div class="conversation-message ${message.author === "Jornal de Uberaba" ? "from-ju" : "from-citizen"}">
          <strong>${message.author}</strong>
          <p>${message.text}</p>
          <span>${message.date}</span>
        </div>
      `
    )
    .join("");
}

function renderAdminUsers() {
  document.querySelector("#admin-users-table").innerHTML = adminUsers
    .map(
      (user) => `
        <tr>
          <td>${user.name}</td>
          <td>${user.email}</td>
          <td>${user.userType || "Administrativo"}</td>
          <td>${user.department}</td>
          <td>${user.profile}</td>
          <td>
            <select data-admin-status-email="${escapeHtml(user.email)}">
              <option ${user.status === "Ativo" ? "selected" : ""}>Ativo</option>
              <option ${user.status === "Bloqueado" ? "selected" : ""}>Bloqueado</option>
            </select>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderConsentPreferences() {
  const form = document.querySelector("#consent-form");
  if (!form) return;

  Object.entries(marketingConsents).forEach(([key, value]) => {
    const input = form.elements[key];
    if (input && input.type === "checkbox") {
      input.checked = Boolean(value);
    }
  });
  document.querySelector("#consent-audit-log").textContent =
    `Ultima alteracao: ${marketingConsents.updatedAt}.`;
}

function renderBars(selector, rows) {
  const max = Math.max(1, ...rows.map((row) => Number(row[1])));
  document.querySelector(selector).innerHTML = rows
    .map(([label, value]) => {
      const width = Math.max(6, Math.round((Number(value) / max) * 100));
      return `
        <div class="bar-row">
          <span><b>${label}</b><em>${value}</em></span>
          <div class="bar"><i style="width:${width}%"></i></div>
        </div>
      `;
    })
    .join("");
}

function screenLabel(screen) {
  return {
    all_site: "Todo o site",
    splash: "Abertura",
    citizen_home: "Inicial",
    signup_login: "Cadastro/Login",
    new_report: "Nova denuncia",
    media_upload: "Fotos e videos",
    protocol_generated: "Protocolo",
    report_tracking: "Acompanhamento"
  }[screen];
}

function statusLabel(status) {
  return {
    active: "Ativo",
    paused: "Pausado",
    ended: "Encerrado"
  }[status];
}

function citizenStatusLabel(status) {
  return {
    "Denuncia cadastrada": "Denuncia cadastrada",
    "Aguardando apuracao": "Aguardando apuracao",
    "Concluida": "Concluida",
    "Aguardando resposta": "Aguardando resposta",
    "Resolvida": "Concluida",
    "Realizada": "Concluida",
    "Encaminhada": "Aguardando apuracao",
    "Em apuracao": "Aguardando apuracao",
    "Virou reportagem": "Aguardando apuracao"
  }[status] || status || "Denuncia cadastrada";
}

document.querySelectorAll(".sidebar button").forEach((button) => {
  button.addEventListener("click", () => {
    showView(button.dataset.view);
  });
});

function showView(viewId) {
  if (!requireCitizenLogin(viewId)) return;

  document.body.classList.toggle("admin-login-mode", adminLoginViews.includes(viewId));
  document.body.classList.toggle("admin-mode", adminPanelViews.includes(viewId));
  document.querySelector("#admin-sidebar")?.classList.toggle("hidden", !adminPanelViews.includes(viewId));
  document.querySelectorAll(".sidebar button, .admin-sidebar button, .view").forEach((item) => item.classList.remove("active"));
  document.querySelector(`#${viewId}`)?.classList.add("active");
  document.querySelector(`.sidebar button[data-view="${viewId}"]`)?.classList.add("active");
  document.querySelector(`.admin-sidebar button[data-admin-view-target="${viewId}"]`)?.classList.add("active");
  if (viewId === "ads") {
    void loadAdminAdvertisementsFromApi().catch(() => {});
  }
  if (viewId === "erp") {
    void loadErpReportsFromApi().catch(() => {});
  }
  if (viewId === "dashboard") {
    void loadDashboardFromApi().catch(() => {});
    void loadErpReportsFromApi().catch(() => {});
  }
}

function openDirectViewFromHash() {
  const normalizedHash = window.location.hash.toLowerCase().split("?")[0];
  const isAdminQueryRoute = new URLSearchParams(window.location.search).get("admin") === "1";
  const isAdminPathRoute = window.location.pathname.replace(/\/+$/, "") === "/admin";
  const route = isAdminQueryRoute || isAdminPathRoute ? "users" : directViewRoutes[normalizedHash];
  if (route) {
    showView(route);
  }
}

window.addEventListener("hashchange", openDirectViewFromHash);

function showCitizenReportDetail(report) {
  selectedCitizenProtocol = report.protocol;
  document.querySelector("#detail-protocol").textContent = report.protocol;
  document.querySelector("#detail-category").textContent = report.category;
  document.querySelector("#detail-report-text").textContent = report.description || report.content || "";
  document.querySelector("#detail-answer").textContent = report.answer || "Denuncia recebida pelo Fala Cidadao. O caso foi registrado e aguarda retorno.";
  document.querySelector("#detail-status").textContent = citizenStatusLabel(report.status);
  document.querySelector("#citizen-reply-text").value = "";
  renderCitizenStatusFlow(report.status);
  renderCitizenFollowupActions(report.status);
  renderCitizenReplies(selectedCitizenProtocol);
  showView("report-detail");
}

function renderCitizenStatusFlow(status) {
  const container = document.querySelector("#citizen-status-steps");
  if (!container) return;

  const current = citizenStatusLabel(status);
  const steps = ["Denuncia cadastrada", "Aguardando apuracao", "Concluida", "Aguardando resposta"];
  container.innerHTML = steps
    .map((step) => `<span class="${step === current ? "active" : ""}">${escapeHtml(step)}</span>`)
    .join("");
}

function renderCitizenFollowupActions(status) {
  const actions = document.querySelector("#citizen-followup-actions");
  if (!actions) return;

  const current = citizenStatusLabel(status);
  const canAct = current === "Concluida" || current === "Aguardando resposta";
  actions.classList.toggle("hidden", !canAct);
}

function normalizeCitizenReport(report) {
  return {
    protocol: report.protocol,
    status: report.status,
    category: report.category,
    neighborhood: report.neighborhood,
    description: report.description || report.content || "",
    answer: report.answer || "Denuncia recebida pelo Fala Cidadao. O caso foi registrado e aguarda retorno.",
    createdAt: report.createdAt || report.created_at || ""
  };
}

function mergeCitizenReports(reports) {
  const merged = new Map();
  const baseReports = IS_LOCAL_ENVIRONMENT ? citizenPanelDemoReports : [];
  [...baseReports, ...reports.map(normalizeCitizenReport)].forEach((report) => {
    merged.set(report.protocol, normalizeCitizenReport(report));
  });
  return [...merged.values()];
}

function updateCitizenReportStatus(protocol, status, historyText) {
  const statusLabel = citizenStatusLabel(status);
  const historyDate = new Date().toLocaleString("pt-BR");
  currentCitizenReports = currentCitizenReports.map((report) => (
    report.protocol === protocol ? { ...report, status } : report
  ));
  if (!reportConversations[protocol]) {
    reportConversations[protocol] = [];
  }
  reportConversations[protocol].push({
    author: "Cidadao",
    text: historyText,
    date: historyDate
  });
  reportConversations[protocol].push({
    author: "Sistema",
    text: `Status alterado para ${statusLabel}.`,
    date: historyDate
  });
  document.querySelector("#detail-status").textContent = statusLabel;
  renderCitizenStatusFlow(status);
  renderCitizenFollowupActions(status);
  renderCitizenReplies(protocol);
  renderCitizenDashboard();
}

function renderCitizenDashboard() {
  const list = document.querySelector("#citizen-dashboard-list");
  const empty = document.querySelector("#citizen-dashboard-empty");
  if (!list || !empty) return;

  const reports = currentCitizenReports.map(normalizeCitizenReport);
  empty.classList.toggle("hidden", reports.length > 0);
  list.innerHTML = reports
    .map((report) => `
      <article class="citizen-dashboard-item">
        <div class="citizen-dashboard-summary">
          <span><b>Protocolo:</b> ${escapeHtml(report.protocol)}</span>
          <span><b>Categoria:</b> ${escapeHtml(report.category)}</span>
          <span><b>Resumo:</b> ${escapeHtml(report.description)}</span>
          <em><b>Status:</b> ${escapeHtml(citizenStatusLabel(report.status))}</em>
        </div>
        <button type="button" data-citizen-report-open="${escapeHtml(report.protocol)}">Acompanhar</button>
      </article>
    `)
    .join("");
}

async function loadCitizenDashboard() {
  if (currentCitizenToken) {
    try {
      const reports = await apiRequest("/reports/my", {
        headers: { Authorization: `Bearer ${currentCitizenToken}` }
      });
      currentCitizenReports = mergeCitizenReports(Array.isArray(reports) ? reports : []);
      renderCitizenDashboard();
      return;
    } catch {
      // Usa os dados locais do prototipo quando a API nao estiver disponivel.
    }
  }

  const citizenName = currentCitizen?.name || "";
  currentCitizenReports = mergeCitizenReports(erpReports
    .filter((report) => report.user === citizenName || report.user === "Cidadao" || report.user === "Cidadao Demonstracao")
    .map(normalizeCitizenReport));
  renderCitizenDashboard();
}

function renderCitizenReplies(protocol) {
  const messages = reportConversations[protocol] || [];
  const replies = messages.length ? [] : citizenReplies[protocol] || [];
  const container = document.querySelector("#citizen-reply-list");
  if (!container) return;

  const history = [
    ...messages.map((message) => ({
      author: message.author,
      text: message.text,
      date: message.date
    })),
    ...replies.map((reply) => ({
      author: "Cidadao",
      text: reply.text,
      date: reply.date
    }))
  ];

  if (!history.length) {
    container.textContent = "Nenhuma interacao registrada ainda.";
    return;
  }

  container.innerHTML = history
    .map(
      (item) => `
        <div class="citizen-reply-item">
          <strong>${escapeHtml(item.author)} - ${escapeHtml(item.date)}</strong>
          <p>${escapeHtml(item.text)}</p>
        </div>
      `
    )
    .join("");
}

document.body.addEventListener("click", (event) => {
  const clickedAd = event.target.closest("[data-click]");
  const toggledAd = event.target.closest("[data-toggle]");
  const viewButton = event.target.closest("[data-view-target]");
  const adminViewButton = event.target.closest("[data-admin-view-target]");
  const adminLogoutButton = event.target.closest("#admin-logout-button");
  const erpOpenButton = event.target.closest("[data-erp-open]");
  const erpFilterModeButton = event.target.closest("[data-erp-filter-mode]");
  const erpStatusButton = event.target.closest("[data-erp-status-filter]");
  const erpUserButton = event.target.closest("[data-erp-user-filter]");
  const erpNeighborhoodButton = event.target.closest("[data-erp-neighborhood-filter]");
  const erpCategoryButton = event.target.closest("[data-erp-category-filter]");
  const erpPageButton = event.target.closest("[data-erp-page]");
  const erpApplyButton = event.target.closest("#erp-apply-filters");
  const erpRemoveFilterButton = event.target.closest("[data-erp-remove-filter]");
  const citizenReportOpenButton = event.target.closest("[data-citizen-report-open]");
  const clickId = clickedAd?.dataset.click;
  const toggleId = toggledAd?.dataset.toggle;
  const viewTarget = viewButton?.dataset.viewTarget;
  const adminViewTarget = adminViewButton?.dataset.adminViewTarget;
  const erpProtocol = erpOpenButton?.dataset.erpOpen;
  const erpFilterMode = erpFilterModeButton?.dataset.erpFilterMode;
  const erpStatusFilter = erpStatusButton?.dataset.erpStatusFilter;
  const erpUserFilter = erpUserButton?.dataset.erpUserFilter;
  const erpNeighborhoodFilter = erpNeighborhoodButton?.dataset.erpNeighborhoodFilter;
  const erpCategoryFilter = erpCategoryButton?.dataset.erpCategoryFilter;
  const erpPage = Number(erpPageButton?.dataset.erpPage || 0);
  const erpRemoveFilter = erpRemoveFilterButton?.dataset.erpRemoveFilter;
  const erpRemoveValue = erpRemoveFilterButton?.dataset.erpRemoveValue;
  const citizenReportProtocol = citizenReportOpenButton?.dataset.citizenReportOpen;

  if (adminLogoutButton) {
    currentAdminToken = "";
    currentAdminUser = null;
    window.localStorage.removeItem("falacidadaoAdminToken");
    showView("users");
    return;
  }

  if (adminViewTarget) {
    showView(adminViewTarget);
    return;
  }

  if (viewTarget) {
    showView(viewTarget);
    if (!isCitizenLoggedIn() && protectedCitizenViews.includes(viewTarget)) {
      return;
    }
  }

  if (erpFilterMode) {
    currentErpFilterMode = erpFilterMode;
    renderErpFilterControls();
    return;
  }

  if (erpApplyButton) {
    applyPendingErpFilters();
    return;
  }

  if (erpRemoveFilter) {
    removeCurrentErpFilter(erpRemoveFilter, erpRemoveValue);
    return;
  }

  if (erpStatusFilter) {
    togglePendingErpFilter("status", erpStatusFilter);
    renderErpFilterControls();
    return;
  }

  if (erpUserFilter) {
    togglePendingErpFilter("user", erpUserFilter);
    renderErpFilterControls();
    return;
  }

  if (erpNeighborhoodFilter) {
    togglePendingErpFilter("neighborhood", erpNeighborhoodFilter);
    renderErpFilterControls();
    return;
  }

  if (erpCategoryFilter) {
    togglePendingErpFilter("category", erpCategoryFilter);
    renderErpFilterControls();
    return;
  }

  if (erpPage) {
    currentErpPage = erpPage;
    renderErpReports();
    return;
  }

  if (viewButton?.dataset.reportProtocol) {
    if (!requireCitizenLogin("report-detail")) return;

    selectedCitizenProtocol = viewButton.dataset.reportProtocol;
    document.querySelector("#detail-protocol").textContent = viewButton.dataset.reportProtocol;
    document.querySelector("#detail-category").textContent = viewButton.dataset.reportSummary || "";
    document.querySelector("#detail-report-text").textContent = viewButton.dataset.reportContent;
    document.querySelector("#detail-answer").textContent = viewButton.dataset.reportAnswer;
    document.querySelector("#detail-status").textContent = viewButton.dataset.reportStatus;
    document.querySelector("#citizen-reply-text").value = "";
    renderCitizenReplies(selectedCitizenProtocol);
  }

  if (clickId) {
    const ad = advertisements.find((item) => item.id === clickId);
    if (ad) {
      ad.clicks += 1;
      trackAdClick(ad);
      renderAdsTable();
      renderDashboard();
    }
  }

  if (toggleId) {
    const ad = advertisements.find((item) => item.id === toggleId);
    if (ad) {
      const previousStatus = ad.status;
      ad.status = ad.status === "active" ? "paused" : "active";
      if (currentAdminToken) {
        apiRequest(`/admin/advertisements/${encodeURIComponent(ad.id)}`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${currentAdminToken}` },
          body: JSON.stringify({ ...ad, status: ad.status })
        }).catch(() => {
          ad.status = previousStatus;
          renderAdSlots();
          renderAdsTable();
          alert("API indisponivel para alterar o status do anuncio.");
        });
      }
      renderAdSlots();
      renderAdsTable();
    }
  }

  if (citizenReportProtocol) {
    const report = currentCitizenReports.map(normalizeCitizenReport).find((item) => item.protocol === citizenReportProtocol);
    if (report) {
      showCitizenReportDetail(report);
    }
  }

  if (erpProtocol) {
    const report = erpReports.find((item) => item.protocol === erpProtocol);
    if (report) {
      showErpReport(report);
      renderErpReports();
    }
  }
});

document.body.addEventListener("change", (event) => {
  const statusControl = event.target.closest("[data-admin-status-email]");
  if (!statusControl) return;

  const user = adminUsers.find((item) => item.email === statusControl.dataset.adminStatusEmail);
  if (!user) return;

  user.status = statusControl.value;
  renderAdminUsers();
  alert(`Status do usuario ${user.email} alterado para ${user.status}.`);
});

document.querySelector("#citizen-login-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  void handleCitizenLogin(event.currentTarget);
});

async function handleCitizenLogin(formElement) {
  const form = new FormData(formElement);
  const email = String(form.get("email")).trim().toLowerCase();
  const password = form.get("password");

  try {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    currentCitizen = result.user;
    currentCitizenToken = result.token;
    window.localStorage.setItem("falacidadaoCitizenToken", currentCitizenToken);
    formElement.reset();
    alert(`Bem-vindo ao Fala Cidadao, ${result.user.name}. Login validado pela API.`);
    await loadCitizenDashboard();
    showView("citizen-dashboard");
    return;
  } catch {
    // Mantem o prototipo navegavel quando a API local nao estiver ligada.
  }

  const user = citizenUsers.find((item) => item.email.toLowerCase() === email);

  if (!user || user.password !== password) {
    alert("Login ou senha invalidos. Se for seu primeiro acesso, use a opcao de cadastro.");
    return;
  }

  if (user.status !== "Ativo") {
    alert("Cadastro ainda nao ativo. Conclua a confirmacao do e-mail.");
    return;
  }

  currentCitizen = user;
  formElement.reset();
  alert(`Bem-vindo ao Fala Cidadao, ${user.name}.`);
  await loadCitizenDashboard();
  showView("citizen-dashboard");
}

document.querySelector("#citizen-signup-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  void handleCitizenSignup(event.currentTarget);
});

async function handleCitizenSignup(formElement) {
  const form = new FormData(formElement);
  const email = String(form.get("email")).trim().toLowerCase();
  const password = form.get("password");
  const confirmPassword = form.get("confirmPassword");

  if (password !== confirmPassword) {
    alert("A senha e a confirmacao da senha devem ser iguais.");
    return;
  }

  if (citizenUsers.some((user) => user.email.toLowerCase() === email)) {
    alert("Ja existe cadastro de cidadao com este e-mail. Use o login.");
    showView("citizen-login");
    return;
  }

  pendingCitizenSignup = {
    name: form.get("name"),
    email,
    whatsapp: form.get("whatsapp"),
    neighborhood: form.get("neighborhood"),
    status: "Pendente",
    password
  };

  try {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: pendingCitizenSignup.name,
        email,
        password
      })
    });
    pendingCitizenConfirmationToken = result.token || "";
    if (pendingCitizenConfirmationToken) {
      window.localStorage.setItem("falacidadaoPendingCitizenToken", pendingCitizenConfirmationToken);
    }
    const demoCodeValue = applyConfirmationEmailResult(result.email);
    if (demoCodeValue && IS_LOCAL_ENVIRONMENT) {
      alert(`Codigo de teste local: ${demoCodeValue}. Ele tambem ficou preenchido na tela.`);
      return;
    }
    alert("Codigo de confirmacao enviado para o e-mail informado.");
    return;
  } catch (error) {
    const message = String(error.message || "");
    const isNetworkFallback = message.includes("fetch") || message.includes("Failed") || message.includes("Falha ao comunicar");
    if (!isNetworkFallback) {
      alert(error.message);
      return;
    }
  }

  if (IS_LOCAL_ENVIRONMENT) {
    const localCode = generateLocalConfirmationCode();
    applyConfirmationEmailResult(null, localCode);
    alert(`Codigo de teste local: ${localCode}. Ele tambem ficou preenchido na tela.`);
    return;
  }
  alert("Nao foi possivel enviar o codigo de confirmacao pela API. Tente novamente em instantes.");
}

async function handleResendEmailCode() {
  if (!pendingCitizenSignup && !pendingCitizenConfirmationToken) {
    alert("Preencha o cadastro primeiro para gerar um codigo.");
    return;
  }

  if (pendingCitizenConfirmationToken) {
    try {
      const result = await apiRequest("/auth/email-confirmation/resend", {
        method: "POST",
        headers: { Authorization: `Bearer ${pendingCitizenConfirmationToken}` }
      });
      const demoCodeValue = applyConfirmationEmailResult(result.email);
      alert(demoCodeValue && IS_LOCAL_ENVIRONMENT
        ? `Novo codigo gerado: ${demoCodeValue}. O codigo anterior nao vale mais.`
        : "Novo codigo enviado para o e-mail informado. O codigo anterior nao vale mais.");
      return;
    } catch (error) {
      alert(error.message);
      return;
    }
  }

  if (IS_LOCAL_ENVIRONMENT) {
    const localCode = generateLocalConfirmationCode();
    applyConfirmationEmailResult(null, localCode);
    alert(`Novo codigo gerado: ${localCode}. O codigo anterior nao vale mais.`);
    return;
  }
  alert("Nao foi possivel gerar um novo codigo agora. Tente novamente em instantes.");
}

document.querySelector("#erp-search").addEventListener("input", () => {
  resetErpPagination();
  renderErpReports();
});
document.querySelector("#erp-clear-filters").addEventListener("click", () => {
  clearErpFilters();
});
document.querySelector("#erp-date-from")?.addEventListener("change", (event) => {
  pendingErpDateFrom = event.currentTarget.value;
});
document.querySelector("#erp-date-to")?.addEventListener("change", (event) => {
  pendingErpDateTo = event.currentTarget.value;
});

document.querySelector("#erp-action-form").addEventListener("submit", (event) => {
  event.preventDefault();
  void handleErpActionSubmit();
});

document.querySelector("#erp-email-report-button")?.addEventListener("click", openSelectedErpReportEmailForm);
document.querySelector("#erp-generate-article-button")?.addEventListener("click", () => {
  void generateErpArticle();
});
document.querySelector("#erp-publish-article-button")?.addEventListener("click", publishGeneratedErpArticle);
document.querySelector("#erp-print-report-button")?.addEventListener("click", printSelectedErpReport);
document.querySelector("#erp-email-form")?.addEventListener("submit", handleErpEmailSubmit);
document.querySelector("#erp-email-cancel-button")?.addEventListener("click", closeErpEmailForm);

async function handleErpActionSubmit() {
  if (!selectedErpReport) {
    alert("Selecione uma denuncia para acompanhar.");
    return;
  }

  selectedErpReport.status = document.querySelector("#erp-action-status").value;
  const answer = document.querySelector("#erp-action-answer").value.trim();

  if (!answer) {
    alert("Digite a resposta ou continuidade da conversa.");
    return;
  }

  selectedErpReport.answer = answer;
  if (currentAdminToken) {
    try {
      await apiRequest(`/admin/reports/${encodeURIComponent(selectedErpReport.protocol)}/status`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentAdminToken}` },
        body: JSON.stringify({
          status: selectedErpReport.status,
          answer
        })
      });
    } catch {
      alert("API indisponivel para salvar a resposta da denuncia. Tente novamente em instantes.");
      return;
    }
  }
  if (!reportConversations[selectedErpReport.protocol]) {
    reportConversations[selectedErpReport.protocol] = [];
  }
  reportConversations[selectedErpReport.protocol].push({
    author: "Jornal de Uberaba",
    text: answer,
    date: new Date().toLocaleString("pt-BR")
  });
  showErpReport(selectedErpReport);
  renderErpReports();
  alert("Resposta e continuidade da conversa salvas no ERP.");
}

document.querySelector("#citizen-reply-form").addEventListener("submit", (event) => {
  event.preventDefault();
  void handleCitizenReplySubmit();
});

document.querySelector("#citizen-finish-report-button")?.addEventListener("click", () => {
  updateCitizenReportStatus(
    selectedCitizenProtocol,
    "Concluida",
    "Cidadao finalizou o acompanhamento da denuncia."
  );
  alert("Acompanhamento finalizado. Status: Concluida.");
});

document.querySelector("#citizen-answer-report-button")?.addEventListener("click", () => {
  document.querySelector("#citizen-reply-text")?.focus();
});

async function handleCitizenReplySubmit() {
  const text = document.querySelector("#citizen-reply-text").value.trim();
  const nextStatus = "Aguardando apuracao";

  if (!text) {
    alert("Digite a mensagem antes de enviar ao Falacidadao.");
    return;
  }

  if (currentCitizenToken) {
    try {
      await apiRequest(`/reports/${encodeURIComponent(selectedCitizenProtocol)}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${currentCitizenToken}` },
        body: JSON.stringify({ message: text })
      });
    } catch {
      alert("API indisponivel para salvar a resposta. Tente novamente em instantes.");
      return;
    }
  }

  if (!citizenReplies[selectedCitizenProtocol]) {
    citizenReplies[selectedCitizenProtocol] = [];
  }

  const historyDate = new Date().toLocaleString("pt-BR");
  citizenReplies[selectedCitizenProtocol].push({
    date: historyDate,
    text
  });
  if (!reportConversations[selectedCitizenProtocol]) {
    reportConversations[selectedCitizenProtocol] = [];
  }
  reportConversations[selectedCitizenProtocol].push({
    author: "Cidadao",
    text,
    date: historyDate
  });
  reportConversations[selectedCitizenProtocol].push({
    author: "Sistema",
    text: `Status alterado para ${citizenStatusLabel(nextStatus)}.`,
    date: historyDate
  });
  currentCitizenReports = currentCitizenReports.map((report) => (
    report.protocol === selectedCitizenProtocol ? { ...report, status: nextStatus } : report
  ));

  document.querySelector("#citizen-reply-text").value = "";
  document.querySelector("#detail-status").textContent = citizenStatusLabel(nextStatus);
  renderCitizenStatusFlow(nextStatus);
  renderCitizenFollowupActions(nextStatus);
  renderCitizenReplies(selectedCitizenProtocol);
  renderCitizenDashboard();
  if (selectedErpReport?.protocol === selectedCitizenProtocol) {
    renderErpConversation(selectedCitizenProtocol);
  }
  alert("Mensagem enviada ao Falacidadao. Status alterado para Aguardando apuracao.");
}

document.querySelector("#admin-login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  void handleAdminLogin(event.currentTarget);
});

async function handleAdminLogin(formElement) {
  const form = new FormData(formElement);
  const email = String(form.get("email")).trim().toLowerCase();
  const password = form.get("password");

  try {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    currentAdminToken = result.token;
    currentAdminUser = result.user;
    window.localStorage.setItem("falacidadaoAdminToken", currentAdminToken);
    alert(`Login validado pela API para ${email}.`);
    formElement.reset();
    showView("dashboard");
    void loadAdminAdvertisementsFromApi().catch(() => {});
    void loadDashboardFromApi().catch(() => {});
    void loadErpReportsFromApi().catch(() => {});
    return;
  } catch {
    if (!IS_LOCAL_ENVIRONMENT) {
      alert("Nao foi possivel validar o login na API. Tente novamente em instantes.");
      return;
    }
  }

  const user = adminUsers.find((item) => item.email.toLowerCase() === email);

  if (!user || user.password !== password) {
    alert("Login ou senha invalidos.");
    return;
  }

  if (user.status !== "Ativo") {
    alert("Usuario sem permissao de acesso. Verifique o status do cadastro.");
    return;
  }

  const permissions =
    accessProfilePermissions[user.profile] || "permissao administrativa configurada";
  currentAdminUser = user;
  currentAdminToken = "local-admin-session-token";
  window.localStorage.setItem("falacidadaoAdminToken", currentAdminToken);
  alert(`Login validado para ${email}. Permissao: ${user.profile}. ${permissions}.`);
  formElement.reset();
  showView("dashboard");
  void loadErpReportsFromApi().catch(() => {});
}

document.querySelector("#admin-user-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const email = form.get("email");
  const password = form.get("password");
  const confirmPassword = form.get("confirmPassword");

  if (password !== confirmPassword) {
    alert("A senha e a confirmacao da senha devem ser iguais.");
    return;
  }

  if (adminUsers.some((user) => user.email === email)) {
    alert("Ja existe usuario cadastrado com este e-mail.");
    return;
  }

  adminUsers.push({
    name: form.get("name"),
    email,
    userType: form.get("userType"),
    department: form.get("department"),
    profile: form.get("profile"),
    status: form.get("status"),
    password
  });
  event.currentTarget.reset();
  renderAdminUsers();
  alert("Usuario cadastrado no modulo administrativo.");
});

document.querySelector("#password-recovery-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const email = form.get("email");
  const newPassword = form.get("newPassword");
  const confirmNewPassword = form.get("confirmNewPassword");
  const user = adminUsers.find((item) => item.email === email);

  if (!user) {
    alert("Usuario nao encontrado.");
    return;
  }

  if (newPassword !== confirmNewPassword) {
    alert("A nova senha e a confirmacao devem ser iguais.");
    return;
  }

  user.password = newPassword;
  event.currentTarget.reset();
  alert("Senha alterada com sucesso.");
  showView("users");
});

document.querySelector("#ad-client-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (adClients.length >= 60) {
    alert("Limite de 60 clientes anunciantes atingido.");
    return;
  }

  const form = new FormData(event.currentTarget);
  adClients.push({
    id: crypto.randomUUID(),
    clientName: form.get("clientName"),
    cnpj: form.get("cnpj"),
    phone: form.get("phone"),
    contactName: form.get("contactName"),
    legalRepresentative: form.get("legalRepresentative")
  });
  event.currentTarget.reset();
  renderAdClients();
  alert("Cliente anunciante cadastrado.");
});

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", reject);
    reader.readAsDataURL(file);
  });
}

function getImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.addEventListener("load", () => {
      const dimensions = { width: image.naturalWidth, height: image.naturalHeight };
      URL.revokeObjectURL(objectUrl);
      resolve(dimensions);
    });
    image.addEventListener("error", () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Nao foi possivel ler o tamanho da imagem."));
    });
    image.src = objectUrl;
  });
}

function updateAdSizeHint() {
  const screen = document.querySelector("#ad-form input[name='screen']").value;
  const size = adImageSizes[screen];
  document.querySelector("#ad-size-hint").textContent =
    `Tamanho recomendado para ${size.label}: ${size.width} x ${size.height} px (${size.type}).`;
}

document.querySelector("#ad-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const imageFile = form.get("imageFile");
  const imageUrl = imageFile && imageFile.size > 0
    ? await readImageFile(imageFile)
    : form.get("imageUrl");
  const selectedScreen = form.get("screen");
  const recommendedSize = adImageSizes[selectedScreen];
  const selectedClient = adClients.find((client) => client.id === form.get("clientId"));
  const startsAt = form.get("startsAt");
  const endsAt = form.get("endsAt");

  if (!selectedClient) {
    alert("Selecione o cliente anunciante.");
    return;
  }

  if (endsAt < startsAt) {
    alert("A data final do anuncio nao pode ser anterior a data inicial.");
    return;
  }

  if (!imageUrl) {
    alert("Envie uma imagem do anuncio ou informe uma URL da imagem.");
    return;
  }

  if (imageFile && imageFile.size > 0) {
    const dimensions = await getImageDimensions(imageFile);
    if (dimensions.width !== recommendedSize.width || dimensions.height !== recommendedSize.height) {
      alert(
        `Imagem enviada: ${dimensions.width} x ${dimensions.height} px. ` +
        `Recomendado para ${recommendedSize.label}: ${recommendedSize.width} x ${recommendedSize.height} px.`
      );
    }
  }

  const adPayload = {
    id: crypto.randomUUID(),
    advertiserName: selectedClient.clientName,
    clientId: selectedClient.id,
    campaignTitle: form.get("campaignTitle"),
    imageUrl,
    destinationUrl: form.get("destinationUrl") || "#",
    screen: selectedScreen,
    startsAt,
    endsAt,
    status: form.get("status"),
    impressions: 0,
    clicks: 0
  };

  if (currentAdminToken) {
    try {
      const persistedAd = await apiRequest("/admin/advertisements", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentAdminToken}` },
        body: JSON.stringify(adPayload)
      });
      advertisements.push({
        ...adPayload,
        id: persistedAd.id
      });
    } catch {
      advertisements.push(adPayload);
      alert("API indisponivel para persistir o anuncio. Tente novamente em instantes.");
      return;
    }
  } else {
    advertisements.push(adPayload);
  }
  event.currentTarget.reset();
  renderAdSlots();
  renderAdsTable();
  renderDashboard();
});

document.querySelector("#consent-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  void handleConsentSubmit(event.currentTarget);
});

async function handleConsentSubmit(formElement) {
  const form = new FormData(formElement);
  [
    "allowEmailCommunications",
    "allowWhatsappMessages",
    "allowReportUpdates",
    "allowCampaignsNewsInstitutional",
    "allowOpinionSurveys",
    "allowAppNotifications"
  ].forEach((key) => {
    marketingConsents[key] = form.has(key);
  });
  marketingConsents.updatedAt = new Date().toLocaleString("pt-BR");
  if (currentCitizenToken) {
    try {
      await apiRequest("/users/me/marketing-consents", {
        method: "PUT",
        headers: { Authorization: `Bearer ${currentCitizenToken}` },
        body: JSON.stringify(marketingConsents)
      });
    } catch {
      alert("API indisponivel para salvar LGPD. Tente novamente em instantes.");
      return;
    }
  }
  renderConsentPreferences();
  alert("Preferencias LGPD atualizadas.");
}

document.querySelector("#email-confirmation-form").addEventListener("submit", (event) => {
  event.preventDefault();
  void handleEmailConfirmation();
});

document.querySelector("#resend-email-code-button")?.addEventListener("click", () => {
  void handleResendEmailCode();
});

async function handleEmailConfirmation() {
  const acceptedTerms = document.querySelector("#required-terms-consent")?.checked;
  const code = Array.from(document.querySelectorAll("[data-code-input]"))
    .map((input) => input.value.trim())
    .join("");

  if (code.length !== 4) {
    alert("Digite os 4 numeros do codigo enviado por e-mail.");
    return;
  }

  if (!acceptedTerms) {
    alert("Para confirmar o e-mail e concluir o cadastro, aceite o Termo de Uso e a Politica de Privacidade.");
    return;
  }

  if (pendingCitizenConfirmationExpiresAt && Date.now() > pendingCitizenConfirmationExpiresAt) {
    alert("Codigo expirado. Gere outro codigo para continuar.");
    return;
  }

  if (pendingCitizenConfirmationToken) {
    try {
      const result = await apiRequest("/auth/email-confirmation/confirm", {
        method: "POST",
        headers: { Authorization: `Bearer ${pendingCitizenConfirmationToken}` },
        body: JSON.stringify({ code })
      });
      currentCitizen = null;
      currentCitizenToken = "";
      pendingCitizenConfirmationToken = "";
      pendingCitizenSignup = null;
      pendingCitizenConfirmationCode = "";
      pendingCitizenConfirmationExpiresAt = 0;
      window.clearInterval(confirmationTimerInterval);
      updateConfirmationTimer();
      showDemoEmailCode("");
      window.localStorage.removeItem("falacidadaoCitizenToken");
      window.localStorage.removeItem("falacidadaoPendingCitizenToken");
      showView("signup-success");
      return;
    } catch (error) {
      alert(error.message);
      return;
    }
  }

  if (!pendingCitizenConfirmationCode || code !== pendingCitizenConfirmationCode) {
    alert("Codigo incorreto. Confira o codigo enviado por e-mail e tente novamente.");
    return;
  }

  if (pendingCitizenSignup) {
    pendingCitizenSignup.status = "Ativo";
    citizenUsers.push(pendingCitizenSignup);
    currentCitizen = null;
    pendingCitizenSignup = null;
  }

  currentCitizenToken = "";
  window.localStorage.removeItem("falacidadaoCitizenToken");
  pendingCitizenConfirmationCode = "";
  pendingCitizenConfirmationExpiresAt = 0;
  window.clearInterval(confirmationTimerInterval);
  updateConfirmationTimer();
  showDemoEmailCode("");
  showView("signup-success");
}

document.querySelectorAll("[data-code-input]").forEach((input, index, inputs) => {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 1);
    if (input.value && inputs[index + 1]) {
      inputs[index + 1].focus();
    }
  });
});

document.querySelectorAll("input[type='file'][data-max-files]").forEach((input) => {
  input.addEventListener("change", () => {
    const maxFiles = Number(input.dataset.maxFiles);
    if (input.files.length > maxFiles) {
      input.value = "";
      alert(`Limite permitido: ${maxFiles} arquivo(s).`);
    }
  });
});

document.querySelector("#report-category-select")?.addEventListener("change", (event) => {
  const isOther = event.currentTarget.value === "Outros";
  document.querySelector("#report-other-category-label")?.classList.toggle("hidden", !isOther);
  if (!isOther) {
    document.querySelector("#report-other-category-input").value = "";
  }
});

document.querySelector("#send-report-button").addEventListener("click", async () => {
  if (!requireCitizenLogin("report-form")) return;

  const selectedCategory = document.querySelector("#report-category-select").value;
  const otherCategory = document.querySelector("#report-other-category-input").value.trim();
  const category = selectedCategory === "Outros" ? otherCategory : selectedCategory;
  const neighborhood = document.querySelector("#report-neighborhood-select").value;
  const description = document.querySelector("#report-description-text").value.trim();
  const identity = document.querySelector("input[name='reportIdentity']:checked");
  if (!selectedCategory) {
    alert("Selecione a categoria da denuncia.");
    return;
  }

  if (selectedCategory === "Outros" && !otherCategory) {
    alert("Informe a categoria da denuncia no campo Outros.");
    return;
  }

  if (!neighborhood) {
    alert("Selecione o bairro ou local da denuncia.");
    return;
  }

  if (!description) {
    alert("Descreva a denuncia antes de enviar.");
    return;
  }

  if (!identity) {
    alert("Escolha se a denuncia sera anonima ou identificada.");
    return;
  }

  const reportPayload = {
    category,
    neighborhood,
    description,
    identityType: identity.value
  };

  if (currentCitizenToken) {
    try {
      const report = await apiRequest("/reports", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentCitizenToken}` },
        body: JSON.stringify(reportPayload)
      });
      const uploadedAttachments = await uploadReportAttachments(report);
      const citizenReport = { ...report, status: "Denuncia cadastrada" };
      selectedCitizenProtocol = report.protocol;
      currentCitizenReports.unshift(citizenReport);
      erpReports.unshift({
        protocol: report.protocol,
        user: report.identityType === "anonymous" ? "Denuncia anonima" : currentCitizen?.name || "Cidadao",
        neighborhood: report.neighborhood,
        category: report.category,
        status: citizenReport.status,
        responsible: "Atendimento JU",
        agency: "A definir",
        content: report.description,
        answer: "Denuncia recebida pelo Fala Cidadao. O caso foi registrado e aguarda retorno."
      });
      reportConversations[report.protocol] = [
        {
          author: "Cidadao",
          text: report.description,
          date: "Registro inicial"
        }
      ];
      if (uploadedAttachments.length) {
        reportConversations[report.protocol].push({
          author: "Sistema",
          text: `${uploadedAttachments.length} anexo(s) enviado(s) com a denuncia.`,
          date: "Anexos"
        });
      }
      document.querySelector("#detail-protocol").textContent = report.protocol;
      document.querySelector("#detail-category").textContent = report.category;
      document.querySelector("#detail-report-text").textContent = report.description;
      document.querySelector("#detail-answer").textContent = "Denuncia recebida pelo Fala Cidadao. O caso foi registrado e aguarda retorno.";
      document.querySelector("#detail-status").textContent = citizenStatusLabel(citizenReport.status);
      renderCitizenStatusFlow(citizenReport.status);
      renderCitizenFollowupActions(citizenReport.status);
      document.querySelector("#report-description-text").value = "";
      document.querySelector("#report-category-select").value = "";
      document.querySelector("#report-other-category-input").value = "";
      document.querySelector("#report-other-category-label").classList.add("hidden");
      document.querySelector("#report-image-files").value = "";
      document.querySelector("#report-video-files").value = "";
      renderErpReports();
      renderCitizenDashboard();
      renderCitizenReplies(report.protocol);
      alert(`Denuncia registrada com sucesso. Protocolo: ${report.protocol}. Anexos enviados: ${uploadedAttachments.length}.`);
      showView("report-detail");
      return;
    } catch (error) {
      alert(`API indisponivel para registrar a denuncia: ${error.message || "erro desconhecido"}. Tente novamente em instantes.`);
      return;
    }
  }

  alert("Denuncia validada localmente, mas sem token de API para persistir. Entre novamente e tente enviar.");
});

renderAdSlots();
renderAdsTable();
renderDashboard();
renderErpReports();
showErpReport(selectedErpReport);
renderAdminUsers();
renderAdClients();
renderConsentPreferences();
renderCitizenReplies(selectedCitizenProtocol);
renderNeighborhoodOptions("#report-neighborhood-select", "Selecione o bairro ou local");
renderNeighborhoodOptions("#citizen-signup-neighborhood", "Bairro de residencia");
updateAdSizeHint();
openDirectViewFromHash();
void loadPublicAdvertisementsFromApi().catch(() => {});
window.setInterval(rotateAdvertisements, 10000);

window.setTimeout(() => {
  document.querySelector("#splash-screen")?.classList.add("hidden");
}, 3000);
