const fs = require("fs"),
  fss2 = require("fs").promises,
  path = require("path"),
  chalk = require("chalk"),
  moment = require("moment-timezone"),
  mime = require("mime-types");
moment.tz.setDefault("America/Lima").locale("es");
const { default: axios, AxiosRequestConfig } = require("axios"),
  {
    S_WHATSAPP_NET,
    getHttpStream,
    toBuffer,
  } = require("@whiskeysockets/baileys"),
  { fromBuffer } = require("file-type"),
  FormData = require("form-data"),
  { promisify } = require("util"),
  { exec } = require("child_process"),
  os = require("os");
!fs.existsSync("./temp") && fs.mkdirSync("./temp", { recursive: true });
const download = (_0x1496a8, _0x26405a, _0x2fc307 = {}) => {
    return new Promise(async (_0x1c5ded, _0x4d6237) => {
      try {
        let _0x2f43dc = await getHttpStream(_0x1496a8, _0x2fc307);
        const _0x11237f = await toBuffer(_0x2f43dc),
          _0xa40653 = await fromBuffer(_0x11237f);
        let _0x46dd17 =
          "./temp/" + new Date().getTime() + "." + (_0x26405a || _0xa40653.ext);
        fs.writeFileSync(_0x46dd17, _0x11237f.toString("binary"), "binary");
        let _0x5c2687 = {
          filepath: _0x46dd17,
          mimetype: _0xa40653.mime,
        };
        _0x1c5ded(_0x5c2687);
      } catch (_0x3f38b8) {
        console.log(_0x3f38b8);
      }
    });
  },
  parseMention = (_0x48c5a5) =>
    [..._0x48c5a5.matchAll(/@?([0-9]{5,16}|0)/g)].map(
      (_0x23cb72) => _0x23cb72[0x1] + S_WHATSAPP_NET,
    ),
  color = (_0x30f5a1, _0x15b4ef) => {
    return !_0x15b4ef
      ? chalk.green(_0x30f5a1)
      : _0x15b4ef.startsWith("#")
        ? chalk.hex(_0x15b4ef)(_0x30f5a1)
        : chalk.keyword(_0x15b4ef)(_0x30f5a1);
  };
function bgColor(_0x1b3f69, _0x89c84b) {
  return !_0x89c84b
    ? chalk.bgGreen(_0x1b3f69)
    : _0x89c84b.startsWith("#")
      ? chalk.bgHex(_0x89c84b)(_0x1b3f69)
      : chalk.bgKeyword(_0x89c84b)(_0x1b3f69);
}
const isUrl = (_0x3fe808) => {
    return new RegExp(
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)/gi,
    ).test(_0x3fe808);
  },
  msgs = (_0x1a03ce) => {
    return _0x1a03ce.length >= 0x14
      ? "" + _0x1a03ce.substring(0x0, 0x1f4)
      : "" + _0x1a03ce;
  };

