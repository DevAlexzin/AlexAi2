const { BASE_URL } = require("../../../utils/config.json");
const http = require("../../../utils/http");
const { sendMedia } = require("../../../utils/orbit-media");

module.exports = {
  tags: ["download"],
  args: ["url"],
  cmd: ["ig", "reel", "instagram"],
  help: ["instagram"],
  async exec(m, client, { prefix, cmd, args }) {
    const input = args.join(" ").trim();
    const url = URL.parse(input);
    if (
      !url ||
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !/^(www\.|m\.)?instagram\.com$/.test(url.hostname) ||
      !/^\/(p|reels?|tv|stories|s|share)\/[\w.-]+/.test(url.pathname)
    ) {
      return m.reply(
        "Usa " +
          prefix +
          cmd +
          " con el enlace público de una publicación, reel o historia de Instagram.",
      );
    }
    let data;
    try {
      ({ data } = await http.get(BASE_URL + "/download/instagram", {
        params: { url: input },
      }));
    } catch (error) {
      return m.reply(error.message);
    }
    return sendMedia(m, client, data.result.media);
  },
};
