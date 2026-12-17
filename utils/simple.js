const fs = require("fs"),
  util = require("util"),
  {
    proto,
    downloadContentFromMessage,
    generateWAMessageFromContent,
    WAProto,
    AnyWASocket,
    toBuffer,
    getContentType,
    generateForwardMessageContent,
    getDevice,
    generateThumbnail,
    prepareWAMessageMedia,
    areJidsSameUser,
    jidNormalizedUser,
    isJidGroup,
    isJidBroadcast,
    jidDecode,
    getBinaryNodeChild,
    S_WHATSAPP_NET,
  } = require("@whiskeysockets/baileys"),
  { download, parseMention, getBuffer } = require("./index"),
  { statistics, Users, groupManage } = require("../db");
let config = require("./config.json");
const { default: axios } = require("../utils/http"),
  inviteInfo = async (_0x875d0a) => {
    try {
      const _0x30064f = await global.client.query({
          tag: "iq",
          attrs: { type: "get", xmlns: "w:g2", to: "@g.us" },
          content: [{ tag: "invite", attrs: { code: _0x875d0a } }],
        }),
        _0x556f33 = getBinaryNodeChild(_0x30064f, "group"),
        _0x407ab2 = getBinaryNodeChild(_0x556f33, "description");
      let _0x5a7ae1, _0x794af;
      _0x407ab2 &&
        ((_0x5a7ae1 = getBinaryNodeChild(_0x407ab2, "body")?.["content"]?.[
          "toString"
        ]()),
        (_0x794af = _0x407ab2.attrs.id));
      const _0x29acf7 = _0x556f33.attrs.id.includes("@")
          ? _0x556f33.attrs.id
          : _0x556f33.attrs.id + "@g.us",
        _0x46e8dc = {
          id: _0x29acf7,
          subject: _0x556f33.attrs?.["subject"],
          creator: _0x556f33.attrs?.["creator"],
          creation: _0x556f33.attrs?.["creation"],
          desc: _0x5a7ae1,
          descId: _0x794af,
        };
      return _0x46e8dc;
    } catch (_0x4b8110) {
      return (console.log(_0x4b8110), false);
    }
  },
  setStatus = (_0x52e4e2) => {
    return (
      global.client.query({
        tag: "iq",
        attrs: {
          to: "@s.whatsapp.net",
          type: "set",
          xmlns: "status",
        },
        content: [
          {
            tag: "status",
            attrs: {},
            content: Buffer.from(_0x52e4e2, "utf-8"),
          },
        ],
      }),
      _0x52e4e2
    );
  },
  downloadMediaMessage = async (_0x25b1a9) => {
    const m = _0x25b1a9.quoted !== null ? _0x25b1a9 : _0x25b1a9.msg;
    const _0x4310aa = {
        imageMessage: "image",
        videoMessage: "video",
        stickerMessage: "sticker",
        documentMessage: "document",
        audioMessage: "audio",
      },
      _0x233c5d = await downloadContentFromMessage(
        m,
        _0x4310aa[_0x25b1a9.mtype],
      );
    return await toBuffer(_0x233c5d);
  };
