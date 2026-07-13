const http = require("http");
const fs = require("fs");
const path = require("path");

const appDir = path.resolve(__dirname, "..", "apps", "falacidadao-commercial-reference");
const port = Number(process.env.PORT || 4173);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png"
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://localhost:${port}`);
  const requestPath = decodeURIComponent(url.pathname);
  const relativePath = requestPath === "/" || requestPath === "/admin" ? "index.html" : requestPath.slice(1);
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

server.listen(port, () => {
  console.log(`Fala Cidadao disponivel em http://localhost:${port}`);
});