async function getBuffer(_0xf1cff, _0x960b9e = {}) {
  try {
    if (fs.existsSync(_0xf1cff))
      return {
        mimetype: mime.lookup(_0xf1cff),
        buffer: fs.readFileSync(_0xf1cff),
      };
    else {
      const _0x5b07e7 = await axios.get(_0xf1cff, {
        responseType: "arraybuffer",
        ..._0x960b9e,
      });
      return {
        mimetype: _0x5b07e7.headers["content-type"],
        buffer: _0x5b07e7.data,
      };
    }
  } catch (_0x2aaab6) {
    console.log(_0x2aaab6);
  }
}
function humanFileSize(_0x4d6f27, _0x40da89 = true, _0x11d004 = 0x1) {
  const _0x2d17aa = _0x40da89 ? 0x3e8 : 0x400;
  if (Math.abs(_0x4d6f27) < _0x2d17aa) return _0x4d6f27 + " B";
  const _0x1a8980 = _0x40da89
    ? ["kB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]
    : ["KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "ZiB", "YiB"];
  let _0x1b9290 = -0x1;
  const _0x353258 = 0xa ** _0x11d004;
  do {
    ((_0x4d6f27 /= _0x2d17aa), ++_0x1b9290);
  } while (
    Math.round(Math.abs(_0x4d6f27) * _0x353258) / _0x353258 >= _0x2d17aa &&
    _0x1b9290 < _0x1a8980.length - 0x1
  );
  return _0x4d6f27.toFixed(_0x11d004) + " " + _0x1a8980[_0x1b9290];
}
async function fetchFilesize(_0x432964, _0x284da9 = {}) {
  try {
    const _0x507330 = await axios.get(_0x432964, ..._0x284da9);
    return _0x507330.headers["content-length"];
  } catch (_0x28e602) {
    throw _0x28e602;
  }
}
const Scandir = (_0x5e4677) => {
    let _0x51fddc = fs.readdirSync(_0x5e4677),
      _0x3c13fc = _0x51fddc.map((_0x25699a) => {
        let _0x20842f = path.join(_0x5e4677, _0x25699a);
        return fs.statSync(_0x20842f).isDirectory()
          ? Scandir(_0x20842f)
          : _0x20842f;
      });
    return _0x3c13fc.reduce(
      (_0x22aea1, _0x170037) => _0x22aea1.concat(_0x170037),
      [],
    );
  },
  pluginLoader = (_0x1c7ee8) => {
    let _0x4e9a8a = path.join(__dirname, _0x1c7ee8),
      _0x167d30 = (_0xa34fb9) => /\.js$/["test"](_0xa34fb9),
      _0xe1f4f = {};
    for (let _0x42071c of Scandir(_0x4e9a8a).filter(_0x167d30)) {
      const filename = path.basename(_0x42071c, ".js");
      try {
        ((_0xe1f4f[filename] = require(_0x42071c)),
          nocache(_0x42071c, (_0x4a9569) =>
            console.log(color("\x27" + _0x4a9569 + "\x27 changed!")),
          ));
      } catch (_0x49e602) {
        (console.log(_0x49e602), delete _0xe1f4f[filename]);
      }
    }
    return _0xe1f4f;
  };
function nocache(_0x27e5df, _0x45bc85 = () => {}) {
  (console.log(color("Module " + _0x27e5df + " is now Watched")),
    fs.watchFile(require.resolve(_0x27e5df), async () => {
      (await uncache(require.resolve(_0x27e5df)), _0x45bc85(_0x27e5df));
    }));
}

function uncache(_0x487377 = ".") {
  return new Promise((_0x55a158, _0x256a9c) => {
    try {
      (delete require.cache[require.resolve(_0x487377)], _0x55a158());
    } catch (_0x5335e8) {
      _0x256a9c(_0x5335e8);
    }
  });
}
function ConvertMiles(_0x2b611c) {
  const _0x47dc53 = /(\d)(?=(\d{3})+(?!\d))/g,
    _0x1410a7 = "$1.";
  let _0x4a4cef = (_0x2b611c ?? 0x0).toString().split(".");
  return (
    (_0x4a4cef[0x0] = _0x4a4cef[0x0].replace(_0x47dc53, _0x1410a7)),
    _0x4a4cef[0x1] ? _0x4a4cef.join(".") : _0x4a4cef[0x0]
  );
}
const UploadBuffer = (_0x374194) => {
    return new Promise(async (_0x56dec4, _0x1925b7) => {
      const { ext: _0x55245f, mime: _0x5e9143 } = await fromBuffer(_0x374194);
      if (_0x55245f && _0x5e9143) {
        const _0x17a28c = new FormData();
        (_0x17a28c.append("files[]", _0x374194, "file." + _0x55245f),
          _0x17a28c.append("expiry", "-1"));
        const _0xd71c11 = { ..._0x17a28c.getHeaders() };
        axios
          .post("https://qu.ax/upload.php", _0x17a28c, {
            headers: _0xd71c11,
          })
          ["then"]((_0x1a9107) => {
            const _0x29fe52 = _0x1a9107.data;
            _0x29fe52.success && _0x29fe52.files.length > 0x0
              ? _0x56dec4(_0x29fe52.files[0x0].url)
              : _0x1925b7(null);
          })
          ["catch"]((_0x2586c0) => _0x1925b7(new Error(_0x2586c0).message));
      } else _0x1925b7("Invalid buffer format");
    });
  },
  UploadQuax = (_0x1d2bcd) => {
    return new Promise(async (_0x2cfaab, _0x805bb) => {
      const { ext: _0x35064d, mime: _0x33f9b8 } = await fromBuffer(_0x1d2bcd);
      if (_0x35064d && _0x33f9b8) {
        const _0x3e22ba = new FormData();
        (_0x3e22ba.append("files[]", _0x1d2bcd, "file." + _0x35064d),
          _0x3e22ba.append("expiry", "-1"));
        const _0x2a1475 = { ..._0x3e22ba.getHeaders() };
        axios
          .post("https://qu.ax/upload.php", _0x3e22ba, {
            headers: _0x2a1475,
          })
          ["then"]((_0x48550e) => {
            const _0x3f4c0d = _0x48550e.data;
            _0x3f4c0d.success && _0x3f4c0d.files.length > 0x0
              ? _0x2cfaab(_0x3f4c0d.files[0x0])
              : _0x805bb(null);
          })
          ["catch"]((_0x4e072b) => _0x805bb(new Error(_0x4e072b).message));
      } else _0x805bb("Invalid buffer format");
    });
  };
function milesToComas(_0x5baa35) {
  const _0x2ee487 = /(\d)(?=(\d{3})+(?!\d))/g,
    _0x325492 = "$1,";
  let _0x2589f5 = (_0x5baa35 ?? 0x0).toString().split(".");
  return (
    (_0x2589f5[0x0] = _0x2589f5[0x0].replace(_0x2ee487, _0x325492)),
    _0x2589f5[0x1] ? _0x2589f5.join(".") : _0x2589f5[0x0]
  );
}
function msToTimeRPG(_0x267d3d) {
  let seconds, minutes, hours;
  ((seconds = Math.floor((_0x267d3d / 0x3e8) % 0x3c)),
    (minutes = Math.floor((_0x267d3d / (0x3e8 * 0x3c)) % 0x3c)),
    (hours = Math.floor((_0x267d3d / (0x3e8 * 0x3c * 0x3c)) % 0x18)),
    (hours = hours < 0xa ? "0" + hours : hours),
    (minutes = minutes < 0xa ? "0" + minutes : minutes),
    (seconds = seconds < 0xa ? "0" + seconds : seconds));
  var _0x493df2 = hours + (hours === 0x1 ? " hora" : " horas"),
    _0x4e27ae = minutes + (minutes === 0x1 ? " minuto" : " minutos"),
    _0xf39787 = seconds + (seconds === 0x1 ? " segundo" : " segundos"),
    _0x5cf82a = [];
  return (
    hours > 0x0 && _0x5cf82a.push(_0x493df2),
    minutes > 0x0 && _0x5cf82a.push(_0x4e27ae),
    (seconds > 0x0 || (hours === 0x0 && minutes === 0x0 && seconds === 0x0)) &&
      _0x5cf82a.push(_0xf39787),
    _0x5cf82a.join(" y ")
  );
}
const bufferUrl = async (_0x1fc3aa) =>
    (
      await axios.get(_0x1fc3aa, {
        responseType: "arraybuffer",
      })
    ).data,
  fetchData = async (_0x13f8fa) => (await axios.get(_0x13f8fa)).data,
  execute = promisify(exec),
  gifToMp4 = async (_0xd103c7, _0x397ce0 = false) => {
    const _0x36b1fd = os.tmpdir() + "/" + Math.random().toString(0x24);
    (await fss2.writeFile(_0x36b1fd + ".gif", _0xd103c7),
      await execute(
        "ffmpeg -f gif -i " +
          _0x36b1fd +
          '.gif -movflags faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" ' +
          _0x36b1fd +
          ".mp4",
      ));
    if (_0x397ce0) return _0x36b1fd + ".mp4";
    const _0x2305a3 = await fss2.readFile(_0x36b1fd + ".mp4");
    return (
      Promise.all([
        fss2.unlink(_0x36b1fd + ".gif"),
        fss2.unlink(_0x36b1fd + ".mp4"),
      ]),
      _0x2305a3
    );
  };
module.exports = {
  isUrl: isUrl,
  bgColor: bgColor,
  color: color,
  msgs: msgs,
  getBuffer: getBuffer,
  humanFileSize: humanFileSize,
  Scandir: Scandir,
  pluginLoader: pluginLoader,
  fetchFilesize: fetchFilesize,
  nocache: nocache,
  download: download,
  parseMention: parseMention,
  ConvertMiles: ConvertMiles,
  UploadBuffer: UploadBuffer,
  UploadQuax: UploadQuax,
  milesToComas: milesToComas,
  msToTimeRPG: msToTimeRPG,
  bufferUrl: bufferUrl,
  fetchData: fetchData,
  gifToMp4: gifToMp4,
};
