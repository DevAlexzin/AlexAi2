const { BOT_CONFIG } = require("../../../utils/config.json");
const { default: axios } = require("axios");

module.exports = {
  tags: ["tools"],
  cmd: ["sc", "script"],
  help: ["script"],
  exec: async (m, Darlyn ) => {
    let previousCommitSHA = "";
    let previousUpdatedAt = "";
    try {
      const response = await axios.get(
        `https://api.github.com/repos/DevAlexzin/AlexAi2/commits?per_page=1`,
      );
      const extractdata = response.data[0];
      const {
        sha,
        commit: { message },
        html_url,
      } = response.data[0];
      if (sha !== previousCommitSHA || message !== previousUpdatedAt) {
        previousCommitSHA = sha;
        previousUpdatedAt = message;
        let capgit = `   *ゲ◜៹ Bot Script ៹◞ゲ*\n
*Id ∙* ${extractdata.author?.id || ""}
*Hora ∙* ${new Date(extractdata.commit.committer.date).toLocaleDateString()}
*Usuario ∙* ${extractdata.author?.login || ""}
*Sha ∙* ${extractdata.sha}
*Repo Commit∙* ${html_url}
*Mensaje ∙* ${message}
*Enlace ∙* https://github.com/DevAlexzin/AlexAi2\n
*🚩 Powered By ${BOT_CONFIG.CREATOR_NAME}*`;
        await Darlyn.sendMessage(
          m.chat,
          { image: { url: extractdata.author?.avatar_url || BOT_CONFIG.CREATOR_URL + ".png" }, caption: capgit },
          { quoted: m },
        );
      }
    } catch (er) {
      return m.reply(BOT_CONFIG.CREATOR_NAME + " · https://github.com/DevAlexzin/AlexAi2");
    }
  },
};
