const test = require("node:test");
const assert = require("node:assert/strict");
const axios = require("axios");
const { BASE_URL } = require("../utils/config.json");
process.env.BOT_DB_PATH = ":memory:";
process.env.ORBITX_ROUTES = JSON.stringify({
  "/search/test": { path: "/v1/test", fields: { q: "query" } },
  "/bad": "//example.org",
});
process.env.ORBITX_API_KEY = "fixture";
delete process.env.ORBITX_AUTH;
const calls = [];
let reply;
const original = axios.getAdapter;
axios.getAdapter = () => async (config) => {
  calls.push(config);
  if (reply instanceof Error) throw reply;
  return {
    data: JSON.stringify(reply),
    status: 200,
    config,
    headers: { "content-type": "application/json" },
  };
};
const http = require("../utils/http");
axios.getAdapter = original;
test("OrbitX envía JSON, transforma parámetros y aísla credenciales", async () => {
  reply = { status: true, result: [{ title: "test" }] };
  const response = await http
    .create({ baseURL: BASE_URL })
    .get("/search/test", { params: { q: "a & b" } });
  assert.equal(calls[0].url, "https://api.orbitxspace.com/v1/test");
  assert.equal(calls[0].method, "post");
  assert.deepEqual(JSON.parse(calls[0].data), { query: "a & b" });
  assert.equal(calls[0].headers.apikey, "fixture");
  assert.match(calls[0].headers.getContentType(), /application\/json/);
  assert.equal(calls[0].maxRedirects, 0);
  assert.equal(response.config.headers.apikey, undefined);
  assert.deepEqual(response.data.data, reply.result);
  await http.get("https://example.org/search/test");
  assert.equal(calls[1].headers.apikey, undefined);
  await assert.rejects(http.get(BASE_URL + "/bad"), /inválida/);
});
test("errores de API sin filtrar credenciales", async () => {
  for (const failure of [
    new Error("fixture"),
    { status: false, message: "fixture" },
    null,
    { status: true },
  ]) {
    reply = failure;
    await assert.rejects(
      http.get(BASE_URL + "/search/test"),
      (e) => e.message.includes("OrbitX") && !e.message.includes("fixture"),
    );
  }
});
const ig = require("../handlers/commands/download/ig");
const url = "https://www.instagram.com/reel/abc/?a=1&b=2";
test("Instagram procesa carrusel, mantiene el orden y bloquea enlaces externos", async (t) => {
  const sent = [],
    errors = [];
  reply = {
    status: true,
    result: {
      media: [
        { url: "https://a.cdninstagram.com/one" },
        "https://b.fbcdn.net/two",
        "https://localhost/private",
      ],
    },
  };
  let count = 0;
  t.mock.method(axios, "get", async (link, opts) => {
    assert.equal(opts.headers, undefined);
    assert.equal(opts.maxRedirects, 0);
    count++;
    return {
      data: Buffer.from(
        count === 1
          ? "ffd8ffe000104a46494600010100000100010000"
          : "000000186674797069736f6d0000020069736f6d69736f32",
        "hex",
      ),
    };
  });
  await ig.exec(
    { chat: "chat", reply: (s) => errors.push(s) },
    { sendMessage: async (_, content) => sent.push(content) },
    { args: [url] },
  );
  assert.equal(calls.at(-1).url, "https://api.orbitxspace.com/instagram");
  assert.deepEqual(JSON.parse(calls.at(-1).data), { url });
  assert.equal(count, 2);
  assert.deepEqual(
    sent.map((s) => s.mimetype),
    ["image/jpeg", "video/mp4"],
  );
  assert.match(errors[0], /1 de 3/);
});
test("Instagram descarta enlaces falsos y maneja resultados vacíos", async () => {
  const before = calls.length;
  const m = { reply: (s) => s };
  assert.match(
    await ig.exec(m, {}, { args: ["https://instagram.com.example.org/p/x"] }),
    /enlace/,
  );
  assert.equal(calls.length, before);
  reply = { status: true, result: { media: [] } };
  assert.match(await ig.exec(m, {}, { args: [url] }), /No hay/);
});
test("Descargas y perfiles responden cuando el proveedor falla", async () => {
  reply = new Error("fixture");
  for (const [plugin, arg] of [
    ["download/applemusic", "https://music.apple.com/test"],
    ["download/spotify", "https://open.spotify.com/track/test"],
    ["download/pinterest", "https://pin.it/test"],
    ["download/soundcloud", "song"],
    ["download/reddit", "test"],
    ["download/tiktok", "https://www.tiktok.com/test"],
    ["tools/tiktokstalk", "test"],
    ["tools/youtube_stalk", "test"],
  ]) {
    const replies = [];
    await require("../handlers/commands/" + plugin).exec(
      { reply: (x) => replies.push(x) },
      {},
      { args: [arg] },
    );
    assert.equal(replies.length, 1, plugin);
    assert.doesNotMatch(replies[0], /fixture|TypeError/);
  }
});
test("Un CDN sin HEAD no invalida el envío", async () => {
  reply = new Error("HEAD");
  const { sizeFromUrl } = require("../utils/scraper");
  assert.equal((await sizeFromUrl("https://example.org/media")).size, 0);
});
