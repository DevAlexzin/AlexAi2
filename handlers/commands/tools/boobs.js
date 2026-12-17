const { BASE_URL, BOT_CONFIG } = require("../../../utils/config.json");

module.exports = {
  tags: ["tools"],
  cmd: ["boobs", "tetas"],
  help: ["boobs"],
  exec: async (m, Darlyn, { args }) => {
    try {
      Darlyn.sendFileFromUrl(
        m.chat,
        BASE_URL + "/nsfw/boobs",
        `*Powered By ${BOT_CONFIG.CREATOR_NAME}*`,
        m,
        "",
        "jpeg",
        { viewOnce: true },
      );
    } catch (error) {
      m.reply("🚩 " + new Error(error).message);
    }
  },
};
