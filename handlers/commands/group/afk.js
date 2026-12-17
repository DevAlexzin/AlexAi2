const { AFK } = require("../../../db");

module.exports = {
  tags: ["groups"],
  cmd: ["afk"],
  help: ["afk"],
  group: true,
  exec: async (m, client, { cmd, args, formattedTitle }) => {
    try {
      await AFK.add(
        m.sender,
        m.chat,
        formattedTitle,
        Date.now(),
        args.join(" ") || "-",
      );
      await m.reply("✅ ¡Ahora estás AFK!", m.chat);
    } catch (error) {
      m.reply(new Error(error).message);
    }
  },
};
