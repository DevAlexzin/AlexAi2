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
  if (typeof reply === "function") return reply(config);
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
async function execute(plugin, cmd, input) {
  const sent = [];
  await require("../handlers/commands/" + plugin).exec(
    { chat: "test", reply: (text) => sent.push({ text }) },
    { sendMessage: async (_, payload) => sent.push(payload) },
    { cmd, args: input.split(" ") },
  );
  return sent;
}
test("TikTok Stalk usa oEmbed si el proveedor responde HTML o status false", async () => {
  for (const data of [
    "<!DOCTYPE html>",
    JSON.stringify({ status: false, message: "Unexpected token '<'" }),
  ]) {
    reply = (config) =>
      config.url.includes("oembed")
        ? {
            status: 200,
            headers: {},
            config,
            data: JSON.stringify({ author_name: "Ejemplo" }),
          }
        : { status: 200, headers: {}, config, data };
    const [message] = await execute(
      "tools/tiktokstalk",
      "tiktokstalk",
      "@dnxx.xyz",
    );
    assert.match(message.text, /Ejemplo/);
    assert.match(message.text, /www\.tiktok\.com\/@dnxx\.xyz/);
    assert.equal(calls.at(-1).headers.apikey, undefined);
  }
});
test("TikTok Stalk conserva ceros y ofrece enlace si ambos servicios fallan", async () => {
  reply = {
    status: true,
    result: { users: { nickname: "Prueba" }, stats: { followerCount: 0 } },
  };
  const [ok] = await execute(
    "tools/tiktokstalk",
    "tiktokstalk",
    "https://www.tiktok.com/@dnxx.xyz",
  );
  assert.match(ok.text, /Seguidores · 0/);
  reply = { status: false, message: "<!DOCTYPE html>" };
  const [fallback] = await execute(
    "tools/tiktokstalk",
    "tiktokstalk",
    "dnxx.xyz",
  );
  assert.match(fallback.text, /https:\/\/www.tiktok.com\/@dnxx.xyz/);
  assert.doesNotMatch(fallback.text, /DOCTYPE|undefined/);
});
test("TikTok selecciona vídeo o audio y usa POST", async () => {
  reply = {
    status: true,
    result: {
      author: { username: "demo" },
      stats: { likes: 0 },
      media: {
        video: "https://v16-notes.tiktokcdn-us.com/v",
        audio: "https://v16-ies-music.tiktokcdn-us.com/a",
      },
    },
  };
  const input = "https://vt.tiktok.com/abc/";
  for (const [cmd, kind] of [
    ["tt", "video"],
    ["ttaudio", "audio"],
  ]) {
    const [content] = await execute("download/tiktok", cmd, input);
    assert.equal(content[kind].url, reply.result.media[kind]);
    assert.equal(calls.at(-1).url, "https://api.orbitxspace.com/tiktok");
    assert.equal(calls.at(-1).method, "post");
    assert.deepEqual(JSON.parse(calls.at(-1).data), { url: input });
  }
});
test("Spotify busca y descarga con una sola petición por nombre o enlace", async () => {
  reply = {
    status: true,
    result: {
      response: {
        title: "Sparks",
        artist: "Coldplay",
        cover: "https://i.scdn.co/image/example",
        download: { mp3: "https://rapid.spotidown.app/v2?token=fixture" },
      },
    },
  };
  for (const input of [
    "Sparks Coldplay",
    "https://open.spotify.com/track/example",
  ]) {
    const before = calls.length;
    const [cover, track] = await execute("download/spotify", "spotify", input);
    assert.match(cover.caption, /Sparks/);
    assert.equal(track.audio.url, reply.result.response.download.mp3);
    assert.equal(calls.length, before + 1);
    assert.equal(
      calls.at(-1).url,
      "https://api.orbitxspace.com/spotify/download2",
    );
    assert.deepEqual(JSON.parse(calls.at(-1).data), { url: input });
  }
});
