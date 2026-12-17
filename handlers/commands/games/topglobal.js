const { groupManage, Users } = require("../../../db"),
  MSG_CNG = require("../../../utils/config.json"),
  { milesToComas, ConvertMiles } = require("../../../utils/index"),
  { default: axios } = require("../../../utils/http"),
  parseMention = (_0x2caa47) =>
    [..._0x2caa47.matchAll(/@?([0-9]{5,16}|0)/g)].map(
      (_0x2c7196) => _0x2c7196[0x1] + "@s.whatsapp.net",
    );
module.exports = {
  tags: ["games"],
  cmd: ["topglobal", "top"],
  help: ["topglobal"],
  exec: async (_0x1f3404, _0x4af955, { args: _0x57a4d0 }) => {
    const _0x516c06 = await Users.get(_0x1f3404.sender),
      _0x38ebef = await groupManage.get(_0x1f3404.chat);
    if (!_0x1f3404.isGroup) return _0x1f3404.reply(MSG_CNG.MSG.groupMsg);
    if (!_0x38ebef?.["games"])
      return _0x1f3404.reply(
        "*🚩 Los minijuegos han sido desactivados en este grupo.*",
      );
    const _0x15556a = await Users.all();
    if (!_0x15556a || _0x15556a.length === 0x0)
      return _0x1f3404.reply(
        "*🚩 No hay usuarios registrados para mostrar el top.*",
      );
    const _0x506dc6 = parseInt(_0x57a4d0.join(" ")) || 0x1,
      _0x54d5a8 = 0xa,
      _0xb39bd5 = (_0x506dc6 - 0x1) * _0x54d5a8,
      _0x486f75 = _0xb39bd5 + _0x54d5a8;
    let _0x1cb728 = "";
    const _0x28c8f4 =
        "*🚩 TOP GLOBAL de los usuarios con más dinero acumulado en el bot.*",
      _0x1027ba = [],
      _0x5f02bd = ["🥇", "🥈", "🥉"],
      _0x35a106 = _0x15556a.sort(
        (_0x9e447c, _0x580e27) => _0x580e27.balance - _0x9e447c.balance,
      );
    for (
      let _0x57995b = _0xb39bd5;
      _0x57995b < _0x486f75 && _0x57995b < _0x35a106.length;
      _0x57995b++
    ) {
      const _0x5be6bd = _0x35a106[_0x57995b],
        _0x30f813 = await axios
          .get(MSG_CNG.BASE_URL + "/tools/country?text=" + _0x5be6bd.id)
          .catch(() => ({
            data: { result: { name: "-", emoji: "🌍" } },
          })),
        _0x24dab3 = _0x57995b < 0x3 ? _0x5f02bd[_0x57995b] : "🍟";
      ((_0x1cb728 +=
        _0x24dab3 +
        " > *" +
        (_0x57995b + 0x1) +
        ". @" +
        _0x5be6bd.id.split("@")[0x0] +
        "*\n"),
        (_0x1cb728 +=
          "    > *Balance*: " + milesToComas(_0x5be6bd.balance) + "\n"),
        (_0x1cb728 += "    > *Xp*: [" + _0x5be6bd.xp + "]\n"),
        (_0x1cb728 +=
          "    > *Nacionalidad*: " +
          _0x30f813.data.result.name +
          " " +
          _0x30f813.data.result.emoji +
          "\n\n"),
        _0x1027ba.push(_0x5be6bd.id));
    }
    const _0x311fdd = await axios
        .get(MSG_CNG.BASE_URL + "/tools/country?text=" + _0x1f3404.sender)
        .catch(() => ({
          data: { result: { name: "-", emoji: "🌍" } },
        })),
      _0x3f108a = _0x516c06?.["balance"] || 0x0,
      _0x4717ad = Math.ceil(_0x15556a.length / _0x54d5a8),
      _0x3d9070 = "> *🌻 Página " + _0x506dc6 + " de " + _0x4717ad + "*",
      _0x5e220d =
        "*--- T O P  G L O B A L*\n\n*Tus recursos @" +
        _0x1f3404.sender.split("@")[0x0] +
        "*\n  › *Balance*: " +
        ConvertMiles(_0x3f108a) +
        "\n  › *Xp*: " +
        _0x516c06?.["xp"] +
        "\n  › *Nacionalidad*: " +
        _0x311fdd.data.result.name +
        " " +
        _0x311fdd.data.result.emoji;
    _0x4af955.sendMessage(
      _0x1f3404.chat,
      {
        image: { url: "https://i.imgur.com/hrWJ1Al.jpeg" },
        caption:
          _0x5e220d + "\n" + _0x28c8f4 + "\n\n" + _0x1cb728 + "\n" + _0x3d9070,
        mentions: await parseMention(_0x5e220d + _0x1cb728),
      },
      { quoted: _0x1f3404 },
    );
  },
};
