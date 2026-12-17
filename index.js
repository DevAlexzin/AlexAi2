if (require.main === module) require("./utils/orbit-config").initConfig();
let plugins;

const {
    default: makeWASocket,
    DisconnectReason,
    Browsers,
    isJidGroup,
    makeInMemoryStore,
    jidNormalizedUser,
    fetchLatestBaileysVersion,
    getContentType,
    delay,
    isJidStatusBroadcast,
    useMultiFileAuthState,
    makeCacheableSignalKeyStore,
    jidDecode,
    WAMessageStubType,
  } = require("@whiskeysockets/baileys"),
  { chooseLogin, pairingHandler } = require("./utils/pairing"),
  { Boom } = require("@hapi/boom"),
  moment = require("moment-timezone"),
  _ = require("lodash"),
  pino = require("pino"),
  NodeCache = require("node-cache"),
  gradient = require("gradient-string");
let package = require("./package.json");
const config = require("./utils/config.json"),
  store = makeInMemoryStore({
    logger: pino().child({
      level: "silent",
      stream: "store",
    }),
  }),
  { color, bgColor, msgs, pluginLoader, Scandir } = require("./utils"),
  { Serialize } = require("./utils/simple"),
  { statistics, groupManage, Users } = require("./db"),
  messageText = require("./utils/message-text"),
  start = async () => {
    const { state: _0x19e606, saveCreds: _0x5546f6 } =
      await useMultiFileAuthState(config.SESSION_NAME);
    const phone = await chooseLogin(_0x19e606.creds);
    const _0xa84895 = (plugins ??= Object.assign(
        pluginLoader("../handlers/commands"),
        pluginLoader("../handlers/events"),
      )),
      { version: _0x141cb5, isLatest: _0x2e50e2 } =
        await fetchLatestBaileysVersion();
    (console.log(
      color("[SYS]", "cyan"),
      "Package Version",
      color("" + package.version, "#009FF0"),
    ),
      console.log(
        color("[SYS]", "cyan"),
        "WA Version",
        color(_0x141cb5.join("."), "#38ef7d"),
        "Is Latest :",
        color("" + _0x2e50e2, "#f5af19"),
      ),
      console.log(
        color("[SYS]", "cyan"),
        "Loaded Plugins " +
          color(Object.keys(_0xa84895).length, "#38ef7d") +
          " of " +
          color(Scandir("./handlers").length, "#f5af19"),
      ),
      console.log(
        color("[SYS]", "cyan"),
        "Client loaded with " +
          color(Object.keys(store.contacts).length, "#009FF0") +
          " contacts, " +
          (color(store.chats.length, "#009FF0") + " chats, ") +
          (color(Object.keys(store.messages).length, "#009FF0") +
            " messages in ") +
          (color((Date.now() - Date.now()) / 0x3e8, "#38ef7d") + "s"),
      ));
    const _0x50cc0b = makeWASocket({
        version: _0x141cb5,
        printQRInTerminal: false,
        logger: pino({ level: "silent" }),
        msgRetryCounterCache: new NodeCache(),
        auth: {
          creds: _0x19e606.creds,
          keys: makeCacheableSignalKeyStore(
            _0x19e606.keys,
            pino({ level: "fatal" }).child({
              level: "fatal",
            }),
          ),
        },
        browser: Browsers.macOS("Firefox"),
        mediaCache: new NodeCache({
          stdTTL: 0x3c * 0x5,
          useClones: false,
          deleteOnExpire: true,
        }),
        linkPreviewImageThumbnailWidth: 0x190,
        generateHighQualityLinkPreview: true,
        defaultQueryTimeoutMs: undefined,
        qrTimeout: 0x3e8 * 0x3c,
        userDevicesCache: new NodeCache({ stdTTL: 0x0, checkperiod: 0x0 }),
        waWebSocketUrl: "wss://web.whatsapp.com/ws/chat?ED=CAIICA",
      });
    const onQr = pairingHandler(_0x50cc0b, phone);
    ((store.bind(_0x50cc0b.ev), (global.client = _0x50cc0b)),
      _0x50cc0b.ev.on("connection.update", async (_0x183d4c) => {
        if (_0x183d4c.qr) await onQr(_0x183d4c.qr);
        const { connection: _0x1315a4, lastDisconnect: _0x31fd08 } = _0x183d4c;
        if (_0x1315a4 === "connecting")
          console.log(
            color("[SYS]", "#009FFF"),
            color(moment().format("DD/MM/YY HH:mm:ss"), "#A1FFCE"),
            color(package.name + " is Authenticating...", "#f12711"),
          );
        else {
          if (_0x1315a4 === "close") {
            const status = _0x31fd08?.error?.output?.statusCode;
            if (
              [
                DisconnectReason.badSession,
                DisconnectReason.connectionReplaced,
                DisconnectReason.loggedOut,
              ].includes(status)
            ) {
              console.error("Sesión cerrada. Revisa", config.SESSION_NAME);
              process.exit(1);
            }
            console.warn("Conexión interrumpida", status, "reintento en 10 s");
            setTimeout(run, 10000);
          } else
            _0x1315a4 === "open" &&
              console.log(
                color("[SYS]", "#009FFF"),
                color(moment().format("DD/MM/YY HH:mm:ss"), "#A1FFCE"),
                color(package.name + " is now Connected...", "#38ef7d"),
              );
        }
      }),
      _0x50cc0b.ev.on("creds.update", _0x5546f6),
      _0x50cc0b.ev.on("messages.upsert", async (_0x2ab072) => {
        try {
          if (!_0x2ab072.messages || _0x2ab072.type === "append") return;
          for (const _0x1e1ded of _0x2ab072.messages) {
            (_0x1e1ded.messageStubType ===
              WAMessageStubType.GROUP_PARTICIPANT_DEMOTE ||
              _0x1e1ded.messageStubType ===
                WAMessageStubType.GROUP_PARTICIPANT_PROMOTE) &&
              _0x50cc0b.ev.emit("delirius-message.participants", _0x1e1ded);
            _0x1e1ded.key.fromMe
              ? statistics("msgSent")
              : statistics("msgRecv");
            config.autoRead && (await _0x50cc0b.readMessages([_0x1e1ded.key]));
            if (_0x1e1ded.key && isJidStatusBroadcast(_0x1e1ded.key.remoteJid))
              return;
            if (!_0x1e1ded.message) continue;
            const _0x4edd85 = _0x1e1ded.key.remoteJid;
            let _0x43334c = (_0x50cc0b.msgType = getContentType(
              _0x1e1ded.message,
            ));
            Serialize(_0x50cc0b, _0x1e1ded);
            let _0x225559 = (_0x50cc0b.timestamp = _0x1e1ded.messageTimestamp);
            const _0x4dd336 = messageText(_0x1e1ded);
            let _0x4266a7 = isJidGroup(_0x1e1ded.chat),
              _0x3a5c5c = _0x1e1ded.sender;
            const _0x253dc8 =
              _0x1e1ded.key.fromMe || config.owner.includes(_0x3a5c5c);
            let _0x36f3a8 = (_0x50cc0b.pushname =
              _0x1e1ded.pushName || "Usuario");
            const _0x59df3f = jidNormalizedUser(_0x50cc0b.user.id);
            let _0x52f4ea = _0x4266a7
                ? (await _0x50cc0b.groupMetadata(_0x1e1ded.chat)) !== undefined
                  ? await _0x50cc0b.groupMetadata(_0x1e1ded.chat)
                  : await store.fetchGroupMetadata(_0x1e1ded.chat, _0x50cc0b)
                : {},
              _0x29b715 = _0x4266a7 ? _0x52f4ea.participants : [],
              _0x530e2b = _0x29b715
                .filter(
                  (_0xed633) =>
                    _0xed633.admin === "admin" ||
                    _0xed633.admin === "superadmin",
                )
                .map((_0x2d5d64) => _0x2d5d64.id),
              _0x2af1af = _0x253dc8 || _0x530e2b.includes(_0x3a5c5c),
              _0x2f939a = _0x530e2b.includes(_0x59df3f),
              _0x255dff = _0x4266a7 ? _0x52f4ea.subject : "",
              _0x49dbbf = _0x4266a7
                ? await groupManage.get(_0x1e1ded.chat)
                : {};
            const _0x2b1ea1 = /^[-./@!#\\*]/["test"](_0x4dd336)
                ? _0x4dd336.charAt(0)
                : "-",
              _0x1d8414 = _0x4dd336.substring(_0x4dd336.indexOf(" ") + 0x1),
              _0xe297c0 = _0x4dd336.trim()["split"](/ +/)["slice"](0x1),
              _0x5a791c = [],
              _0x15ceec = (_0x50cc0b.isCmd = _0x4dd336.startsWith(_0x2b1ea1)),
              _0x575dc2 = (_0x50cc0b.cmd = _0x15ceec
                ? _0x4dd336
                    .slice(0x1)
                    ["trim"]()
                    ["split"](/ +/)
                    ["shift"]()
                    ["toLowerCase"]()
                : null);
            let _0x4ab098 = _0xe297c0.length !== 0x0 ? _0xe297c0[0x0] : "";
            for (let _0x355586 of _0xe297c0) {
              if (_0x355586.startsWith("--"))
                _0x5a791c.push(_0x355586.slice(0x2).toLowerCase());
            }
            const _0x14e709 = (_0x4df097) => {
              (!_0x4266a7 &&
                console.log(
                  bgColor(color("[EXEC]", "black"), "#38ef7d"),
                  color(
                    moment(_0x225559 * 0x3e8).format("DD/MM/YY HH:mm:ss"),
                    "#A1FFCE",
                  ),
                  gradient.summer("[" + _0x4df097 + "]"),
                  bgColor(color(_0x43334c, "black"), "cyan"),
                  "~> from",
                  gradient.cristal(_0x36f3a8),
                ),
                _0x4266a7 &&
                  console.log(
                    bgColor(color("[EXEC]", "black"), "#38ef7d"),
                    color(
                      moment(_0x225559 * 0x3e8).format("DD/MM/YY HH:mm:ss"),
                      "#A1FFCE",
                    ),
                    gradient.summer("[" + _0x4df097 + "]"),
                    bgColor(color(_0x43334c, "black"), "cyan"),
                    "~> from",
                    gradient.cristal(_0x36f3a8),
                    "in",
                    gradient.fruit(_0x255dff),
                  ));
            };
            let _0x420a6f = bgColor(color(_0x43334c, "black"), "#FAFFD1");
            !_0x15ceec &&
              !_0x4266a7 &&
              console.log(
                "[MSG]",
                color(
                  moment(_0x225559 * 0x3e8).format("DD/MM/YY HH:mm:ss"),
                  "#A1FFCE",
                ),
                msgs(_0x1e1ded.text),
                "~> " + _0x420a6f + " from",
                color(_0x36f3a8, "#38ef7d"),
              );
            !_0x15ceec &&
              _0x4266a7 &&
              console.log(
                "[MSG]",
                color(
                  moment(_0x225559 * 0x3e8).format("DD/MM/YY HH:mm:ss"),
                  "#A1FFCE",
                ),
                msgs(_0x1e1ded.text),
                "~> " + _0x420a6f + " from",
                color(_0x36f3a8, "#38ef7d"),
                "in",
                gradient.morning(_0x255dff),
              );
            _0x15ceec &&
              !_0x4266a7 &&
              console.log(
                color("[CMD]"),
                color(
                  moment(_0x225559 * 0x3e8).format("DD/MM/YY HH:mm:ss"),
                  "#A1FFCE",
                ),
                color(_0x575dc2 + " [" + _0xe297c0.length + "]"),
                color("" + msgs(_0x4dd336), "cyan"),
                "~> from",
                gradient.teen(_0x36f3a8, "magenta"),
              );
            _0x15ceec &&
              _0x4266a7 &&
              console.log(
                color("[CMD]"),
                color(
                  moment(_0x225559 * 0x3e8).format("DD/MM/YY HH:mm:ss"),
                  "#A1FFCE",
                ),
                color(_0x575dc2 + " [" + _0xe297c0.length + "]"),
                color("" + msgs(_0x4dd336), "cyan"),
                "~> from",
                gradient.teen(_0x36f3a8),
                "in",
                gradient.fruit(_0x255dff),
              );
            _0x4266a7 && (await groupManage.add(_0x1e1ded.chat, _0x255dff));
            if (_0x15ceec && _0x4266a7) {
              const _0x3ef4af = _0x36f3a8 || "dls";
              await Users.add(
                _0x1e1ded.sender,
                _0x3ef4af,
                null,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                false,
                false,
                false,
                false,
                null,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                0x0,
                null,
              )
                ["then"](() => {
                  Users.get(_0x1e1ded.sender)
                    ["then"](async (_0xd1a13f) => {
                      _0xd1a13f &&
                        _0xd1a13f.name !== _0x3ef4af &&
                        Users.update(_0x1e1ded.sender, {
                          name: _0x3ef4af,
                        }).catch((_0x417ab0) =>
                          console.log(new Error(_0x417ab0).message),
                        );
                    })
                    ["catch"]((_0x393453) => {
                      console.error(
                        "Error al obtener el usuario:",
                        new Error(_0x393453).message,
                      );
                    });
                })
                ["catch"]((_0x2bc3b7) => {
                  console.error(
                    "Error al agregar usuario:",
                    new Error(_0x2bc3b7).message,
                  );
                });
            }
            _0x15ceec &&
              config.composing &&
              (await _0x50cc0b.presenceSubscribe(_0x4edd85),
              await _0x50cc0b.sendPresenceUpdate("composing", _0x4edd85));
            if (_0x15ceec && !_0x253dc8 && config.onlyowner) return;
            for (let _0x231dcc in _0xa84895) {
              let _0x2885f9 = _0xa84895[_0x231dcc];
              if (
                _0x2885f9.cmd &&
                _0x2885f9.cmd.includes(_0x575dc2) &&
                !_0x1e1ded.isBot
              ) {
                let _0x16f6a6 =
                  _0x2885f9.cmd instanceof Array
                    ? _0x2885f9.cmd.includes(_0x575dc2)
                    : _0x2885f9.cmd instanceof String
                      ? _0x2885f9.cmd == _0x575dc2
                      : false;
                if (!_0x16f6a6) continue;
                if (
                  typeof _0x2885f9.admin != "undefined" &&
                  _0x2885f9.admin &&
                  !_0x2af1af &&
                  _0x4266a7
                ) {
                  _0x1e1ded.reply(config.MSG.notGroupAdmin);
                  continue;
                } else {
                  if (
                    typeof _0x2885f9.botAdmin != "undefined" &&
                    _0x2885f9.botAdmin &&
                    !_0x2f939a &&
                    _0x4266a7
                  ) {
                    _0x1e1ded.reply(config.MSG.botNotAdmin);
                    continue;
                  } else {
                    if (
                      typeof _0x2885f9.group != "undefined" &&
                      _0x2885f9.group &&
                      !_0x4266a7
                    ) {
                      _0x1e1ded.reply(config.MSG.groupMsg);
                      continue;
                    } else {
                      if (
                        typeof _0x2885f9.owner != "undefined" &&
                        _0x2885f9.owner &&
                        !_0x253dc8
                      ) {
                        _0x1e1ded.reply(config.MSG.owner);
                        continue;
                      } else {
                        if (
                          typeof _0x2885f9.groupMuteAllowed == "undefined" &&
                          _0x4266a7 &&
                          _0x49dbbf.mute
                        ) {
                          _0x1e1ded.reply(
                            "*🚩 El bot esta Muteado / Deshabilitado en este grupo.*",
                          );
                          continue;
                        }
                      }
                    }
                  }
                }
                (await _0x2885f9.exec(_0x1e1ded, _0x50cc0b, {
                  body: _0x4dd336,
                  prefix: _0x2b1ea1,
                  args: _0xe297c0,
                  arg: _0x1d8414,
                  cmd: _0x575dc2,
                  url: _0x4ab098,
                  flags: _0x5a791c,
                  msg: _0x2ab072,
                  plugins: _0xa84895,
                }),
                  statistics("cmd"));
                break;
              } else {
                if (
                  _0x2885f9.regex instanceof RegExp &&
                  _0x2885f9.regex.test(_0x4dd336) &&
                  !_0x1e1ded.isBot
                ) {
                  if (
                    typeof _0x2885f9.groupMuteAllowed == "undefined" &&
                    _0x4266a7 &&
                    _0x49dbbf.mute
                  ) {
                    _0x1e1ded.reply(
                      "*🚩 El bot esta Muteado / Deshabilitado en este grupo.*",
                    );
                    continue;
                  } else
                    (_0x14e709(_0x4dd336.match(_0x2885f9.regex)[0x0]),
                      await _0x2885f9.exec(_0x1e1ded, _0x50cc0b, {
                        body: _0x4dd336,
                        logEvent: _0x14e709,
                        prefix: _0x2b1ea1,
                        args: _0xe297c0,
                        cmd: _0x575dc2,
                        url: _0x4ab098,
                      }),
                      statistics("autodownload"));
                } else {
                  if (
                    _0x2885f9.startsWith &&
                    _0x4dd336.startsWith(_0x2885f9.startsWith) &&
                    !_0x1e1ded.isBot
                  ) {
                    if (
                      typeof _0x2885f9.owner != "undefined" &&
                      _0x2885f9.owner &&
                      !_0x253dc8
                    )
                      return;
                    if (
                      typeof _0x2885f9.admin != "undefined" &&
                      _0x2885f9.admin &&
                      !_0x2af1af
                    )
                      return;
                    if (
                      typeof _0x2885f9.botAdmin != "undefined" &&
                      _0x2885f9.botAdmin &&
                      !_0x2f939a
                    )
                      return;
                    if (
                      typeof _0x2885f9.group != "undefined" &&
                      _0x2885f9.group &&
                      !_0x4266a7
                    )
                      return;
                    if (
                      typeof _0x2885f9.groupMuteAllowed == "undefined" &&
                      _0x4266a7 &&
                      _0x49dbbf.mute
                    )
                      return;
                    (await _0x2885f9.exec(_0x1e1ded, _0x50cc0b, {
                      body: _0x4dd336,
                      prefix: _0x2b1ea1,
                      args: _0xe297c0,
                      arg: _0x1d8414,
                      cmd: _0x575dc2,
                      url: _0x4ab098,
                      flags: _0x5a791c,
                      msg: _0x2ab072,
                      plugins: _0xa84895,
                    }),
                      statistics("cmd"));
                  } else {
                    if (_0x2885f9.groupEvent && _0x4266a7) {
                      if (
                        typeof _0x2885f9.owner != "undefined" &&
                        _0x2885f9.owner &&
                        !_0x253dc8
                      )
                        return _0x1e1ded.reply(config.MSG.owner);
                      if (
                        typeof _0x2885f9.admin != "undefined" &&
                        _0x2885f9.admin &&
                        _0x4266a7 &&
                        !_0x2af1af
                      )
                        return _0x1e1ded.reply(config.MSG.notGroupAdmin);
                      if (
                        typeof _0x2885f9.botAdmin != "undefined" &&
                        _0x2885f9.botAdmin &&
                        _0x49dbbf.antilink &&
                        _0x4266a7 &&
                        !_0x2f939a
                      )
                        return _0x1e1ded.reply(config.MSG.botNotAdmin);
                      if (
                        typeof _0x2885f9.group != "undefined" &&
                        _0x2885f9.group &&
                        !_0x4266a7
                      )
                        return _0x1e1ded.reply(config.MSG.groupMsg);
                      if (
                        typeof _0x2885f9.groupMuteAllowed == "undefined" &&
                        _0x4266a7 &&
                        _0x49dbbf.mute
                      )
                        return;
                      await _0x2885f9.exec(_0x1e1ded, _0x50cc0b, {
                        body: _0x4dd336,
                        prefix: _0x2b1ea1,
                        args: _0xe297c0,
                        arg: _0x1d8414,
                        cmd: _0x575dc2,
                        url: _0x4ab098,
                        flags: _0x5a791c,
                        msg: _0x2ab072,
                        plugins: _0xa84895,
                        formattedTitle: _0x255dff,
                      });
                    }
                  }
                }
              }
            }
          }
        } catch (_0xc214f9) {
          console.log(
            color("[ERROR]", "red"),
            color(moment().format("DD/MM/YY HH:mm:ss"), "#A1FFCE"),
            _0xc214f9,
          );
        }
      }),
      _0x50cc0b.ws.on("CB:call", async (_0x4921dd) => {
        if (_0x4921dd.content[0x0].tag == "offer") {
          const _0x1a309e = _0x4921dd.content[0x0].attrs["call-creator"],
            {
              version: _0x2ccd6f,
              platform: _0x1b7dd1,
              notify: _0x45b14a,
              t: _0x42e973,
            } = _0x4921dd.attrs,
            _0x4dcf6a =
              "Vaya _" +
              (_0x45b14a || "usuario del bot") +
              "_ , haz llamado al bot *" +
              moment.tz("America/Lima").format("LLL") +
              "* , por lo que sera bloqueado automáticamente.\n🚩 Por favor, chatee con el propietario del bot para desbloquearlo.";
          await delay(0xbb8);
          for (
            let _0x240e49 = 0x0;
            _0x240e49 < config.owner.length;
            _0x240e49++
          ) {
            await _0x50cc0b.sendContact(
              _0x1a309e,
              config.owner[_0x240e49].split("@s.whatsapp.net")[0x0],
              "" +
                (config.owner.length < 0x1
                  ? "Owner"
                  : "Owner " + (_0x240e49 + 0x1)),
            );
          }
          (await delay(0x1b58),
            await _0x50cc0b
              .sendMessage(_0x1a309e, { text: _0x4dcf6a })
              ["then"](async () => {
                await _0x50cc0b.updateBlockStatus(_0x1a309e, "block");
              }));
        }
      }),
      _0x50cc0b.ev.on("delirius-message.participants", async (_0x3a1e18) => {
        try {
          const _0x43f5a9 = await groupManage.get(_0x3a1e18.key.remoteJid),
            _0x58214c = await _0x50cc0b.groupMetadata(_0x3a1e18.key.remoteJid),
            _0xf79d8b = await _0x50cc0b
              .profilePictureUrl(_0x3a1e18.key.remoteJid, "image")
              .catch(() => "https://telegra.ph/file/288dfd6336e8854cf144b.jpg");
          if (_0x3a1e18.messageStubType == 0x1d && _0x43f5a9.raid) {
            let _0x13f2e7 =
              "*🧃 Recientemente se ha promovido un miembro a administrador*.\n\n  *◦ Usuario :* @" +
              _0x3a1e18.messageStubParameters[0x0].split("@")[0x0] +
              "\n  ◦  *De :* @" +
              _0x3a1e18.key.participant.split("@")[0x0] +
              "\n  *◦ Grupo :* " +
              (_0x58214c.subject || "") +
              `\n\n*Powered By ${config.BOT_CONFIG.CREATOR_NAME}*`;
            _0x50cc0b.sendMessage(_0x3a1e18.key.remoteJid, {
              image: { url: _0xf79d8b },
              caption: _0x13f2e7,
              mentions: [
                _0x3a1e18.key.participant,
                _0x3a1e18.messageStubParameters[0x0],
              ],
            });
          } else {
            if (_0x3a1e18.messageStubType == 0x1e && _0x43f5a9.raid) {
              let _0x4c1efe =
                "*🍟 Recientemente se ha degradado un administrador a miembro*.\n\n  *◦ Usuario :* @" +
                _0x3a1e18.messageStubParameters[0x0].split("@")[0x0] +
                "\n  *◦  De :* @" +
                _0x3a1e18.key.participant.split("@")[0x0] +
                "\n  *◦ Grupo :* " +
                (_0x58214c.subject || "") +
                `\n\nPowered By ${config.BOT_CONFIG.CREATOR_NAME}`;
              _0x50cc0b.sendMessage(_0x3a1e18.key.remoteJid, {
                image: { url: _0xf79d8b },
                caption: _0x4c1efe,
                mentions: [
                  _0x3a1e18.key.participant,
                  _0x3a1e18.messageStubParameters[0x0],
                ],
              });
            }
          }
        } catch (_0x2861d9) {
          console.log(new Error(_0x2861d9).message);
        }
      }),
      _0x50cc0b.ev.on(
        "group-participants.update",
        async ({
          id: _0x246cd2,
          participants: _0x305ff3,
          action: _0x273477,
        }) => {
          try {
            const _0x25d2fa = await groupManage.get(_0x246cd2),
              _0x3bcd0d = await _0x50cc0b.groupMetadata(_0x246cd2);
            if (_0x305ff3[0x0] == _0x50cc0b.user.id) return;
            const _0x55c87b = await _0x50cc0b
              .profilePictureUrl(_0x305ff3[0x0], "image")
              .catch(
                (_0xc3e07a) =>
                  "https://telegra.ph/file/288dfd6336e8854cf144b.jpg",
              );
            let _0x5bdad7 = _0x25d2fa.welcome_text["replace"](
                "@user",
                "@" + jidDecode(_0x305ff3[0x0]).user,
              )["replace"]("{title}", _0x3bcd0d.subject),
              _0x3d6510 = _0x25d2fa.leave_text["replace"](
                "@user",
                "@" + jidDecode(_0x305ff3[0x0]).user,
              )["replace"]("{title}", _0x3bcd0d.subject);
            if (_0x273477 == "add" && _0x25d2fa.welcome_status)
              _0x5bdad7.includes("{foto}")
                ? _0x50cc0b.sendMessage(_0x246cd2, {
                    image: { url: _0x55c87b },
                    caption: _0x5bdad7.replace("{foto}", ""),
                    mentions: [_0x305ff3[0x0]],
                  })
                : _0x50cc0b.sendMessage(_0x246cd2, {
                    text: _0x5bdad7.replace("{foto}", ""),
                    mentions: [_0x305ff3[0x0]],
                  });
            else
              _0x273477 == "remove" &&
                _0x25d2fa.leave_status &&
                (_0x3d6510.includes("{foto}")
                  ? _0x50cc0b.sendMessage(_0x246cd2, {
                      image: { url: _0x55c87b },
                      caption: _0x3d6510.replace("{foto}", ""),
                      mentions: [_0x305ff3[0x0]],
                    })
                  : _0x50cc0b.sendMessage(_0x246cd2, {
                      text: _0x3d6510.replace("{foto}", ""),
                      mentions: [_0x305ff3[0x0]],
                    }));
          } catch (_0x23c977) {
            console.log(_0x23c977);
          }
        },
      ));
    const _0x2487ee = (_0x5e1349) => {
      if (!_0x5e1349) return _0x5e1349;
      if (/:\d+@/gi.test(_0x5e1349)) {
        const _0x583f5d = jidDecode(_0x5e1349) || {};
        return _0x583f5d.user && _0x583f5d.server
          ? _0x583f5d.user + "@" + _0x583f5d.server
          : _0x5e1349;
      }
      return _0x5e1349;
    };
    _0x50cc0b.ev.on("contacts.update", async (_0x5eb04b) => {
      try {
        for (const _0x5e03c0 of _0x5eb04b) {
          const _0x42e13f = _0x2487ee(_0x5e03c0.id);
          (await Users.all()).length > 0x1 &&
            (await Users.get(_0x42e13f)) &&
            (await Users.update(_0x42e13f, { name: _0x5e03c0.notify }));
        }
      } catch (_0x552c08) {
        console.log(new Error(_0x552c08).message);
      }
    });
  };
function run() {
  start().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
if (require.main === module) run();
