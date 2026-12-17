const axios = require("axios");
const { parsePhoneNumberFromString } = require("libphonenumber-js");
const { BASE_URL } = require("./config.json");
const routes = JSON.parse(process.env.ORBITX_ROUTES || "{}");
const transport = axios.getAdapter("http");
function country(jid) {
  const digits = String(jid).split(/[:@]/)[0].replace(/\D/g, "");
  const phone = String(jid).endsWith("@lid")
    ? null
    : parsePhoneNumberFromString("+" + digits);
  const code = phone?.country;
  return {
    number: phone?.formatInternational() || "-",
    name: code
      ? new Intl.DisplayNames(["es"], { type: "region" }).of(code)
      : "-",
    emoji: code
      ? String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)))
      : "",
  };
}
async function adapter(config) {
  const url = new URL(axios.getUri(config));
  if (url.origin !== new URL(BASE_URL).origin) return transport(config);
  if (url.pathname === "/tools/country") {
    return {
      status: 200,
      statusText: "OK",
      headers: {},
      config,
      data: { status: true, result: country(url.searchParams.get("text")) },
    };
  }
  const path = routes[url.pathname];
  if (!path) return transport(config);
  if (!/^\/[a-zA-Z0-9_/-]+$/.test(path) || path.startsWith("//"))
    throw Error("Ruta OrbitX inválida");
  const key = process.env.ORBITX_API_KEY;
  if (!key) throw Error("Falta configurar ORBITX_API_KEY");
  const target = new URL("https://api.orbitxspace.com" + path);
  target.search = url.search;
  const headers = new axios.AxiosHeaders(config.headers);
  if (process.env.ORBITX_AUTH === "x-api-key") headers.set("x-api-key", key);
  else if (process.env.ORBITX_AUTH === "apikey")
    target.searchParams.set("apikey", key);
  else headers.set("Authorization", "Bearer " + key);
  try {
    const {
      data,
      status,
      statusText,
      headers: responseHeaders,
    } = await transport({
      ...config,
      headers,
      url: target.href,
      baseURL: undefined,
      params: undefined,
      maxRedirects: 0,
    });
    return { data, status, statusText, headers: responseHeaders, config };
  } catch (error) {
    throw Error(
      "OrbitX no disponible (" + (error.response?.status || "red") + ")",
    );
  }
}
const http = axios.create({ timeout: 30000, adapter });
module.exports = http;
http.default = http;
http.country = country;
