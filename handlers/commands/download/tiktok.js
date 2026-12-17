const { BASE_URL } = require("../../../utils/config.json");
const { default: axios } = require("../../../utils/http");
const { statistics } = require("../../../db");
const { sizeFromUrl } = require("../../../utils/scraper");

module.exports = {
  tags: ["download"],
  args: ["url"],
  cmd: ["tiktok", "tt", "tiktokdl"],
  help: ["tiktok"],
  exec: async (m, Darlyn, { args }) => {
    const text = args.join(" ");
    if (!text) return m.reply("*∙ Ingresa un enlace de TikTok.*");
    try {
      const { data: rtiktokdl } = await axios.get(
        BASE_URL + "/download/tiktok",
        {
          params: {
            url: args.join(" "),
          },
        },
      );
      const result = rtiktokdl.data;
      const media = result?.meta?.media ?? result?.media;
      if (!Array.isArray(media) || !media.length)
        return m.reply("TikTok no devolvió archivos.");
      const caption =
        [result.author?.nickname, result.title, result.music?.title]
          .filter(Boolean)
          .join(" · ") || "TikTok";
      let sent = 0;
      for (const item of media) {
        const urls = item.images ?? [item.org ?? item.url ?? item];
        for (const url of urls) {
          if (typeof url !== "string" || !url.startsWith("https://")) continue;
          const kind =
            item.images ||
            item.type === "image" ||
            /\.(png|jpe?g|webp)(\?|$)/i.test(url)
              ? "image"
              : "video";
          await Darlyn.sendMessage(
            m.chat,
            { [kind]: { url }, caption: sent ? "" : caption },
            { quoted: m },
          );
          sent++;
          if (kind === "video")
            await statistics("filesize", (await sizeFromUrl(url)).size);
        }
      }
      if (!sent) return m.reply("TikTok no devolvió enlaces válidos.");
    } catch {
      return m.reply("No se pudo descargar el contenido de TikTok.");
    }
  },
};
