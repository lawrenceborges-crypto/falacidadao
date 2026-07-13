const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const webDir = path.join(root, "apps", "falacidadao-commercial-reference");
const mobileDir = path.join(root, "apps", "falacidadao-mobile");
const androidDir = path.join(mobileDir, "android");
const iosDir = path.join(mobileDir, "ios");

const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function read(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

const webIndex = read(path.join(webDir, "index.html"));
const webApp = read(path.join(webDir, "app.js"));
const runtimeConfig = read(path.join(webDir, "runtime-config.js"));
const androidManifest = read(path.join(androidDir, "app", "src", "main", "AndroidManifest.xml"));
const androidBuild = read(path.join(androidDir, "app", "build.gradle"));
const androidPublicApp = read(path.join(androidDir, "app", "src", "main", "assets", "public", "app.js"));
const iosPublicApp = read(path.join(iosDir, "App", "App", "public", "app.js"));
const capacitorConfig = JSON.parse(read(path.join(mobileDir, "capacitor.config.json")));

new vm.Script(webApp, { filename: "app.js" });
new vm.Script(runtimeConfig, { filename: "runtime-config.js" });

assert(webIndex.includes("./runtime-config.js"), "index.html nao carrega runtime-config.js.");
assert(webApp.includes("window.FALACIDADAO_CONFIG?.apiBaseUrl"), "App nao usa URL de API configuravel para release.");
assert(runtimeConfig.includes("apiBaseUrl"), "runtime-config.js nao define apiBaseUrl.");
assert(fs.existsSync(path.join(root, "deploy", "mobile.runtime-config.production.example.js")), "Exemplo de runtime-config de producao ausente.");

assert(capacitorConfig.appId === "br.com.jornaldeuberaba.falacidadao", "App ID Capacitor incorreto.");
assert(capacitorConfig.appName === "Fala Cidadao", "Nome Capacitor incorreto.");
assert(androidBuild.includes('applicationId "br.com.jornaldeuberaba.falacidadao"'), "Application ID Android incorreto.");
assert(androidBuild.includes("versionCode 1"), "versionCode Android ausente.");
assert(androidBuild.includes('versionName "1.0"'), "versionName Android ausente.");
assert(androidManifest.includes('android:allowBackup="false"'), "Android release nao deve permitir backup automatico.");
assert(androidManifest.includes('android:usesCleartextTraffic="false"'), "Android release deve bloquear trafego HTTP claro.");
assert(androidManifest.includes("android.permission.INTERNET"), "Permissao de internet ausente no Android.");

assert(androidPublicApp.includes("loadPublicAdvertisementsFromApi"), "Android nao recebeu app.js atualizado.");
assert(iosPublicApp.includes("loadPublicAdvertisementsFromApi"), "iOS nao recebeu app.js atualizado.");
assert(fs.existsSync(path.join(androidDir, "gradlew.bat")), "Gradle wrapper Android ausente.");
assert(fs.existsSync(path.join(iosDir, "App", "App.xcodeproj", "project.pbxproj")), "Projeto iOS Xcode ausente.");

if (failures.length) {
  console.error("Mobile release readiness reprovado:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("Mobile release readiness aprovado.");
