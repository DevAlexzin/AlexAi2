const { randomInt } = require("node:crypto");
const { createInterface } = require("node:readline/promises");
const { parsePhoneNumberFromString } = require("libphonenumber-js");

function normalizePhone(value) {
  const digits = value
    .trim()
    .replace(/[ ()-]/g, "")
    .replace(/^\+/, "");
  if (!/^[1-9]\d{6,14}$/.test(digits)) return null;
  const phone = parsePhoneNumberFromString("+" + digits);
  return phone?.isPossible() ? phone.number.slice(1) : null;
}

async function chooseLogin(creds) {
  // Baileys sets me before the phone has confirmed a pairing request.
  if (creds.pairingCode && !creds.registered && !creds.account) {
    delete creds.me;
    delete creds.pairingCode;
  }
  if (creds.me || creds.registered) return null;

  const byCode = process.argv.includes("--code");
  if (!byCode && (!process.stdin.isTTY || process.argv.includes("--qr")))
    return null;
  if (byCode && process.env.WA_PHONE) {
    const phone = normalizePhone(process.env.WA_PHONE);
    if (!phone) throw Error("WA_PHONE debe incluir el prefijo internacional.");
    return phone;
  }
  if (!process.stdin.isTTY)
    throw Error("Para usar código sin terminal configura WA_PHONE.");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    if (!byCode) {
      while (true) {
        const choice = (
          await rl.question(
            "Vincular WhatsApp — 1) QR  2) Código de 8 dígitos [1] ",
          )
        ).trim();
        if (!choice || choice === "1") return null;
        if (choice === "2") break;
      }
    }
    while (true) {
      const phone = normalizePhone(
        await rl.question(
          "Número de WhatsApp con prefijo internacional (incluye +) ",
        ),
      );
      if (phone) return phone;
      console.log("Número inválido. Revisa el prefijo y la longitud.");
    }
  } finally {
    rl.close();
  }
}

function pairingHandler(socket, phone, print = console.log) {
  let requested = false;
  return async function onQr(qr) {
    if (!phone) return require("qrcode-terminal").generate(qr, { small: true });
    if (requested || socket.authState.creds.registered) return;
    requested = true;
    try {
      const digits = String(randomInt(100000000)).padStart(8, "0");
      const code = await socket.requestPairingCode(phone, digits);
      if (code !== digits) throw Error();
      print(
        "Código privado de WhatsApp · " +
          code.slice(0, 4) +
          "-" +
          code.slice(4),
      );
      print(
        "En Dispositivos vinculados, elige vincular con número de teléfono. No compartas el código.",
      );
    } catch {
      requested = false;
      print(
        "No se pudo solicitar el código. Se reintentará al renovar la vinculación.",
      );
    }
  };
}

module.exports = { normalizePhone, chooseLogin, pairingHandler };