function cMod(
  _0x2d0301,
  _0x50b521,
  _0x1fa474 = "",
  _0x291766 = global.client.user.id,
  _0x452127 = {},
) {
  let _0x4e99be = getContentType(_0x50b521.message),
    _0x22344f = _0x4e99be === "ephemeralMessage";
  _0x22344f &&
    (_0x4e99be = Object.keys(_0x50b521.message.ephemeralMessage.message)[0x0]);
  let _0x55ebe4 = _0x22344f
      ? _0x50b521.message.ephemeralMessage.message
      : _0x50b521.message,
    _0x1b4a46 = _0x55ebe4[_0x4e99be];
  if (typeof _0x1b4a46 === "string")
    _0x55ebe4[_0x4e99be] = _0x1fa474 || _0x1b4a46;
  else {
    if (_0x1fa474 || _0x1b4a46.caption)
      _0x1b4a46.caption = _0x1fa474 || _0x1b4a46.caption;
    else {
      if (_0x1b4a46.text) _0x1b4a46.text = _0x1fa474 || _0x1b4a46.text;
    }
  }
  if (typeof _0x1b4a46 !== "string")
    _0x55ebe4[_0x4e99be] = { ..._0x1b4a46, ..._0x452127 };
  if (_0x50b521.key.participant)
    _0x291766 = _0x50b521.key.participant =
      _0x291766 || _0x50b521.key.participant;
  else {
    if (_0x50b521.key.participant)
      _0x291766 = _0x50b521.key.participant =
        _0x291766 || _0x50b521.key.participant;
  }
  if (_0x50b521.key.remoteJid.includes("@s.whatsapp.net"))
    _0x291766 = _0x291766 || _0x50b521.key.remoteJid;
  else {
    if (_0x50b521.key.remoteJid.includes("@broadcast"))
      _0x291766 = _0x291766 || _0x50b521.key.remoteJid;
  }
  return (
    (_0x50b521.key.remoteJid = _0x2d0301),
    (_0x50b521.key.fromMe = areJidsSameUser(_0x291766, global.client.user.id)),
    _0x452127.mentions &&
      (_0x50b521.message[_0x4e99be].contextInfo.mentionedJid =
        _0x452127.mentions),
    proto.WebMessageInfo.fromObject(_0x50b521)
  );
}
async function sendFile(_0x1c3636, _0x4d8347, _0x527251, _0x22c09f = {}) {
  let _0x5b9f10 = "audio/mpeg",
    _0x2d6013 = { fileName: _0x22c09f.fileName || "", ..._0x22c09f };
  if (_0x22c09f.audio)
    _0x2d6013.audio = Buffer.isBuffer(_0x4d8347)
      ? { buffer: _0x4d8347, mimetype: _0x5b9f10 }
      : { url: _0x4d8347, mimetype: _0x5b9f10 };
  if (_0x22c09f.document)
    _0x2d6013.document = Buffer.isBuffer(_0x4d8347)
      ? { buffer: _0x4d8347, mimetype: _0x22c09f.mimetype }
      : { url: _0x4d8347, mimetype: _0x22c09f.mimetype };
  if (_0x22c09f.image)
    _0x2d6013.image = Buffer.isBuffer(_0x4d8347)
      ? { buffer: _0x4d8347, mimetype: _0x22c09f.mimetype }
      : { url: _0x4d8347, mimetype: _0x22c09f.mimetype };
  await global.client
    .sendMessage(_0x1c3636, _0x2d6013, { quoted: _0x527251 })
    ["then"](() => {
      try {
        let { size: _0x156860 } = fs.statSync(_0x4d8347);
        (statistics("filesize", _0x156860),
          _0x22c09f.unlink &&
            (console.log("unlink"), fs.unlinkSync(_0x4d8347)));
      } catch (_0x3bbe29) {
        console.log(_0x3bbe29);
      }
    });
}
async function sendGroupV4Invite(
  _0x558a31,
  _0x3ee76d,
  _0x25202a,
  _0x2e00f2,
  _0x132061 = "unknown subject",
  _0x395c67,
  _0x21a3ce = "Invitation to join my WhatsApp group",
  _0x331045 = {},
) {
  let _0x230e18 = WAProto.Message.fromObject({
    groupInviteMessage: WAProto.GroupInviteMessage.fromObject({
      inviteCode: _0x25202a,
      inviteExpiration: _0x2e00f2
        ? parseInt(_0x2e00f2)
        : +new Date(new Date() + 0x3 * 0x5265c00),
      groupJid: _0x558a31,
      groupName: _0x132061
        ? _0x132061
        : (await global.client.groupMetadata(_0x558a31)).subject,
      jpegThumbnail: _0x395c67 ? (await getBuffer(_0x395c67)).buffer : "",
      caption: _0x21a3ce,
    }),
  });
  const _0x38b02a = generateWAMessageFromContent(
    _0x3ee76d,
    _0x230e18,
    _0x331045,
  );
  await global.client.relayMessage(_0x3ee76d, _0x38b02a.message, {
    messageId: _0x38b02a.key.id,
  });
}
async function sendListM(
  _0x14b060,
  _0xe32d32,
  _0x2661f6,
  _0x5d96f2,
  _0x23d713 = {},
) {
  config.composing &&
    (await global.client.sendPresenceUpdate("composing", _0x14b060));
  let _0xc05c7b = WAProto.Message.fromObject({
      listMessage: WAProto.ListMessage.fromObject({
        buttonText: _0xe32d32.buttonText,
        description: _0xe32d32.description,
        listType: 0x1,
        sections: [{ title: _0xe32d32.title, rows: [..._0x2661f6] }],
        ..._0x23d713,
      }),
    }),
    _0x144402 = generateWAMessageFromContent(_0x14b060, _0xc05c7b, {
      quoted: _0x5d96f2,
      userJid: _0x14b060,
      contextInfo: { ..._0x23d713 },
    });
  return await global.client.relayMessage(_0x14b060, _0x144402.message, {
    messageId: _0x144402.key.id,
  });
}
async function sendContact(
  _0x9a2db,
  _0x534568,
  _0x45f52c,
  _0x354b0f,
  _0x376432,
) {
  let _0x2f1dcb = _0x534568.replace(/[^0-9]/g, "");
  const _0xb72df8 =
    "BEGIN:VCARD\n" +
    "VERSION:3.0\n" +
    "FN:" +
    _0x45f52c +
    "\n" +
    "ORG:;\n" +
    "TEL;type=CELL;type=VOICE;waid=" +
    _0x2f1dcb +
    ":+" +
    _0x2f1dcb +
    "\n" +
    "END:VCARD";
  return global.client.sendMessage(
    _0x9a2db,
    {
      contacts: { displayName: _0x45f52c, contacts: [{ vcard: _0xb72df8 }] },
      mentions: _0x376432 ? _0x376432 : [],
    },
    { quoted: _0x354b0f },
  );
}

