const test = require("node:test");
const assert = require("node:assert/strict");
const axios = require("axios");
const { BASE_URL } = require("../utils/config.json");
const calls = [];
process.env.ORBITX_ROUTES = JSON.stringify({
  "/search/test": "/v1/test",
  "/bad": "//example.org",
});
process.env.ORBITX_API_KEY = "fixture";
process.env.ORBITX_AUTH = "bearer";
const original = axios.getAdapter;
axios.getAdapter = () => async (config) => {
  calls.push(config);
  if (config.url.includes("fail")) throw Error(config.headers.Authorization);
  return { data: { ok: true }, status: 200, config, headers: {} };
};
const http = require("../utils/http");
axios.getAdapter = original;
test("OrbitX usa solo el dominio y las rutas configuradas", async () => {
  const response = await http
    .create({ baseURL: BASE_URL })
    .get("/search/test", { params: { q: "a & b" } });
  assert.equal(calls[0].url, "https://api.orbitxspace.com/v1/test?q=a+%26+b");
  assert.equal(calls[0].headers.Authorization, "Bearer fixture");
  assert.equal(calls[0].maxRedirects, 0);
  assert.equal(response.config.headers.Authorization, undefined);
  await http.get("https://example.org/search/test");
  assert.equal(calls[1].headers.Authorization, undefined);
  await assert.rejects(http.get(BASE_URL + "/bad"), /inválida/);
  await assert.rejects(
    http.get(BASE_URL + "/search/test?q=fail"),
    /^Error: OrbitX no disponible \(red\)$/,
  );
});
