const axios = require("axios");
module.exports = {
  tags: ["search"],
  cmd: ["npmsearch", "npmpackage", "npm"],
  args: ["paquete"],
  help: ["npm"],
  async exec(m, client, { args, prefix, cmd }) {
    const name = args.join(" ").trim();
    if (!/^(?:@[\w.-]+\/)?[\w-][\w.-]*$/.test(name))
      return m.reply("Ejemplo: " + prefix + cmd + " axios");
    try {
      const { data: p } = await axios.get(
        "https://registry.npmjs.org/" + encodeURIComponent(name) + "/latest",
        { timeout: 10000 },
      );
      return client.sendMessage(
        m.chat,
        {
          text: [
            p.name + "@" + p.version,
            p.description,
            "https://www.npmjs.com/package/" + p.name,
            p.dist.tarball,
          ].join("\n"),
        },
        { quoted: m },
      );
    } catch {
      return m.reply("No se encontró el paquete o npm no está disponible.");
    }
  },
};
