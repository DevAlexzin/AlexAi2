const axios = require("axios");
const { fromBuffer } = require("file-type");
const { statistics } = require("../db");

async function sendMedia(m, client, media) {
  const items = Array.isArray(media) ? media : media ? [media] : [];
  if (!items.length) return m.reply("No hay archivos públicos disponibles.");
  let failed = 0;
  for (const item of items) {
    try {
      const url = URL.parse(
        typeof item === "string"
          ? item
          : (item?.url ?? item?.download_url ?? item?.src),
      );
      if (
        !url ||
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        url.port ||
        !/(^|\.)(cdninstagram\.com|fbcdn\.net|instagram\.com|api\.orbitxspace\.com)$/.test(
          url.hostname,
        )
      )
        throw Error();
      const { data } = await axios.get(url.href, {
        responseType: "arraybuffer",
        maxRedirects: 0,
        timeout: 45000,
        maxContentLength: 64 * 1024 * 1024,
      });
      const type = await fromBuffer(data);
      const kind = type?.mime.split("/")[0];
      if (!["image", "video"].includes(kind)) throw Error();
      await client.sendMessage(
        m.chat,
        { [kind]: data, mimetype: type.mime },
        { quoted: m },
      );
      await statistics("filesize", data.length).catch(() => {});
    } catch {
      failed++;
    }
  }
  if (failed)
    return m.reply(
      "No se pudieron enviar " +
        failed +
        " de " +
        items.length +
        " archivos de Instagram.",
    );
}
module.exports = { sendMedia };
