const { BASE_URL, BOT_CONFIG } = require("../../../utils/config.json");
const { default: axios } = require("../../../utils/http");
const { ConvertMiles } = require("../../../utils/index");

module.exports = {
  tags: ["tools"],
  args: ["username"],
  cmd: ["youtubestalk", "ytstalk"],
  help: ["youtubestalk"],
  exec: async (m, Darlyn, { args, prefix, cmd }) => {
    if (args.length < 1) return m.reply(`*🚩 Ejemplo :* ${prefix + cmd} 😄`);
    return axios
      .get(BASE_URL + "/tools/ytstalk", {
        params: {
          channel: args.join(" "),
        },
      })
      .then(async (res) => {
        const result = res.data.data;
        let youtube_stalkk = `	*╭  ✦ Youtube Stalk ✦  ╮*\n
 *◦ Username :* ${result.username}
 *◦ Suscriptores :* ${result.subscriber_count}
 *◦ Videos :* ${result.video_count}
 *◦ Id :* ${result.external_id}
 *◦ Enlace :* ${result.channel}
 *◦ isFamilySafe :* ${result.isFamilySafe}
 *◦ rssUrl :* ${result.rssUrl}
 *◦ Descripcion :* ${result.description}\n
> ʟɪɢʜᴛᴡᴇɪɢʜᴛ ᴡᴀʙᴏᴛ ᴍᴀᴅᴇ ʙʏ ${BOT_CONFIG.CREATOR_NAME} ©`;
        await Darlyn.sendMessage(
          m.chat,
          {
            image: {
              url: result.avatar,
            },
            caption: youtube_stalkk,
          },
          { quoted: m },
        );
      })
      .catch(() =>
        m.reply(
          "No se pudo consultar el perfil. Revisa el nombre o inténtalo más tarde.",
        ),
      );
  },
};
