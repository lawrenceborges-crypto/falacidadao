const assert = require("assert");
const net = require("net");
const { createServer, closeDatabase } = require("../apps/api/src/server");

const databaseUrl = process.env.DATABASE_URL || "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao";

async function request(baseUrl, pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  return { response, body };
}

function startFakeSmtpServer() {
  const messages = [];
  let currentMessage = "";
  let inData = false;

  const server = net.createServer((socket) => {
    socket.write("220 fake-smtp.local\r\n");
    socket.on("data", (chunk) => {
      const lines = chunk.toString("utf8").split(/\r?\n/);
      for (const rawLine of lines) {
        const line = rawLine.replace(/\r$/, "");
        if (!line && !inData) continue;

        if (inData) {
          if (line === ".") {
            messages.push(currentMessage);
            currentMessage = "";
            inData = false;
            socket.write("250 queued\r\n");
          } else {
            currentMessage += `${line}\n`;
          }
          continue;
        }

        if (/^EHLO/i.test(line) || /^HELO/i.test(line)) socket.write("250 fake-smtp.local\r\n");
        else if (/^MAIL FROM:/i.test(line)) socket.write("250 sender ok\r\n");
        else if (/^RCPT TO:/i.test(line)) socket.write("250 recipient ok\r\n");
        else if (/^DATA/i.test(line)) {
          inData = true;
          socket.write("354 end with dot\r\n");
        } else if (/^QUIT/i.test(line)) {
          socket.write("221 bye\r\n");
          socket.end();
        } else {
          socket.write("250 ok\r\n");
        }
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, messages, port: server.address().port });
    });
  });
}

async function main() {
  process.env.DATABASE_URL = databaseUrl;
  const fakeSmtp = await startFakeSmtpServer();
  process.env.EMAIL_DEMO_MODE = "false";
  process.env.SMTP_HOST = "127.0.0.1";
  process.env.SMTP_PORT = String(fakeSmtp.port);
  process.env.SMTP_SECURE = "false";
  process.env.SMTP_FROM = "falacidadao@jornaldeuberaba.com.br";
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;

  const api = createServer();
  await new Promise((resolve) => api.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${api.address().port}`;
  const email = `smtp-${Date.now()}@exemplo.com`;

  try {
    const result = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Cidadao SMTP",
        email,
        password: "1234"
      })
    });

    assert.equal(result.response.status, 201);
    assert.equal(result.body.email.sent, true);
    assert.equal(result.body.email.mode, "smtp");
    assert.equal(result.body.email.demoEmailCode, undefined);
    assert.equal(fakeSmtp.messages.length, 1);
    assert.ok(fakeSmtp.messages[0].includes(email));
    assert.match(fakeSmtp.messages[0], /codigo de confirmacao/i);

    console.log("SMTP smoke test aprovado.");
  } finally {
    await new Promise((resolve) => api.close(resolve));
    await closeDatabase();
    await new Promise((resolve) => fakeSmtp.server.close(resolve));
  }
}

main().catch(async (error) => {
  console.error(error);
  await closeDatabase();
  process.exit(1);
});
