const net = require("net");
const tls = require("tls");

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

function waitForLine(socket) {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/).filter(Boolean);
      if (!lines.length) return;
      const last = lines[lines.length - 1];
      if (/^\d{3} /.test(last)) {
        socket.off("data", onData);
        socket.off("error", reject);
        resolve(lines);
      }
    };
    socket.on("data", onData);
    socket.once("error", reject);
  });
}

async function expectCode(socket, command, acceptedCodes) {
  if (command) {
    socket.write(`${command}\r\n`);
  }
  const lines = await waitForLine(socket);
  const code = Number(lines[lines.length - 1].slice(0, 3));
  if (!acceptedCodes.includes(code)) {
    throw new Error(`SMTP retornou ${code} para ${command || "conexao"}: ${lines.join(" | ")}`);
  }
  return lines;
}

function connectSmtp() {
  const port = Number(process.env.SMTP_PORT || 587);
  const host = process.env.SMTP_HOST;
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  return new Promise((resolve, reject) => {
    const socket = secure
      ? tls.connect({ host, port, servername: host }, () => resolve(socket))
      : net.connect({ host, port }, () => resolve(socket));
    socket.once("error", reject);
  });
}

function emailMessage({ to, subject, text }) {
  const from = process.env.SMTP_FROM;
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    text
  ].join("\r\n");
}

async function sendSmtpMail({ to, subject, text }) {
  const socket = await connectSmtp();
  try {
    await expectCode(socket, null, [220]);
    await expectCode(socket, `EHLO ${process.env.SMTP_HELO || "localhost"}`, [250]);

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      await expectCode(socket, "AUTH LOGIN", [334]);
      await expectCode(socket, Buffer.from(process.env.SMTP_USER).toString("base64"), [334]);
      await expectCode(socket, Buffer.from(process.env.SMTP_PASS).toString("base64"), [235]);
    }

    await expectCode(socket, `MAIL FROM:<${process.env.SMTP_FROM}>`, [250]);
    await expectCode(socket, `RCPT TO:<${to}>`, [250, 251]);
    await expectCode(socket, "DATA", [354]);
    socket.write(`${emailMessage({ to, subject, text })}\r\n.\r\n`);
    await expectCode(socket, null, [250]);
    await expectCode(socket, "QUIT", [221]);
  } finally {
    socket.end();
  }
}

async function sendEmailConfirmation({ to, code, name }) {
  const demoMode = process.env.EMAIL_DEMO_MODE === "true" || !smtpConfigured();
  if (demoMode) {
    return {
      sent: false,
      mode: "demo",
      demoCode: code,
      demoEmailCode: code
    };
  }

  await sendSmtpMail({
    to,
    subject: "Codigo de confirmacao - Fala Cidadao",
    text: [
      `Ola, ${name}.`,
      "",
      `Seu codigo de confirmacao do Fala Cidadao e: ${code}`,
      "",
      "Esse codigo expira em 15 minutos.",
      "Se voce nao solicitou este cadastro, ignore esta mensagem."
    ].join("\n")
  });

  return {
    sent: true,
    mode: "smtp"
  };
}

module.exports = {
  sendEmailConfirmation,
  smtpConfigured
};