async function sendFileFromUrl(
  _0x4ffd9d,
  _0x4d42e4,
  _0x5aa140 = "",
  _0x2f284d = "",
  _0x5cf73,
  _0x42c89a,
  _0x291d75 = {},
  _0x2faf2e = {},
) {
  let _0x26f875;
  try {
    await global.client.presenceSubscribe(_0x4ffd9d);
    config.composing &&
      (await global.client.sendPresenceUpdate("composing", _0x4ffd9d));
    const { filepath: _0xe43543, mimetype: _0x4154e0 } = await download(
      _0x4d42e4,
      _0x42c89a,
      _0x2faf2e,
    );
    let { size: _0x27d947 } = fs.statSync(_0xe43543);
    (statistics("filesize", _0x27d947),
      (_0x26f875 = _0xe43543),
      (_0x5cf73 = _0x5cf73 ? parseMention(_0x5cf73) : []));
    let _0x30daaf = _0x4154e0.split("/")[0x0],
      _0x5d39d9 = await generateThumbnail(_0xe43543, _0x30daaf);
    if (_0x4154e0 == "image/gif" || _0x291d75.gif) {
      const _0x16ff19 = await prepareWAMessageMedia(
        {
          video: { url: _0xe43543 },
          caption: _0x5aa140,
          gifPlayback: true,
          gifAttribution: 0x1,
          mentions: _0x5cf73,
          jpegThumbnail: _0x5d39d9,
          ..._0x291d75,
        },
        { upload: global.client.waUploadToServer },
      );
      let _0x290c5a = generateWAMessageFromContent(
        _0x4ffd9d,
        { videoMessage: _0x16ff19.videoMessage },
        { quoted: _0x2f284d, mediaUploadTimeoutMs: 0x927c0 },
      );
      await global.client.relayMessage(_0x4ffd9d, _0x290c5a.message, {
        messageId: _0x290c5a.key.id,
      });
    } else {
      if (_0x30daaf == "video") {
        const _0x220df0 = await prepareWAMessageMedia(
          {
            video: { url: _0xe43543 },
            caption: _0x5aa140,
            mentions: _0x5cf73,
            jpegThumbnail: _0x5d39d9,
            ..._0x291d75,
          },
          { upload: global.client.waUploadToServer },
        );
        let _0x8bd20 = generateWAMessageFromContent(
          _0x4ffd9d,
          { videoMessage: _0x220df0.videoMessage },
          { quoted: _0x2f284d, mediaUploadTimeoutMs: 0x927c0 },
        );
        await global.client.relayMessage(_0x4ffd9d, _0x8bd20.message, {
          messageId: _0x8bd20.key.id,
        });
      } else {
        if (_0x30daaf == "image") {
          const _0x29b6b1 = await prepareWAMessageMedia(
            {
              image: { url: _0xe43543 },
              caption: _0x5aa140,
              mentions: _0x5cf73,
              jpegThumbnail: _0x5d39d9,
              ..._0x291d75,
            },
            { upload: global.client.waUploadToServer },
          );
          let _0x1ca419 = generateWAMessageFromContent(
            _0x4ffd9d,
            { imageMessage: _0x29b6b1.imageMessage },
            { quoted: _0x2f284d, mediaUploadTimeoutMs: 0x927c0 },
          );
          await global.client.relayMessage(_0x4ffd9d, _0x1ca419.message, {
            messageId: _0x1ca419.key.id,
          });
        } else {
          if (_0x30daaf == "audio") {
            let _0x30f179;
            await global.client.sendPresenceUpdate("recording", _0x4ffd9d);
            const _0x2855e1 = await prepareWAMessageMedia(
              {
                [_0x291d75.audio ? "audio" : "document"]: {
                  url: _0xe43543,
                },
                mimetype: _0x4154e0,
                fileName: _0x291d75.fileName,
              },
              { upload: global.client.waUploadToServer },
            );
            if (_0x291d75.audio)
              _0x30f179 = { audioMessage: _0x2855e1.audioMessage };
            else _0x30f179 = { documentMessage: _0x2855e1.documentMessage };
            let _0x34dbee = generateWAMessageFromContent(_0x4ffd9d, _0x30f179, {
              quoted: _0x2f284d,
              mediaUploadTimeoutMs: 0x927c0,
            });
            await global.client.relayMessage(_0x4ffd9d, _0x34dbee.message, {
              messageId: _0x34dbee.key.id,
            });
          } else {
            const _0x209772 = await prepareWAMessageMedia(
              {
                document: { url: _0xe43543 },
                mimetype: _0x4154e0,
                fileName: _0x291d75.fileName,
              },
              { upload: global.client.waUploadToServer },
            );
            let _0x49afbb = generateWAMessageFromContent(
              _0x4ffd9d,
              { documentMessage: _0x209772.documentMessage },
              { quoted: _0x2f284d, mediaUploadTimeoutMs: 0x927c0 },
            );
            await global.client.relayMessage(_0x4ffd9d, _0x49afbb.message, {
              messageId: _0x49afbb.key.id,
            });
          }
        }
      }
    }
    fs.unlinkSync(_0xe43543);
  } catch (_0x136655) {
    (_0x26f875 ? fs.unlinkSync(_0x26f875) : "",
      global.client.sendMessage(
        _0x4ffd9d,
        { text: util.format(_0x136655) },
        { quoted: _0x2f284d },
      ));
  }
}
async function copyNForward(
  _0x2e666a,
  _0x278598,
  _0x4ace34 = false,
  _0x3fe3b8 = {},
) {
  let _0x37c048;
  _0x3fe3b8.readViewOnce &&
    ((_0x278598.message =
      _0x278598.message &&
      _0x278598.message.ephemeralMessage &&
      _0x278598.message.ephemeralMessage.message
        ? _0x278598.message.ephemeralMessage.message
        : _0x278598.message || undefined),
    (_0x37c048 = Object.keys(_0x278598.message.viewOnceMessageV2.message)[0x0]),
    delete (_0x278598.message && _0x278598.message.ignore
      ? _0x278598.message.ignore
      : _0x278598.message || undefined),
    delete _0x278598.message.viewOnceMessageV2.message[_0x37c048].viewOnce,
    (_0x278598.message = {
      ..._0x278598.message.viewOnceMessageV2.message,
    }));
  let _0x374b71 = Object.keys(_0x278598.message)[0x0],
    _0x2cdd2f = await generateForwardMessageContent(_0x278598, _0x4ace34),
    _0x5c3769 = Object.keys(_0x2cdd2f)[0x0],
    _0x3bc818 = {};
  if (_0x374b71 != "conversation")
    _0x3bc818 = _0x278598.message[_0x374b71].contextInfo;
  _0x2cdd2f[_0x5c3769].contextInfo = {
    ..._0x3bc818,
    ..._0x2cdd2f[_0x5c3769].contextInfo,
  };
  const _0x59264e = await generateWAMessageFromContent(
    _0x2e666a,
    _0x2cdd2f,
    _0x3fe3b8
      ? {
          ..._0x2cdd2f[_0x5c3769],
          ..._0x3fe3b8,
          ...(_0x3fe3b8.contextInfo
            ? {
                contextInfo: {
                  ..._0x2cdd2f[_0x5c3769].contextInfo,
                  ..._0x3fe3b8.contextInfo,
                },
              }
            : {}),
        }
      : {},
  );
  return (
    await global.client.relayMessage(_0x2e666a, _0x59264e.message, {
      messageId: _0x59264e.key.id,
    }),
    _0x59264e
  );
}
const decodeJid = (_0x2f18f7) => {
    if (!_0x2f18f7) return _0x2f18f7;
    if (/:\d+@/gi.test(_0x2f18f7)) {
      const _0x974f04 = jidDecode(_0x2f18f7) || {};
      return _0x974f04.user && _0x974f04.server
        ? _0x974f04.user + "@" + _0x974f04.server
        : _0x2f18f7;
    }
    return _0x2f18f7;
  },
  getName = async (_0x34f937) => {
    const _0x59b7aa = await decodeJid(_0x34f937);
    let _0x1fc2ef = await Users.get(_0x59b7aa),
      _0x55d5d1 = await groupManage.get(_0x59b7aa);
    if (_0x1fc2ef && _0x1fc2ef.name) return _0x1fc2ef.name;
    if (_0x59b7aa.endsWith("@g.us")) {
      if (_0x55d5d1 && _0x55d5d1.groupName) return _0x55d5d1.groupName;
      else {
        const _0x22b470 = await global.client
          .groupMetadata(_0x59b7aa)
          ["catch"](() => ({}));
        return _0x22b470.subject || _0x59b7aa;
      }
    } else {
      if (_0x59b7aa === "0@s.whatsapp.net") return "WhatsApp";
      else {
        if (_0x59b7aa === global.client.decodeJid(global.client.user.id))
          return global.client.user.name;
        else {
          const _0x8b5ac0 = (
            await axios.get(
              config.BASE_URL + "/tools/country?text=" + _0x59b7aa,
            )
          ).data;
          return _0x8b5ac0.result.number;
        }
      }
    }
  },
  reSizeImg = async (_0xae7797, _0x1ccfaf, _0x362247) => {
    let _0x5756b6 = require("jimp-legacy");
    var _0x328242 = await _0x5756b6.read(_0xae7797),
      _0x322de0 = await _0x328242
        .resize(_0x1ccfaf, _0x362247)
        ["getBufferAsync"](_0x5756b6.MIME_PNG);
    return _0x322de0;
  },
  generateMessageIDV2 = (_0xf296ea) => {
    const _0x5b68c3 = Buffer.alloc(0x8 + 0x14 + 0x10);
    _0x5b68c3.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 0x3e8)));
    if (_0xf296ea) {
      const _0x7b25a9 = jidDecode(_0xf296ea);
      (_0x7b25a9 === null || _0x7b25a9 === void 0x0
        ? void 0x0
        : _0x7b25a9.user) &&
        (_0x5b68c3.write(_0x7b25a9.user, 0x8),
        _0x5b68c3.write("@c.us", 0x8 + _0x7b25a9.user.length));
    }
    const _0x5c75ba = require("crypto").randomBytes(0x14);
    _0x5c75ba.copy(_0x5b68c3, 0x1c);
    const _0x26ebc6 = Buffer.from("REVMSVJJVVMt", "base64")["toString"](
        "utf-8",
      ),
      _0x57ad21 = require("crypto")
        ["createHash"]("sha256")
        ["update"](_0x5b68c3)
        ["digest"]();
    return (
      _0x26ebc6 +
      _0x57ad21.toString("hex")["toUpperCase"]()["substring"](0x0, 0x7)
    );
  };
