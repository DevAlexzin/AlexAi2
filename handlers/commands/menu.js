const { BOT_CONFIG } = require("../../utils/config.json");
const { getDevice } = require("@whiskeysockets/baileys");
const _ = require("lodash");
const more = String.fromCharCode(8206);
const readMore = more.repeat(4001);
const { country } = require("../../utils/http");
const axios = require("axios");
const { load } = require("cheerio");
const { fromBuffer } = require("file-type");

async function menuImage() {
  const url = BOT_CONFIG.MENU_IMAGE;
  const options = {
    responseType: "arraybuffer",
    timeout: 7000,
    maxContentLength: 10 * 1024 * 1024,
  };
  let { data, headers } = await axios.get(url, options);
  if (headers["content-type"]?.includes("text/html")) {
    const $ = load(data.toString());
    const src =
      $('meta[property="og:image"]').attr("content") ||
      $('meta[name="twitter:image"]').attr("content") ||
      $("main img").first().attr("src");
    if (!src) throw Error("Imagen no disponible");
    const image = new URL(src, url);
    if (
      image.protocol !== "https:" ||
      !/(^|\.)kommodo\.ai$/.test(image.hostname)
    )
      throw Error("Origen de imagen no válido");
    ({ data } = await axios.get(image.href, options));
  }
  if (!(await fromBuffer(data))?.mime.startsWith("image/"))
    throw Error("Formato de imagen no válido");
  return data;
}

module.exports = {
  cmd: ["menu", "help"],
  help: ["help"],
  exec: async (m, Delirius, { prefix, plugins }) => {
    try {
      const flag = country(m.sender);
      const before =
        `*Hola, como estas?* @${m.sender.split("@")[0]} 🌵 ( *%pushname* )\n
> › ᴅʙ : ꜱqʟɪᴛᴇ
> › ᴄᴍᴅ ᴛᴏᴛᴀʟꜱ : ${Object.keys(plugins).length}
> › Panel · ${BOT_CONFIG.PANEL_URL}
> › Creador · ${BOT_CONFIG.CREATOR_NAME}
> › ᴘᴀɪꜱ & ᴅᴇᴠɪᴄᴇ : ${flag.name} ${flag.emoji} (%device)

%readmore\n`.trimStart();
      const header = "   `%category`\n";
      const body = "* *%cmd* %opts%args %flags";
      const footer = "";
      const after = `> Powered by ${BOT_CONFIG.CREATOR_NAME}`;
      const help = Object.values(plugins)
        .filter(
          (plugin) =>
            (!plugin.disabled && plugin.help) ||
            plugin.regex ||
            plugin.startsWith,
        )
        .map((x) => ({
          help: Array.isArray(x.help) ? x.help : [x.help],
          tags: Array.isArray(x.tags) ? x.tags : [x.tags],
          links: x.link !== "undefined" ? x.link : "",
          customPrefix: x.startsWith ? x.startsWith : "",
          opts: x.opts,
          args: x.args,
          flags: x.flags,
        }));
      const links = help
        .filter((x) => x.links !== undefined)
        .map((x) => x.links);
      const category = {};
      for (let plugin of help)
        if (plugin && "tags" in plugin)
          for (let tag of plugin.tags) category[tag] = _.capitalize(tag);
      const _text = [
        before
          .replace(/%device/g, getDevice(m.key.id))
          .replace(/%pushname/g, Delirius.pushname)
          .replace(/%readmore/g, readMore)
          .replace(/%links/g, `-${links.join("\n-")}`),
        ...Object.keys(category).map((tag) => {
          return (
            header.replace(/%category/g, category[tag]) +
            "\n" +
            [
              ...help
                .filter(
                  (a) =>
                    (a.tags && a.tags.includes(tag) && a.help) || a.startsWith,
                )
                .sort((a, b) => a.help[0].localeCompare(b.help[0]))
                .map((menu) =>
                  menu.help
                    .map((help) =>
                      body
                        .replace(
                          /%cmd/g,
                          menu.customPrefix ? menu.customPrefix : prefix + help,
                        )
                        .replace(
                          /%opts/g,
                          menu.opts ? `${menu.opts.join(" | ")}` : "",
                        )
                        .replace(
                          /%args/g,
                          menu.args ? `<${menu.args.join(" ")}>` : "",
                        )
                        .replace(
                          /%flags/g,
                          menu.flags ? `( --${menu.flags.join(" --")} )` : "",
                        )
                        .trim(),
                    )
                    .join("\n"),
                ),
              footer,
            ].join("\n")
          );
        }),
        after,
      ].join("\n");
      try {
        const image = await menuImage();
        return await Delirius.sendMessage(
          m.chat,
          { image, caption: _text, mentions: [m.sender] },
          { quoted: m },
        );
      } catch {
        // El menú sigue disponible si falla la descarga o el envío de la imagen.
      }
      await Delirius.sendMessage(
        m.chat,
        { text: _text, mentions: [m.sender] },
        { quoted: m },
      );
    } catch (error) {
      console.error(error);
      m.reply(new Error(error).message);
    }
  },
};
