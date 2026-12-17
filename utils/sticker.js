const { fromBuffer } = require("file-type"),
  sharp = require("sharp"),
  ffmpeg = require("fluent-ffmpeg"),
  fs = require("fs"),
  { Image } = require("node-webpmux"),
  { Exif } = require("./exif"),
  { randomBytes } = require("crypto"),
  { isUrl, getBuffer } = require("./index"),
  {
    removeBackgroundFromImageBase64,
    removeBackgroundFromImageUrl,
    removeBackgroundFromImageFile,
  } = require("remove.bg");
let config = require("../utils/config.json");
const axios = require("../utils/http");
let cropStyle = [
  "rounded",
  "circle",
  "nobg",
  "negate",
  "pixelate",
  "greyscale",
  "grayscale",
];
const colourspace = {
  "b-w": "b-w",
  bw: "b-w",
  cmyk: "cmyk",
  srgb: "srgb",
};

let cropType = {
  rounded: new Buffer.from(
    '<svg><rect x="0" y="0" width="450" height="450" rx="50" ry="50"/></svg>',
  ),
  circle: new Buffer.from(
    '<svg height="485" width="485"><circle cx="242.5" cy="242.5" r="242.5" fill="#3a4458"/></svg>',
  ),
};
cropStyle = cropStyle.concat(Object.keys(colourspace));
class Sticker {
  constructor(_0x5cd3d1, _0x386adf, _0xd4a3f1 = undefined) {
    ((this.data = _0x5cd3d1),
      (this.packname = _0x386adf.packname),
      (this.author = _0x386adf.author),
      (this.packId = _0x386adf.packId),
      (this.categories = _0x386adf.categories),
      (this.crop = cropStyle.includes(_0xd4a3f1) ? _0xd4a3f1 : undefined));
  }
  ["processImage"] = async (_0x2430de) => {
    return (
      (_0x2430de =
        this.crop === "pixelate"
          ? await sharp(_0x2430de)
              ["resize"](0x14, null, { kernel: "nearest" })
              ["toBuffer"]()
          : _0x2430de),
      new Promise((_0x4652db, _0x3dae51) => {
        sharp(_0x2430de)
          ["negate"](this.crop === "negate")
          ["greyscale"](/gr(e|a)yscale/["test"](this.crop))
          ["resize"](0x200, 0x200, {
            fit: "contain",
            background: { r: 0x0, g: 0x0, b: 0x0, alpha: 0x0 },
          })
          ["toColourspace"](
            Object.keys(colourspace).includes(this.crop)
              ? colourspace[this.crop]
              : "srgb",
          )
          ["toFormat"]("webp")
          ["toBuffer"]()
          ["then"](_0x4652db)
          ["catch"](_0x3dae51);
      })
    );
  };
  static ["rotate"] = async (_0x22e386, _0x156983) => {
    if (!isNaN(_0x156983) && _0x156983 > 0x168) throw "max degrees is 360";
    return new Promise((_0x156c64, _0x130847) => {
      sharp(_0x22e386)
        ["flip"](_0x156983 === "flip")
        ["flop"](_0x156983 === "flop")
        ["rotate"](/fl(o|i)p/["test"](_0x156983) ? 0x0 : parseInt(_0x156983))
        ["toFormat"]("png")
        ["toBuffer"]()
        ["then"](_0x156c64)
        ["catch"](_0x130847);
    });
  };
  ["cropImage"] = (_0x19242a) => {
    return new Promise((_0x2c45aa, _0x54a099) => {
      sharp(_0x19242a)
        ["toFormat"]("webp")
        ["resize"](0x200, 0x200)
        ["composite"]([
          {
            input: cropType[this.crop],
            blend: "dest-in",
            cutout: true,
          },
        ])
        ["toBuffer"]()
        ["then"](_0x2c45aa)
        ["catch"](_0x54a099);
    });
  };
  static ["convertGif"] = (_0x440fa9) => {
    return new Promise((_0x5a6e57, _0x28d273) => {
      sharp(_0x440fa9)
        ["gif"]()
        ["toBuffer"]()
        ["then"](_0x5a6e57)
        ["catch"](_0x28d273);
    });
  };
  ["processAnimated"] = async (_0x18a37d) => {
    try {
      const _0xce8a22 =
          "./temp/video_" + randomBytes(0x3).toString("hex") + ".mp4",
        _0x49835d = "./temp/" + randomBytes(0x3).toString("hex") + ".webp";
      fs.writeFileSync(_0xce8a22, _0x18a37d.toString("binary"), "binary");
      const _0x68d690 = await new Promise((_0x146714) => {
          ffmpeg(_0xce8a22)
            ["inputOptions"](["-y", "-t", "20"])
            ["complexFilter"]([
              "scale=512:512:flags=lanczos:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1",
            ])
            ["outputOptions"]([
              "-qscale",
              "50",
              "-fs",
              "1M",
              "-vcodec",
              "libwebp",
              "-preset",
              "default",
              "-loop",
              "0",
              "-an",
              "-vsync",
              "0",
            ])
            ["format"]("webp")
            ["save"](_0x49835d)
            ["on"]("end", () => _0x146714(_0x49835d));
        }),
        _0x68ade0 = fs.readFileSync(_0x68d690);
      return (
        [_0xce8a22, _0x49835d].forEach((_0x375856) => fs.unlinkSync(_0x375856)),
        _0x68ade0
      );
    } catch (_0x4e156) {
      console.log(_0x4e156);
    }
  };
  static ["emoji"] = async (_0x5d0f56, _0x312db9 = "apple") => {
    const _0xb9dea6 = await axios.get(
        config.BASE_URL + "/tools/emoji?text=" + _0x5d0f56,
      ),
      _0x3d1bc5 = _0xb9dea6.data;
    if (_0x3d1bc5.status && _0x3d1bc5.data)
      for (const _0x31a84b in _0x3d1bc5.data) {
        if (
          _0x3d1bc5.data.hasOwnProperty(_0x31a84b) &&
          _0x31a84b.toLowerCase() === _0x312db9.toLowerCase()
        )
          return _0x3d1bc5.data[_0x31a84b];
      }
  };
  static ["emojicdn"] = async (_0x5366d3, _0x53a29f = "apple") => {
    const _0x454076 = await axios.get(
      "https://emojicdn.elk.sh/" +
        encodeURIComponent(_0x5366d3) +
        "?style=" +
        _0x53a29f,
      { responseType: "arraybuffer" },
    );
    if (_0x454076.status !== 0xc8) return "not found";
    return _0x454076.data;
  };
  static ["removeBG"] = async (_0xd09141) => {
    try {
      if ((process.env.REMOVE_BG_API_KEY || "") == "")
        throw "remove.bg api-key did not set yet";
      const _0x559d05 = (process.env.REMOVE_BG_API_KEY || "").split(","),
        _0x41aab1 = await removeBackgroundFromImageBase64({
          base64img: _0xd09141.toString("base64"),
          apiKey: _0x559d05[Math.floor(Math.random() * _0x559d05.length)],
          size: "auto",
          type: "auto",
        });
      return Buffer.from(_0x41aab1.base64img, "base64");
    } catch (_0x2de9fc) {
      throw _0x2de9fc;
    }
  };
  ["processNoBG"] = async (_0x1f2279) => {
    try {
      const _0x560a59 = await Sticker.removeBG(await this._parse(_0x1f2279));
      return this.processImage(_0x560a59);
    } catch (_0x13e71b) {
      throw _0x13e71b;
    }
  };
  static ["simpleRemoveBg"] = async (_0x18bb88) => {
    if (!Buffer.isBuffer(_0x18bb88)) throw "Not a Buffer";
    const { data: _0x171854 } = await axios.post(
      "https://sticker-api.openwa.dev/prepareWebp",
      {
        image: _0x18bb88.toString("base64"),
        stickerMetadata: { removebg: true },
      },
      { maxBodyLength: 0x1312d00, maxContentLength: 0x16e360 },
    );
    return Buffer.from(_0x171854.webpBase64, "base64");
  };
  ["cropVideo"] = async (_0x20f32e) => {
    try {
      const _0x1d5308 =
          "./temp/video_" + randomBytes(0x3).toString("hex") + ".mp4",
        _0xe1e10 = "./temp/" + randomBytes(0x3).toString("hex") + ".webp";
      fs.writeFileSync(_0x1d5308, _0x20f32e.toString("binary"), "binary");
      const _0x539f16 = await new Promise((_0x47f446) => {
          ffmpeg(_0x1d5308)
            ["inputOptions"](["-y", "-t", "20"])
            ["outputOptions"]([
              "-vcodec",
              "libwebp",
              "-vf",
              "crop=w='min(min(iw,ih),500)':h='min(min(iw,ih),500)',scale=500:500,setsar=1,fps=15",
              "-loop",
              "0",
              "-preset",
              "default",
              "-an",
              "-vsync",
              "0",
              "-s",
              "512:512",
            ])
            ["format"]("webp")
            ["save"](_0xe1e10)
            ["on"]("end", () => _0x47f446(_0xe1e10));
        }),
        _0x2a7ede = fs.readFileSync(_0x539f16);
      return (
        [_0x1d5308, _0xe1e10].forEach((_0x12f5d4) => fs.unlinkSync(_0x12f5d4)),
        _0x2a7ede
      );
    } catch (_0x44627d) {
      console.log(_0x44627d);
    }
  };
  ["_parse"] = async (_0x42f9eb = this.data) => {
    return Buffer.isBuffer(_0x42f9eb)
      ? _0x42f9eb
      : isUrl(_0x42f9eb)
        ? (await getBuffer(_0x42f9eb)).buffer
        : fs.existsSync(_0x42f9eb)
          ? fs.readFileSync(_0x42f9eb)
          : _0x42f9eb;
  };
  ["addMetadata"] = async (_0x108a1e) => {
    const _0x7395b0 = _0x108a1e || this.data,
      _0x51c8a4 = new Exif({
        packname: this.packname,
        author: this.author,
        packId: this.packId,
        categories: this.categories,
      }).create(),
      _0x2c2751 = new Image();
    return (
      await _0x2c2751.load(_0x7395b0),
      (_0x2c2751.exif = _0x51c8a4),
      await _0x2c2751.save(null)
    );
  };
  ["_getMimeType"] = async (_0x404e35) => {
    const _0xcf9a47 = await fromBuffer(_0x404e35);
    if (!_0xcf9a47) {
      if (typeof this.data === "string") return "image/svg+xml";
      throw new Error("Invalid file type");
    }
    return _0xcf9a47.mime;
  };
  ["_isAnimated"] = (_0x5d80ca) => {
    var _0x492b34 = [0x41, 0x4e, 0x49, 0x4d];
    for (var _0x3ceb2d = 0x0; _0x3ceb2d < _0x5d80ca.length; _0x3ceb2d++) {
      for (var _0x14a622 = 0x0; _0x14a622 < _0x492b34.length; _0x14a622++) {
        if (_0x5d80ca[_0x3ceb2d + _0x14a622] !== _0x492b34[_0x14a622]) break;
      }
      if (_0x14a622 === _0x492b34.length) return true;
    }
    return false;
  };
  ["build"] = async () => {
    const _0x47d337 = await this._parse(),
      _0xade8f0 = await this._getMimeType(_0x47d337),
      _0x1012b9 = _0xade8f0.includes("webp"),
      _0x1da9ab = _0xade8f0.startsWith("video"),
      _0x1c3e85 = _0x1da9ab
        ? await this.processAnimated(_0x47d337)
        : _0x1012b9
          ? _0x47d337
          : this.crop === "nobg"
            ? await this.processNoBG(_0x47d337)
            : Object.keys(cropType).includes(this.crop)
              ? await this.cropImage(_0x47d337)
              : await this.processImage(_0x47d337);
    return await this.addMetadata(_0x1c3e85);
  };
  ["toMessage"] = async () => {
    return { sticker: await this.build() };
  };
  static async ["extract"](_0x19934c) {
    const _0x4cce43 = new Image();
    await _0x4cce43.load(_0x19934c);
    const _0x5f2ff8 = _0x4cce43.exif?.["toString"]("utf-8") ?? "{}";
    return JSON.parse(
      _0x5f2ff8.substring(
        _0x5f2ff8.indexOf("{"),
        _0x5f2ff8.lastIndexOf("}") + 0x1,
      ) ?? "{}",
    );
  }
}

module.exports = { Sticker: Sticker, cropStyle: cropStyle };
