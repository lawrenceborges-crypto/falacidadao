const http = require("http");
const childProcess = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const appDir = path.join(root, "apps", "falacidadao-commercial-reference");
const offlineDir = path.join(root, ".offline");
const apiPort = Number(process.env.FALACIDADAO_OFFLINE_API_PORT || 3001);
const webPort = Number(process.env.FALACIDADAO_OFFLINE_WEB_PORT || 4173);

process.env.NODE_ENV = "development";
process.env.PORT = String(apiPort);
process.env.DATABASE_URL = "";
process.env.EMAIL_DEMO_MODE = "true";
process.env.FALACIDADAO_STORAGE_PROVIDER = "local";
process.env.FALACIDADAO_DB_PATH = path.join(offlineDir, "db.json");
process.env.FALACIDADAO_UPLOAD_DIR = path.join(offlineDir, "uploads");
process.env.CORS_ORIGIN = `http://localhost:${webPort}`;

const { createServer, closeDatabase } = require("../apps/api/src/server");

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

function staticServer() {
  return http.createServer((request, response) => {
    const requestPath = decodeURIComponent(new URL(request.url, `http://localhost:${webPort}`).pathname);
    const relativePath = requestPath === "/" ? "index.html" : requestPath.slice(1);
    const filePath = path.resolve(appDir, relativePath);

    if (!filePath.startsWith(appDir)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }

      response.writeHead(200, {
        "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream"
      });
      response.end(content);
    });
  });
}

async function listen(server, port, label) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, () => {
      server.off("error", reject);
      resolve();
    });
  }).catch((error) => {
    if (error.code === "EADDRINUSE") {
      throw new Error(`${label} nao iniciou porque a porta ${port} ja esta em uso.`);
    }
    throw error;
  });
}

async function main() {
  fs.mkdirSync(offlineDir, { recursive: true });
  const api = createServer();
  const web = staticServer();

  await listen(api, apiPort, "API offline");
  await listen(web, webPort, "Interface offline");

  console.log("Fala Cidadao offline iniciado.");
  console.log(`Interface: http://localhost:${webPort}`);
  console.log(`API local: http://localhost:${apiPort}`);
  console.log(`Banco local: ${process.env.FALACIDADAO_DB_PATH}`);
  console.log("Login cidadao: cidadao@exemplo.com / 1234");
  console.log("Login admin: admin@jornaldeuberaba.com.br / 1234");
  console.log("Para encerrar, pressione Ctrl+C.");

  if (process.env.FALACIDADAO_OPEN_BROWSER !== "false") {
    const url = `http://localhost:${webPort}`;
    if (process.platform === "win32") {
      childProcess.spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
    } else if (process.platform === "darwin") {
      childProcess.spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
    } else {
      childProcess.spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
    }
  }

  async function shutdown() {
    await Promise.all([
      new Promise((resolve) => web.close(resolve)),
      new Promise((resolve) => api.close(resolve))
    ]);
    await closeDatabase();
    process.exit(0);
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
