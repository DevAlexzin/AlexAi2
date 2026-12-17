const { BASE_URL } = require("../../../utils/config.json");
const http = require("../../../utils/http");

module.exports = {
  tags: ["download", "search"],
  args: ["query/url"],
  cmd: ["spotify", "spotifydl"],
  help: ["spotify"],
  async exec(m, client, { args }) {
    const input = args.join(" ").trim();
    const link = URL.parse(input);
    if (
      !input ||
      (link &&
        (link.protocol !== "https:" ||
          !["open.spotify.com", "spotify.link", "spotify.app.link"].includes(
            link.hostname,
          )))
    )
      return m.reply("Escribe el nombre de la canción o un enlace de Spotify.");
    let song;
    try {
      const { data } = await http.get(BASE_URL + "/download/spotifydlv3", {
        params: { url: input },
      });
      song = data.result.response;
    } catch (error) {
      return m.reply(error.message);
    }
    const audio = URL.parse(song?.download?.mp3);
    if (
      audio?.origin !== "https://rapid.spotidown.app" ||
      audio.username ||
      audio.password
    )
      return m.reply("Spotify no devolvió un MP3 disponible para esa canción.");
    const caption =
      [song.title, song.artist, song.album, song.duration]
        .filter(Boolean)
        .join(" · ") || "Spotify";
    const cover = URL.parse(song.cover);
    let shown = false;
    if (cover?.origin === "https://i.scdn.co") {
      try {
        await client.sendMessage(
          m.chat,
          { image: { url: cover.href }, caption },
          { quoted: m },
        );
        shown = true;
      } catch {
        /* La portada es opcional. */
      }
    }
    if (!shown) await m.reply(caption);
    try {
      await client.sendMessage(
        m.chat,
        { audio: { url: audio.href }, mimetype: "audio/mpeg" },
        { quoted: m },
      );
    } catch {
      return m.reply(
        "No se pudo enviar el MP3. Vuelve a solicitar la canción.",
      );
    }
  },
};
