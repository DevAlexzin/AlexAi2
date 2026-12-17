const { BASE_URL } = require("../../../utils/config.json");
const http = require("../../../utils/http");

function username(input) {
  const raw = input.trim();
  const url = URL.parse(raw);
  const name =
    url &&
    ["www.tiktok.com", "tiktok.com", "m.tiktok.com"].includes(url.hostname)
      ? url.pathname.match(/^\/@([\w.]+)\/?$/)?.[1]
      : raw.replace(/^@/, "");
  return name && /^[\w.]{1,24}$/.test(name) && !name.endsWith(".")
    ? name
    : null;
}

async function profile(name, link) {
  try {
    const { data } = await http.get(BASE_URL + "/tools/tiktokstalk", {
      params: { q: name },
      timeout: 7000,
    });
    const result = data?.result;
    const user = result?.users ?? result?.user;
    if (
      data?.status !== false &&
      (user?.nickname || user?.username || user?.uniqueId)
    ) {
      const stats = result.stats ?? {};
      return {
        photo: user.avatarLarger || user.avatarMedium,
        fields: {
          Nombre: user.nickname,
          Verificado:
            typeof user.verified === "boolean"
              ? user.verified
                ? "Sí"
                : "No"
              : undefined,
          Región: user.region,
          Seguidores: stats.followerCount,
          Siguiendo: stats.followingCount,
          "Me gusta": stats.heartCount,
          Vídeos: stats.videoCount,
          Amigos: stats.friendCount,
        },
      };
    }
  } catch {
    /* El proveedor puede responder con HTML. */
  }
  try {
    const { data } = await http.get("https://www.tiktok.com/oembed", {
      params: { url: link },
      timeout: 6000,
      maxRedirects: 0,
    });
    if (typeof data?.author_name === "string" && data.author_name.trim()) {
      return {
        fields: { Nombre: data.author_name },
        photo: data.thumbnail_url,
      };
    }
  } catch {
    /* El enlace público sigue disponible sin metadatos. */
  }
  return null;
}

module.exports = {
  tags: ["tools"],
  args: ["username"],
  cmd: ["tiktokstalk"],
  help: ["tiktokstalk"],
  async exec(m, client, { args }) {
    const name = username(args.join(" "));
    if (!name)
      return m.reply(
        "Escribe un usuario de TikTok, por ejemplo !tiktokstalk @tiktok",
      );
    const link = "https://www.tiktok.com/@" + name;
    const info = await profile(name, link);
    if (!info)
      return m.reply(
        "No se pudo consultar el perfil en este momento. Puedes comprobarlo en TikTok.\n" +
          link,
      );
    const lines = ["*TikTok · @" + name + "*"];
    for (const [label, value] of Object.entries(info.fields)) {
      if (typeof value === "string" && value.trim())
        lines.push(label + " · " + value);
      else if (Number.isFinite(value))
        lines.push(label + " · " + value.toLocaleString("es-ES"));
    }
    const caption = [...lines, link].join("\n");
    const photo = URL.parse(info.photo);
    if (
      photo?.protocol === "https:" &&
      /(^|\.)(tiktokcdn(-us)?\.com|tiktok\.com)$/.test(photo.hostname)
    ) {
      try {
        return await client.sendMessage(
          m.chat,
          { image: { url: photo.href }, caption },
          { quoted: m },
        );
      } catch {
        /* Conserva los datos si caducó el avatar. */
      }
    }
    return m.reply(caption);
  },
};
