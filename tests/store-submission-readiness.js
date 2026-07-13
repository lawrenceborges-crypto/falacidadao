const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const submissionDir = path.join(root, "deploy", "store-submission");
const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function read(relativePath) {
  const filePath = path.join(root, relativePath);
  assert(fs.existsSync(filePath), `Arquivo ausente: ${relativePath}`);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

const files = [
  "deploy/store-submission/store-listing.md",
  "deploy/store-submission/privacy-policy-public.md",
  "deploy/store-submission/data-safety.md",
  "deploy/store-submission/signing-and-assets.md",
  "deploy/mobile-release-checklist.md",
  "apps/falacidadao-mobile/README.md"
];

for (const file of files) read(file);

const storeListing = read("deploy/store-submission/store-listing.md");
const privacyPolicy = read("deploy/store-submission/privacy-policy-public.md");
const dataSafety = read("deploy/store-submission/data-safety.md");
const signing = read("deploy/store-submission/signing-and-assets.md");
const mobileChecklist = read("deploy/mobile-release-checklist.md");
const mobileReadme = read("apps/falacidadao-mobile/README.md");

assert(fs.existsSync(submissionDir), "Pasta deploy/store-submission ausente.");
assert(storeListing.includes("Fala Cidadao"), "Metadados nao incluem nome do app.");
assert(storeListing.includes("br.com.jornaldeuberaba.falacidadao"), "Metadados nao incluem bundle/package ID.");
assert(storeListing.includes("falacidadao@jornaldeuberaba.com.br"), "Metadados nao incluem e-mail de suporte.");
assert(storeListing.includes("TODO_PUBLIC_PRIVACY_POLICY_URL"), "Metadados devem expor pendencia da URL publica de privacidade.");
assert(storeListing.includes("TODO_REVIEWER_EMAIL"), "Metadados devem expor pendencia de conta de revisao.");

assert(privacyPolicy.includes("Politica de Privacidade Publica"), "Politica publica nao possui titulo esperado.");
assert(privacyPolicy.includes("falacidadao@jornaldeuberaba.com.br"), "Politica publica nao inclui contato.");
assert(privacyPolicy.includes("Revisar juridicamente"), "Politica publica deve indicar revisao juridica pendente.");

assert(dataSafety.includes("Data Collection"), "Data Safety nao descreve coleta de dados.");
assert(dataSafety.includes("Account deletion"), "Data Safety deve citar exclusao de conta.");
assert(dataSafety.includes("TODO_DEFINE_ACCOUNT_DELETION_PROCESS"), "Data Safety deve expor pendencia de exclusao de conta.");
assert(dataSafety.includes("No third-party ad SDK"), "Data Safety deve registrar ausencia atual de SDK terceiro de ads.");

assert(signing.includes("Never commit signing keys"), "Checklist de assinatura deve proibir commit de chaves.");
assert(signing.includes("app-release.aab"), "Checklist de assinatura deve citar artefato AAB.");
assert(signing.includes("TODO_ANDROID_UPLOAD_KEY"), "Checklist deve expor pendencia da chave Android.");

assert(mobileChecklist.includes("Store Metadata Still Needed"), "Checklist mobile deve manter secao de metadados.");
assert(mobileReadme.includes("mobile-release-checklist.md"), "README mobile deve apontar para checklist de release.");

if (failures.length) {
  console.error("Store submission readiness reprovado:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("Store submission readiness aprovado.");
