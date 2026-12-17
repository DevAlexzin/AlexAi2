process.env.BOT_DB_PATH = ":memory:";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { AFK } = require("../db");
const http = require("../utils/http");
const config = require("../utils/config.json");
const plugins = {};
const m = {
  key: {
    id: "ABCD1234",
    remoteJid: "34600123456@s.whatsapp.net",
    fromMe: false,
  },
  message: { conversation: "!menu" },
  pushName: "Test",
};
let sent;
const client = {
  user: { id: "123@s.whatsapp.net" },
  pushname: "Test",
  async sendMessage(chat, payload) {
    sent = payload;
  },
};
test("carga todos los módulos", () => {
  require("../index");
  for (const file of fs
    .readdirSync("handlers", { recursive: true })
    .filter((x) => x.endsWith(".js"))) {
    const plugin = require("../handlers/" + file);
    assert.equal(typeof plugin.exec, "function", file);
    plugins[file] = plugin;
  }
  assert.ok(Object.keys(plugins).length >= 75);
});
test("menú de texto si el servidor de imágenes no responde", async (t) => {
  t.mock.method(require("axios"), "get", async () => {
    throw Error("sin red");
  });
  require("../utils/simple").Serialize(client, m);
  assert.equal(m.sender, m.key.remoteJid);
  await plugins["commands/menu.js"].exec(m, client, { prefix: "!", plugins });
  assert.match(sent.text, /!ping/);
  const visible = sent.text.split(String.fromCharCode(8206))[0];
  assert.ok(visible.includes("https://princess-panel.skyultraplus.online/"));
  assert.ok(visible.includes("Creador · DevAlexzin"));
  assert.doesNotMatch(sent.text, /github\.com|GitHub ·/i);
  assert.ok(!sent.text.includes("t.me/"));
});
test("ping lee SQLite", async () => {
  await plugins["commands/tools/ping.js"].exec(m, client, { prefix: "!" });
  assert.match(sent.text, /Runtime/);
});
test("AFK guarda, actualiza y elimina", async () => {
  const msg = { sender: "a", chat: "b", reply: () => {} };
  for (const reason of ["uno", "dos"]) {
    await plugins["commands/group/afk.js"].exec(msg, client, {
      args: [reason],
      formattedTitle: "test",
    });
    assert.equal((await AFK.get("a", "b")).reason, reason);
  }
  await plugins["events/afk_ev.js"].exec(msg, client, {
    prefix: "!",
    body: "hola",
  });
  assert.equal(await AFK.check("a", "b"), false);
});
test("país local sin enviar el número", async () => {
  const { data } = await http.get(config.BASE_URL + "/tools/country", {
    params: { text: m.sender },
  });
  assert.equal(data.result.name, "España");
  assert.equal(http.country("12345@lid").number, "-");
});
test("mensajes sin texto e interacciones inválidas", () => {
  const read = require("../utils/message-text");
  assert.equal(read({ message: { imageMessage: {} } }), "");
  assert.equal(
    read({
      message: {
        interactiveResponseMessage: {
          nativeFlowResponseMessage: { paramsJson: "{" },
        },
      },
    }),
    "",
  );
  assert.equal(
    read({ message: { extendedTextMessage: { text: "!ping" } } }),
    "!ping",
  );
});
test("contadores simultáneos", async () => {
  const { statistics, info } = require("../db");
  await Promise.all(Array.from({ length: 20 }, () => statistics("cmd")));
  assert.equal((await info("stats")).stats.cmd, 20);
});

test("menú con imagen JPG directa, sin enlace de GitHub", async (t) => {
  const jpeg = Buffer.from("ffd8ffe000104a46494600010100000100010000", "hex");
  const url = "https://cdn.imagetourls.com/uploads/tyImg/QaMsXKgT.jpg";
  const mock = t.mock.method(require("axios"), "get", async () => ({
    data: jpeg,
  }));
  await plugins["commands/menu.js"].exec(m, client, { prefix: "!", plugins });
  assert.equal(mock.mock.calls[0].arguments[0], url);
  assert.equal(sent.image, jpeg);
  assert.match(sent.caption, /!ping/);
  assert.match(sent.caption, /Creador · DevAlexzin/);
  assert.doesNotMatch(sent.caption, /github\.com|GitHub ·/i);
  assert.deepEqual(sent.mentions, [m.sender]);
});

test("el menú descarta HTML en lugar de enviarlo como imagen", async (t) => {
  t.mock.method(require("axios"), "get", async () => ({
    data: Buffer.from("<!DOCTYPE html><html>Error</html>"),
  }));
  await plugins["commands/menu.js"].exec(m, client, { prefix: "!", plugins });
  assert.match(sent.text, /!ping/);
  assert.equal(sent.image, undefined);
});
