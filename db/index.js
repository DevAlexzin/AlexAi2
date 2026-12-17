const sqlite3 = require("sqlite3").verbose(),
  path = require("path"),
  dbPath = process.env.BOT_DB_PATH || path.join(__dirname, "database.db"),
  db = new sqlite3.Database(dbPath);
db.serialize(() => {
  (db.run(
    "CREATE TABLE IF NOT EXISTS stats (\n            prop TEXT PRIMARY KEY,\n            count INTEGER DEFAULT 1\n        )",
  ),
    db.run(
      "CREATE TABLE IF NOT EXISTS groups (\n            id TEXT PRIMARY KEY,\n            groupName TEXT,\n            antilink INTEGER DEFAULT 0,\n            mute INTEGER DEFAULT 0,\n            leveling INTEGER DEFAULT 0,\n            viewonce INTEGER DEFAULT 0,\n            games INTEGER DEFAULT 0,\n            pokemon INTEGER DEFAULT 0,\n            extranjeros INTEGER DEFAULT 0,\n            antidelete INTEGER DEFAULT 0,\n            nsfw INTEGER DEFAULT 0,\n            raid INTEGER DEFAULT 0,\n            time INTEGER DEFAULT 0,\n            welcome_status DEFAULT 0,\n            welcome_text TEXT DEFAULT '🍟 Bienvenido/a @user al grupo: *{title}* {foto}',\n            leave_status INTEGER DEFAULT 0,\n            leave_text TEXT DEFAULT '*🧃 Adios* @user {foto}'\n        )",
    ),
    db.run(
      "CREATE TABLE IF NOT EXISTS afk (\n            jid TEXT,\n            groupId TEXT,\n            groupName TEXT,\n            timestamp INTEGER,\n            reason TEXT,\n            PRIMARY KEY (jid, groupId)\n        )",
    ),
    db.run(
      "CREATE TABLE IF NOT EXISTS config (\n            session_id TEXT,\n            removeBG TEXT,\n            musixMatch TEXT\n        )",
    ),
    db.run(
      "CREATE TABLE IF NOT EXISTS users (\n        id TEXT PRIMARY KEY,\n        name TEXT NOT NULL,\n        profile TEXT DEFAULT NULL,\n        level INTEGER DEFAULT 1,\n        balance INTEGER DEFAULT 0,\n        time TEXT DEFAULT 0,\n        now TEXT DEFAULT 0,\n        xp INTEGER DEFAULT 0,\n        banned INTEGER DEFAULT 0,\n        bloq INTEGER DEFAULT 0,\n        warning INTEGER DEFAULT 0,\n        married_boolean INTEGER DEFAULT 0,\n        married_id TEXT DEFAULT NULL,\n        mine INTEGER DEFAULT 0,\n        gold INTEGER DEFAULT 0,\n        diamonds INTEGER DEFAULT 0,\n        three INTEGER DEFAULT 0,\n        palm INTEGER DEFAULT 0,\n        pines INTEGER DEFAULT 0,\n        fish INTEGER DEFAULT 0,\n        marucha INTEGER DEFAULT 0,\n        squid INTEGER DEFAULT 0,\n        apple INTEGER DEFAULT 0,\n        orange INTEGER DEFAULT 0,\n        lemon INTEGER DEFAULT 0,\n        mine_time INTEGER DEFAULT 0,\n        fished_time INTEGER DEFAULT 0,\n        fell_time INTEGER DEFAULT 0,\n        harvest_time INTEGER DEFAULT 0,\n        bank INTEGER DEFAULT 0,\n        register INTEGER DEFAULT 0,\n        register_time TEXT DEFAULT NULL\n      )\n    ",
    ));
});
((exports.configHandler = {
  get: async () => {
    return new Promise((_0x742065, _0x1eebbd) => {
      db.get("SELECT * FROM config", [], (_0x3d77c, _0x5ee85d) => {
        if (_0x3d77c) _0x1eebbd(_0x3d77c);
        else _0x742065(_0x5ee85d || {});
      });
    });
  },
  update: async (_0x453e49, _0x18300d) => {
    return new Promise((_0x57be8e, _0x40818f) => {
      db.run(
        "UPDATE config SET " + _0x453e49 + " = ?",
        [_0x18300d],
        function (_0x2bfc52) {
          if (_0x2bfc52) _0x40818f(_0x2bfc52);
          else _0x57be8e(this.changes > 0x0);
        },
      );
    });
  },
}),
  (exports.statistics = (prop, count = 1) =>
    new Promise((resolve, reject) => {
      db.run(
        "INSERT INTO stats (prop,count) VALUES (?,?) ON CONFLICT(prop) DO UPDATE SET count=count+excluded.count",
        [prop, count],
        (err) => (err ? reject(err) : resolve(true)),
      );
    })),
  (exports.info = async (_0x2d4463) => {
    return new Promise((_0x22171a, _0x5dfc08) => {
      db.all("SELECT * FROM stats", [], (_0x1d9740, _0x56ed55) => {
        if (_0x1d9740) _0x5dfc08(_0x1d9740);
        else {
          const _0x56417b = {};
          (_0x56ed55.forEach((_0x12625a) => {
            _0x56417b[_0x12625a.prop] = _0x12625a.count;
          }),
            _0x22171a({ stats: _0x56417b }));
        }
      });
    });
  }),
  (exports.groupManage = {
    add: async (_0x3490cd, _0x45534a) => {
      return new Promise((_0x43c449, _0x5b1dda) => {
        db.run(
          "INSERT INTO groups (id, groupName) VALUES (?, ?) \n                    ON CONFLICT(id) DO NOTHING",
          [_0x3490cd, _0x45534a],
          (_0xa11842) => {
            if (_0xa11842) _0x5b1dda(_0xa11842);
            else _0x43c449(true);
          },
        );
      });
    },
    update: async (_0x4032f1, _0x50c285) => {
      return new Promise((_0x5e6705, _0x40df40) => {
        const _0x5a765a = Object.keys(_0x50c285);
        let _0x13fbba = _0x5a765a.map((_0x3c55c1) => {
          return new Promise((_0x27869b, _0x26d23e) => {
            db.run(
              "UPDATE groups SET " + _0x3c55c1 + " = ? WHERE id = ?",
              [_0x50c285[_0x3c55c1], _0x4032f1],
              (_0x52a64d) => {
                if (_0x52a64d) _0x26d23e(_0x52a64d);
                else _0x27869b(true);
              },
            );
          });
        });
        Promise.all(_0x13fbba)
          ["then"](() => _0x5e6705(true))
          ["catch"](_0x40df40);
      });
    },
    get: async (_0x5c1283) => {
      return new Promise((_0x551fa6, _0x452c93) => {
        db.get(
          "SELECT * FROM groups WHERE id = ?",
          [_0x5c1283],
          (_0x10fb0b, _0x266438) => {
            if (_0x10fb0b) _0x452c93(_0x10fb0b);
            else _0x551fa6(_0x266438 || {});
          },
        );
      });
    },
  }),
  (exports.AFK = {
    add: async (_0x239636, _0x38a37a, _0x137942, _0x5d4aa5, _0x4f2a9f) => {
      return new Promise((_0x3f82aa, _0x479116) => {
        db.run(
          "INSERT INTO afk (jid, groupId, groupName, timestamp, reason) VALUES (?, ?, ?, ?, ?)\n                    ON CONFLICT(jid, groupId) DO UPDATE SET timestamp = excluded.timestamp, reason = excluded.reason",
          [_0x239636, _0x38a37a, _0x137942, _0x5d4aa5, _0x4f2a9f],
          (_0x4cfa71) => {
            if (_0x4cfa71) _0x479116(_0x4cfa71);
            else _0x3f82aa(true);
          },
        );
      });
    },
    check: async (_0x2eb4ea, _0x426691) => {
      return new Promise((_0x3884a9, _0x319cdb) => {
        db.get(
          "SELECT 1 FROM afk WHERE jid = ? AND groupId = ?",
          [_0x2eb4ea, _0x426691],
          (_0x5184d1, _0x2a2d90) => {
            if (_0x5184d1) _0x319cdb(_0x5184d1);
            else _0x3884a9(!!_0x2a2d90);
          },
        );
      });
    },
    get: async (_0x319f27, _0x2360d7) => {
      return new Promise((_0x397d22, _0x1c22e3) => {
        db.get(
          "SELECT * FROM afk WHERE jid = ? AND groupId = ?",
          [_0x319f27, _0x2360d7],
          (_0x1eddf4, _0x147f99) => {
            if (_0x1eddf4) _0x1c22e3(_0x1eddf4);
            else _0x397d22(_0x147f99 || {});
          },
        );
      });
    },
    delete: async (_0x4d411e, _0x4cd7f3) => {
      return new Promise((_0x27801a, _0x2eb4a4) => {
        db.run(
          "DELETE FROM afk WHERE jid = ? AND groupId = ?",
          [_0x4d411e, _0x4cd7f3],
          function (_0x45e5a3) {
            if (_0x45e5a3) _0x2eb4a4(_0x45e5a3);
            else _0x27801a(this.changes > 0x0);
          },
        );
      });
    },
    getAll: async () => {
      return new Promise((_0x11c596, _0x164c81) => {
        db.all("SELECT * FROM afk", [], (_0x2c204e, _0xdafbbb) => {
          if (_0x2c204e) _0x164c81(_0x2c204e);
          else _0x11c596(_0xdafbbb || []);
        });
      });
    },
  }),
  (exports.Users = {
    add: async (
      _0x3c21ef,
      _0x27f185,
      _0x5e1b3c = null,
      _0x2f4b21 = 0x0,
      _0x3e473b = 0x0,
      _0x3dd9b5 = 0x0,
      _0x552796 = 0x0,
      _0x36a8e0 = 0x0,
      _0x3b705a = false,
      _0x2f7b21 = false,
      _0x2eadcb = false,
      _0xd4147b = false,
      _0x29361f = null,
      _0x277dd4 = 0x0,
      _0x35139c = 0x0,
      _0x11b894 = 0x0,
      _0x404cfe = 0x0,
      _0x2f76ed = 0x0,
      _0x20d1ea = 0x0,
      _0x47637e = 0x0,
      _0x12bb5c = 0x0,
      _0x45e7db = 0x0,
      _0xb9db04 = 0x0,
      _0x54d500 = 0x0,
      _0xdd8958 = 0x0,
      _0x3e3caa = 0x0,
      _0x366f6a = 0x0,
      _0x48234c = 0x0,
      _0x44f343 = 0x0,
      _0x17cd40 = 0x0,
      _0x1e3bd9 = 0x0,
      _0x1a3fee = null,
    ) => {
      return new Promise((_0x44430f, _0x479283) => {
        db.get(
          "SELECT * FROM users WHERE id = ?",
          [_0x3c21ef],
          (_0x152015, _0x5120c9) => {
            if (_0x152015) _0x479283(_0x152015);
            else
              _0x5120c9
                ? _0x44430f(false)
                : db.run(
                    "INSERT INTO users (id, name, profile, level, balance, time, now, xp, banned, bloq, warning, married_boolean, married_id, mine, gold, diamonds, three, palm, pines, fish, marucha, squid, apple, orange, lemon, mine_time, fished_time, fell_time, harvest_time, bank, register, register_time) \n               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    [
                      _0x3c21ef,
                      _0x27f185,
                      _0x5e1b3c,
                      _0x2f4b21,
                      _0x3e473b,
                      _0x3dd9b5,
                      _0x552796,
                      _0x36a8e0,
                      _0x3b705a,
                      _0x2f7b21,
                      _0x2eadcb,
                      _0xd4147b,
                      _0x29361f,
                      _0x277dd4,
                      _0x35139c,
                      _0x11b894,
                      _0x404cfe,
                      _0x2f76ed,
                      _0x20d1ea,
                      _0x47637e,
                      _0x12bb5c,
                      _0x45e7db,
                      _0xb9db04,
                      _0x54d500,
                      _0xdd8958,
                      _0x3e3caa,
                      _0x366f6a,
                      _0x48234c,
                      _0x44f343,
                      _0x17cd40,
                      _0x1e3bd9,
                      _0x1a3fee,
                    ],
                    (_0x3006cf) => {
                      if (_0x3006cf) _0x479283(_0x3006cf);
                      else _0x44430f(true);
                    },
                  );
          },
        );
      });
    },
    get: async (_0x114487) => {
      return new Promise((_0x505536, _0x512a20) => {
        db.get(
          "SELECT * FROM users WHERE id = ?",
          [_0x114487],
          (_0x343cdf, _0x3698ae) => {
            if (_0x343cdf) _0x512a20(_0x343cdf);
            else _0x505536(_0x3698ae || {});
          },
        );
      });
    },
    update: async (_0x46104e, _0x3dd5e5) => {
      return new Promise((_0x57deba, _0x197956) => {
        const _0x72fa9f = Object.keys(_0x3dd5e5);
        let _0x1ccebd = _0x72fa9f.map((_0x140974) => {
          return new Promise((_0x5e536a, _0x2945d1) => {
            const _0x442b2a =
              typeof _0x3dd5e5[_0x140974] === "boolean"
                ? _0x3dd5e5[_0x140974]
                  ? 0x1
                  : 0x0
                : _0x3dd5e5[_0x140974];
            db.run(
              "UPDATE users SET " + _0x140974 + " = ? WHERE id = ?",
              [_0x442b2a, _0x46104e],
              (_0x1a14de) => {
                if (_0x1a14de) _0x2945d1(_0x1a14de);
                else _0x5e536a(true);
              },
            );
          });
        });
        Promise.all(_0x1ccebd)
          ["then"](() => _0x57deba(true))
          ["catch"](_0x197956);
      });
    },
    delete: async (_0x1d6efa) => {
      return new Promise((_0x463daf, _0x457503) => {
        db.run(
          "DELETE FROM users WHERE id = ?",
          [_0x1d6efa],
          function (_0x3b3c53) {
            if (_0x3b3c53) _0x457503(_0x3b3c53);
            else _0x463daf(this.changes > 0x0);
          },
        );
      });
    },
    all: async () => {
      return new Promise((_0x4094f6, _0x3ffff7) => {
        db.all("SELECT * FROM users", [], (_0x522689, _0x2f4c5a) => {
          if (_0x522689) _0x3ffff7(_0x522689);
          else _0x4094f6(_0x2f4c5a || []);
        });
      });
    },
    ban: async (_0x1c60f6) => {
      return this.update(_0x1c60f6, { banned: true });
    },
    unban: async (_0x41fa13) => {
      return this.update(_0x41fa13, { banned: false });
    },
    block: async (_0x4ba5e1) => {
      return this.update(_0x4ba5e1, { bloq: true });
    },
    unblock: async (_0x4da7a8) => {
      return this.update(_0x4da7a8, { bloq: false });
    },
  }));
