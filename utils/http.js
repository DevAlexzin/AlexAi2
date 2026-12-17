const { orbitKey } = require("./orbit-config");
const axios = require("axios");
const { parsePhoneNumberFromString } = require("libphonenumber-js");
const { BASE_URL } = require("./config.json");
const routes = {
  "/download/instagram": "/instagram",
  "/download/tiktok": "/tiktok",
  "/download/spotifydlv3": "/spotify/download2",
};
try {
  const custom = JSON.parse(process.env.ORBITX_ROUTES || "{}");
  if (!custom || typeof custom !== "object" || Array.isArray(custom))
    throw Error();
  for (const [key, value] of Object.entries(custom))
    if (key.startsWith("/")) routes[key] = value;
} catch {
  console.warn(
    "ORBITX_ROUTES debe ser un objeto JSON. Se usarán las rutas integradas.",
  );
}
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
  const route = routes[url.pathname];
  if (!route) {
    try {
      const response = await transport(config);
      if (/text\/html/i.test(response.headers?.["content-type"] || ""))
        throw Error();
      return response;
    } catch {
      throw Error("El servicio externo no está disponible para este comando.");
    }
  }
  const path = typeof route === "string" ? route : route.path;
  if (
    typeof path !== "string" ||
    !/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(path)
  )
    throw Error("Ruta OrbitX inválida");
  const key = orbitKey();
  if (!key) throw Error("Falta configurar ORBITX_API_KEY en config.js o en el entorno");
  const headers = {};
  switch (process.env.ORBITX_AUTH) {
    case "bearer":
      headers.Authorization = "Bearer " + key;
      break;
    case "x-api-key":
      headers["x-api-key"] = key;
      break;
    default:
      headers.apikey = key;
  }
  const fields = route.fields || {};
  const body = Object.fromEntries(
    Array.from(url.searchParams, ([name, value]) => [
      Object.hasOwn(fields, name) ? fields[name] : name,
      value,
    ]),
  );
  let response;
  try {
    response = await axios.post("https://api.orbitxspace.com" + path, body, {
      adapter: transport,
      headers,
      timeout: 30000,
      maxRedirects: 0,
      signal: config.signal,
      responseType:
        config.responseType === "arraybuffer" ? "arraybuffer" : "json",
    });
  } catch (error) {
    const status = error.response?.status;
    if ([401, 403].includes(status))
      throw Error(
        "OrbitX rechazó la solicitud. Revisa la clave y los permisos.",
      );
    if (status === 429)
      throw Error("Límite de OrbitX alcanzado. Inténtalo más tarde.");
    throw Error("OrbitX no disponible (" + (status || "red") + ")");
  }
  const { status, statusText, headers: responseHeaders } = response;
  let data = response.data;
  if (config.responseType === "arraybuffer") {
    if (
      !Buffer.isBuffer(data) ||
      !data.length ||
      !/^image\//i.test(responseHeaders["content-type"] || "")
    )
      throw Error("OrbitX no devolvió una imagen.");
  } else {
    if (!data || data.status === false || typeof data !== "object")
      throw Error("OrbitX no pudo procesar la solicitud.");
    const result = data.result ?? data.data ?? data.results;
    if (result == null) throw Error("Respuesta incompleta de OrbitX.");
    data = {
      ...data,
      status: true,
      result,
      data: data.data ?? result,
      results: data.results ?? result,
    };
  }
  return { data, status, statusText, headers: responseHeaders, config };
}
const http = axios.create({ timeout: 30000, adapter });
module.exports = http;
http.default = http;
http.country = country;
