const { BASE_URL } = require("../../../utils/config.json");
const http = require("../../../utils/http");

module.exports = {
  tags: ["download"],
  args: ["url"],
  cmd: ["tiktok", "tt", "tiktokdl", "ttaudio", "ttmp3"],
  help: ["tiktok", "ttaudio"],
  async exec(m, client, { args, cmd }) {
    const input = args.join(" ").trim();
    const link = URL.parse(input);
    if (
      link?.protocol !== "https:" ||
      link.username ||
      link.password ||
      link.port ||
      !/(^|\.)tiktok\.com$/.test(link.hostname)
    )
      return m.reply("Envía un enlace de vídeo de TikTok.");
    let result;
    try {
      const { data } = await http.get(BASE_URL + "/download/tiktok", {
        params: { url: input },
      });
      result = data.result;
    } catch (error) {
      return m.reply(error.message);
    }
    const audio = ["ttaudio", "ttmp3"].includes(cmd);
    const media = URL.parse(audio ? result.media?.audio : result.media?.video);
    if (
      media?.protocol !== "https:" ||
      media.username ||
      media.password ||
      media.port ||
      !/(^|\.)(tiktokcdn(-us)?\.com|tiktok\.com)$/.test(media.hostname)
    )
      return m.reply(
        audio
          ? "TikTok no devolvió audio disponible."
          : "TikTok no devolvió un vídeo disponible.",
      );
    const stats = result.stats ?? {};
    const counts = Object.entries({
      Vistas: stats.views,
      "Me gusta": stats.likes,
      Comentarios: stats.comments,
      Compartidos: stats.shares,
    })
      .filter(([, n]) => Number.isFinite(n))
      .map(([label, n]) => label + " " + n)
      .join(" · ");
    const caption = [
      result.title,
      result.author?.username
        ? "@" + result.author.username
        : result.author?.name,
      counts,
    ]
      .filter(Boolean)
      .join("\n");
    const content = audio
      ? { audio: { url: media.href }, mimetype: "audio/mpeg" }
      : { video: { url: media.href }, caption };
    try {
      await client.sendMessage(m.chat, content, { quoted: m });
    } catch {
      return m.reply(
        "No se pudo enviar el archivo de TikTok. Vuelve a solicitarlo.",
      );
    }
  },
};