async function generate(_0x29d419) {
  const _0x2ae800 = require("jimp-legacy"),
    _0x5981ad = await _0x2ae800.read(_0x29d419),
    _0x51b684 = _0x5981ad.getWidth(),
    _0x20ed87 = _0x5981ad.getHeight(),
    _0x2fed2d = _0x5981ad.crop(0x0, 0x0, _0x51b684, _0x20ed87);
  return {
    img: await _0x2fed2d
      .scaleToFit(0x2d0, 0x2d0)
      .getBufferAsync(_0x2ae800.MIME_JPEG),
    preview: await _0x2fed2d.normalize().getBufferAsync(_0x2ae800.MIME_JPEG),
  };
}

async function updateProfile(_0x2ed1c5, _0x5c65b2) {
  var { img: _0x13e9fe } = await generate(_0x5c65b2);
  const _0x14a8c7 = {
    target: _0x2ed1c5,
    to: S_WHATSAPP_NET,
    type: "set",
    xmlns: "w:profile:picture",
  };
  await global.client.query({
    tag: "iq",
    attrs: _0x14a8c7,
    content: [{ tag: "picture", attrs: { type: "image" }, content: _0x13e9fe }],
  });
}
exports.Serialize = (_0xd11cf4, _0x1a5c5e) => {
  ((_0xd11cf4.updateProfile = updateProfile),
    (_0xd11cf4.generateMessageIDV2 = generateMessageIDV2),
    (_0xd11cf4.getName = getName),
    (_0xd11cf4.reSizeImg = reSizeImg),
    (_0xd11cf4.decodeJid = decodeJid),
    (_0xd11cf4.setStatus = setStatus),
    (_0xd11cf4.downloadMediaMessage = downloadMediaMessage),
    (_0xd11cf4.cMod = cMod),
    (_0xd11cf4.copyNForward = copyNForward),
    (_0xd11cf4.sendFile = sendFile),
    (_0xd11cf4.sendGroupV4Invite = sendGroupV4Invite),
    (_0xd11cf4.sendListM = sendListM),
    (_0xd11cf4.sendContact = sendContact),
    (_0xd11cf4.sendFileFromUrl = sendFileFromUrl),
    (_0xd11cf4.inviteInfo = inviteInfo));
  if (!_0x1a5c5e) return _0x1a5c5e;
  let _0x1f15cb = proto.WebMessageInfo;
  _0x1a5c5e.key &&
    ((_0x1a5c5e.id = _0x1a5c5e.key.id),
    (_0x1a5c5e.isBot =
      _0x1a5c5e.id.startsWith("DELI") && _0x1a5c5e.id.length === 0x10),
    (_0x1a5c5e.chat = _0x1a5c5e.key.remoteJid),
    (_0x1a5c5e.fromMe = _0x1a5c5e.key.fromMe),
    (_0x1a5c5e.isGroup = _0x1a5c5e.chat["endsWith"]("@g.us")),
    (_0x1a5c5e.sender = _0x1a5c5e.fromMe
      ? jidNormalizedUser(_0xd11cf4.user.id) || ""
      : isJidGroup(_0x1a5c5e.key.remoteJid)
        ? jidNormalizedUser(_0x1a5c5e.key.participant)
        : isJidBroadcast(_0x1a5c5e.key.remoteJid)
          ? jidNormalizedUser(_0x1a5c5e.key.participant)
          : jidNormalizedUser(_0x1a5c5e.key.remoteJid)),
    (_0x1a5c5e.device = getDevice(_0x1a5c5e.id)),
    (_0x1a5c5e.key = {
      remoteJid: _0x1a5c5e.chat,
      fromMe: _0x1a5c5e.fromMe,
      id: _0x1a5c5e.id,
      participant: _0x1a5c5e.sender,
    }));
  _0x1a5c5e.message = _0x1a5c5e.message?.["viewOnceMessage"]
    ? _0x1a5c5e.message.viewOnceMessage?.["message"]
    : _0x1a5c5e.message?.["ephemeralMessage"]
      ? _0x1a5c5e.message.ephemeralMessage?.["message"]
      : _0x1a5c5e.message?.["documentWithCaptionMessage"]
        ? _0x1a5c5e.message.documentWithCaptionMessage?.["message"]
        : _0x1a5c5e.message?.["viewOnceMessageV2"]
          ? _0x1a5c5e.message.viewOnceMessageV2?.["message"]
          : _0x1a5c5e.message?.["editedMessage"]
            ? _0x1a5c5e.message.editedMessage?.["message"]
            : _0x1a5c5e.message?.["viewOnceMessageV2Extension"]
              ? _0x1a5c5e.message.viewOnceMessageV2Extension?.["message"]
              : _0x1a5c5e.message;
  if (_0x1a5c5e.message) {
    ((_0x1a5c5e.mtype = Object.keys(_0x1a5c5e.message).find(
      (_0x1a6286) =>
        _0x1a6286 !== "senderKeyDistributionMessage" &&
        _0x1a6286 !== "messageContextInfo",
    )),
      (_0x1a5c5e.viewOnce =
        !!_0x1a5c5e.message?.["viewOnceMessage"] ||
        !!_0x1a5c5e.message?.["viewOnceMessageV2"] ||
        !!_0x1a5c5e.message?.["viewOnceMessageV2Extension"]),
      (_0x1a5c5e.stats = _0x1a5c5e.status || 0x0),
      (_0x1a5c5e.msg =
        _0x1a5c5e.mtype === "viewOnceMessageV2"
          ? _0x1a5c5e.message[_0x1a5c5e.mtype].message[
              getContentType(_0x1a5c5e.message[_0x1a5c5e.mtype].message)
            ]
          : _0x1a5c5e.message[_0x1a5c5e.mtype]),
      (_0x1a5c5e.body =
        _0x1a5c5e.message.conversation && _0x1a5c5e.mtype === "conversation"
          ? _0x1a5c5e.message.conversation
          : _0x1a5c5e.message.extendedTextMessage &&
              _0x1a5c5e.mtype === "extendedTextMessage"
            ? _0x1a5c5e.message.extendedTextMessage.text
            : _0x1a5c5e.message.imageMessage &&
                _0x1a5c5e.mtype === "imageMessage"
              ? _0x1a5c5e.message.imageMessage.caption
              : _0x1a5c5e.message.videoMessage &&
                  _0x1a5c5e.mtype === "videoMessage"
                ? _0x1a5c5e.message.videoMessage.caption
                : _0x1a5c5e.message.documentMessage &&
                    _0x1a5c5e.mtype === "documentMessage"
                  ? _0x1a5c5e.message.documentMessage.caption
                  : _0x1a5c5e.message.buttonsResponseMessage &&
                      _0x1a5c5e.mtype === "buttonsResponseMessage"
                    ? _0x1a5c5e.message.buttonsResponseMessage.selectedButtonId
                    : _0x1a5c5e.message.listResponseMessage &&
                        _0x1a5c5e.mtype === "listResponseMessage"
                      ? _0x1a5c5e.message.listResponseMessage[
                          "singleSelectReply"
                        ].selectedRowId
                      : _0x1a5c5e.message.templateButtonReplyMessage &&
                          _0x1a5c5e.mtype === "templateButtonReplyMessage"
                        ? _0x1a5c5e.message.templateButtonReplyMessage[
                            "selectedId"
                          ]
                        : _0x1a5c5e.message.reactionMessage &&
                            _0x1a5c5e.mtype === "reactionMessage"
                          ? _0x1a5c5e.message.reactionMessage["text"]
                          : ""));
    _0x1a5c5e.mtype === "ephemeralMessage" &&
      (this.Serialize(_0xd11cf4, _0x1a5c5e.msg),
      (_0x1a5c5e.mtype = _0x1a5c5e.msg.mtype),
      (_0x1a5c5e.msg = _0x1a5c5e.msg.msg));
    let _0x51c8e5 = (_0x1a5c5e.quoted = _0x1a5c5e.msg["contextInfo"]
      ? _0x1a5c5e.msg.contextInfo.quotedMessage
      : null);
    ((_0x1a5c5e.mentionedJid = _0x1a5c5e.msg.contextInfo
      ? _0x1a5c5e.msg.contextInfo.mentionedJid
      : []),
      (_0x1a5c5e.quoted = _0x1a5c5e.message[_0x1a5c5e.mtype]?.["contextInfo"]?.[
        "quotedMessage"
      ]
        ? _0x1a5c5e.message[_0x1a5c5e.mtype].contextInfo["quotedMessage"]
            .viewOnceMessage
          ? _0x1a5c5e.message[_0x1a5c5e.mtype].contextInfo["quotedMessage"]
              .viewOnceMessage?.["message"]
          : _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"].quotedMessage?.[
                "ephemeralMessage"
              ]
            ? _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"].quotedMessage
                .ephemeralMessage?.["message"]
            : _0x1a5c5e.message[_0x1a5c5e.mtype].contextInfo["quotedMessage"]?.[
                  "documentWithCaptionMessage"
                ]
              ? _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"].quotedMessage
                  .documentWithCaptionMessage?.["message"]
              : _0x1a5c5e.message[_0x1a5c5e.mtype].contextInfo[
                    "quotedMessage"
                  ]?.["viewOnceMessageV2"]
                ? _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"]
                    .quotedMessage.viewOnceMessageV2?.["message"]
                : _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"]
                      .quotedMessage?.["editedMessage"]
                  ? _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"]
                      .quotedMessage.editedMessage?.["message"]
                  : _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"]
                        .quotedMessage?.["viewOnceMessageV2Extension"]
                    ? _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"]
                        .quotedMessage.viewOnceMessageV2Extension?.["message"]
                    : _0x1a5c5e.message[_0x1a5c5e.mtype]["contextInfo"]
                        .quotedMessage
        : null));
    if (_0x1a5c5e.quoted) {
      let _0x3f93cb = Object.keys(_0x1a5c5e.quoted)["find"](
        (_0x415c88) =>
          _0x415c88 !== "senderKeyDistributionMessage" &&
          _0x415c88 !== "messageContextInfo",
      );
      ((_0x1a5c5e.quoted = _0x1a5c5e.quoted[_0x3f93cb]),
        (_0x1a5c5e.quoted.body =
          _0x1a5c5e.quoted.conversation &&
          _0x1a5c5e.quoted.type === "conversation"
            ? _0x1a5c5e.quoted.conversation
            : _0x1a5c5e.quoted.extendedTextMessage &&
                _0x1a5c5e.quoted.type === "extendedTextMessage"
              ? _0x1a5c5e.quoted.extendedTextMessage.text
              : _0x1a5c5e.quoted.imageMessage &&
                  _0x1a5c5e.quoted.type === "imageMessage"
                ? _0x1a5c5e.quoted.imageMessage["caption"]
                : _0x1a5c5e.quoted.videoMessage &&
                    _0x1a5c5e.quoted.type === "videoMessage"
                  ? _0x1a5c5e.quoted.videoMessage.caption
                  : _0x1a5c5e.quoted.documentMessage &&
                      _0x1a5c5e.quoted.type === "documentMessage"
                    ? _0x1a5c5e.quoted.documentMessage["caption"]
                    : _0x1a5c5e.quoted.buttonsResponseMessage &&
                        _0x1a5c5e.quoted.type === "buttonsResponseMessage"
                      ? _0x1a5c5e.quoted.buttonsResponseMessage[
                          "selectedButtonId"
                        ]
                      : _0x1a5c5e.quoted.listResponseMessage &&
                          _0x1a5c5e.quoted.type === "listResponseMessage"
                        ? _0x1a5c5e.quoted.listResponseMessage[
                            "singleSelectReply"
                          ].selectedRowId
                        : _0x1a5c5e.quoted["templateButtonReplyMessage"] &&
                            _0x1a5c5e.quoted.type ===
                              "templateButtonReplyMessage"
                          ? _0x1a5c5e.quoted.templateButtonReplyMessage[
                              "selectedId"
                            ]
                          : _0x1a5c5e.quoted.reactionMessage &&
                              _0x1a5c5e.quoted.type === "reactionMessage"
                            ? _0x1a5c5e.quoted.reactionMessage["text"]
                            : ""));
      ["productMessage"].includes(_0x3f93cb) &&
        ((_0x3f93cb = Object.keys(_0x1a5c5e.quoted)[0x0]),
        (_0x1a5c5e.quoted = _0x1a5c5e.quoted[_0x3f93cb]));
      if (typeof _0x1a5c5e.quoted === "string")
        _0x1a5c5e.quoted = { text: _0x1a5c5e.quoted };
      ((_0x1a5c5e.quoted.mtype = _0x3f93cb),
        (_0x1a5c5e.quoted.id = _0x1a5c5e.msg.contextInfo.stanzaId),
        (_0x1a5c5e.quoted.chat =
          _0x1a5c5e.msg.contextInfo.remoteJid || _0x1a5c5e.chat),
        (_0x1a5c5e.quoted.isBot = _0x1a5c5e["quoted"].id
          ? _0x1a5c5e.quoted.id.startsWith("DELI") &&
            _0x1a5c5e.quoted.id.length === 0x10
          : false),
        (_0x1a5c5e.quoted.sender =
          _0x1a5c5e.msg.contextInfo.participant["split"](":")[0x0] ||
          _0x1a5c5e.msg.contextInfo.participant),
        (_0x1a5c5e.quoted.fromMe = areJidsSameUser(
          _0x1a5c5e.quoted.sender,
          _0xd11cf4.user && _0xd11cf4.user.id,
        )),
        (_0x1a5c5e.quoted.text =
          _0x1a5c5e.quoted.text || _0x1a5c5e.quoted.caption || ""),
        (_0x1a5c5e.quoted.device = getDevice(_0x1a5c5e.quoted.id)),
        (_0x1a5c5e.quoted.key = {
          remoteJid: _0x1a5c5e.quoted.chat,
          fromMe: _0x1a5c5e.quoted.fromMe,
          id: _0x1a5c5e.quoted.id,
          participant: _0x1a5c5e.quoted.sender,
        }),
        (_0x1a5c5e.quoted.mentionedJid = _0x1a5c5e["msg"].contextInfo
          ? _0x1a5c5e.msg.contextInfo.mentionedJid
          : []));
      let _0x39a125 = (_0x1a5c5e.quoted.fakeObj = _0x1f15cb.fromObject({
        key: {
          remoteJid: _0x1a5c5e.quoted.chat,
          fromMe: _0x1a5c5e.quoted.fromMe,
          id: _0x1a5c5e.quoted.id,
          participant: _0x1a5c5e.quoted.sender,
        },
        message: _0x51c8e5,
        ...(_0x1a5c5e.isGroup ? { participant: _0x1a5c5e.quoted.sender } : {}),
      }));
      ((_0x1a5c5e.quotedMsg = _0x1a5c5e.getQuotedObj = () => _0x39a125),
        (_0x1a5c5e.quoted.delete = () =>
          _0xd11cf4.sendMessage(_0x1a5c5e.quoted.chat, {
            delete: _0x39a125.key,
          })),
        (_0x1a5c5e.quoted.copyNForward = (
          _0x16fe49,
          _0x32f845 = false,
          _0x44c300 = {},
        ) =>
          _0xd11cf4.copyNForward(_0x16fe49, _0x39a125, _0x32f845, _0x44c300)),
        (_0x1a5c5e.quoted.download = () =>
          _0xd11cf4.downloadMediaMessage(_0x1a5c5e.quoted)),
        (_0x1a5c5e.quoted.cMod = (
          _0x43df6c,
          _0x27ccae = "",
          _0x31e4d6 = _0x1a5c5e.quoted.sender,
          _0x337760 = {},
        ) =>
          _0xd11cf4.cMod(
            _0x43df6c,
            _0x39a125,
            _0x27ccae,
            _0x31e4d6,
            _0x337760,
          )),
        (_0x1a5c5e.quoted.react = (_0x5a14e1) =>
          _0xd11cf4.sendMessage(_0x1a5c5e.chat, {
            react: { text: _0x5a14e1, key: _0x1a5c5e.quoted.key },
          })));
    }
  }
  if (_0x1a5c5e.msg.url)
    _0x1a5c5e.download = () => _0xd11cf4.downloadMediaMessage(_0x1a5c5e.msg);
  return (
    (_0x1a5c5e.text =
      (_0x1a5c5e.mtype == "listResponseMessage"
        ? _0x1a5c5e.msg.singleSelectReply.selectedRowId
        : "") ||
      _0x1a5c5e.msg.text ||
      _0x1a5c5e.msg.caption ||
      _0x1a5c5e.msg ||
      ""),
    (_0x1a5c5e.body =
      _0x1a5c5e.mtype === "conversation"
        ? _0x1a5c5e.message.conversation
        : _0x1a5c5e.mtype == "imageMessage"
          ? _0x1a5c5e.message.imageMessage.caption
          : _0x1a5c5e.mtype == "videoMessage"
            ? _0x1a5c5e.message.videoMessage.caption
            : _0x1a5c5e.mtype == "extendedTextMessage"
              ? _0x1a5c5e.message.extendedTextMessage["text"]
              : _0x1a5c5e.mtype == "buttonsResponseMessage"
                ? _0x1a5c5e.message.buttonsResponseMessage["selectedButtonId"]
                : _0x1a5c5e.mtype == "listResponseMessage"
                  ? _0x1a5c5e.message.listResponseMessage["singleSelectReply"]
                      .selectedRowId
                  : _0x1a5c5e.mtype == "templateButtonReplyMessage"
                    ? _0x1a5c5e.message.templateButtonReplyMessage["selectedId"]
                    : _0x1a5c5e.mtype === "messageContextInfo"
                      ? _0x1a5c5e.message.listResponseMessage[
                          "singleSelectReply"
                        ].selectedRowId ||
                        _0x1a5c5e.message.buttonsResponseMessage[
                          "selectedButtonId"
                        ] ||
                        _0x1a5c5e.text
                      : ""),
    (_0x1a5c5e.reply = async (
      _0x4b7a9c,
      _0x58e41f = _0x1a5c5e.chat,
      _0x402c18,
    ) => {
      (config.composing &&
        (await _0xd11cf4.presenceSubscribe(_0x58e41f),
        await _0xd11cf4.sendPresenceUpdate("composing", _0x58e41f)),
        await _0xd11cf4.sendMessage(
          _0x58e41f,
          { text: _0x4b7a9c, ..._0x402c18 },
          {
            quoted: _0x1a5c5e,
            messageId: await generateMessageIDV2(_0x1a5c5e.sender),
            ..._0x402c18,
          },
        ));
    }),
    (_0x1a5c5e.copy = () =>
      exports.Serialize(
        _0xd11cf4,
        _0x1f15cb.fromObject(_0x1f15cb.toObject(_0x1a5c5e)),
      )),
    (_0x1a5c5e.copyNForward = (
      _0x120671 = _0x1a5c5e.chat,
      _0x538b73 = false,
      _0x597450 = {},
    ) => _0xd11cf4.copyNForward(_0x120671, _0x1a5c5e, _0x538b73, _0x597450)),
    (_0x1a5c5e.cMod = (
      _0x48a49f,
      _0x4a7ed9 = "",
      _0x368f49 = _0x1a5c5e.sender,
      _0x57c2f0 = {},
    ) => _0xd11cf4.cMod(_0x48a49f, _0x1a5c5e, _0x4a7ed9, _0x368f49, _0x57c2f0)),
    _0x1a5c5e
  );
};
