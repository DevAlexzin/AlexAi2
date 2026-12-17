const fs = require("node:fs");
const path = require("node:path");

function initConfig(root = path.resolve(__dirname, "..")) {
  const file = path.join(root, "config.js");
  try {
    fs.writeFileSync(file, fs.readFileSync(path.join(root, "config.example.js")), {
      flag: "wx",
      mode: 0o600,
    });
  } catch (error) {
    if (error.code !== "EEXIST") {
      console.warn("No se pudo crear config.js. Puedes usar ORBITX_API_KEY en el entorno.");
    }
  }
}

function orbitKey(root = path.resolve(__dirname, ".."), env = process.env) {
  const key = env.ORBITX_API_KEY?.trim();
  if (key) return key;
  const file = path.join(root, "config.js");
  if (!fs.existsSync(file)) return "";
  try {
    return require(file).ORBITX_API_KEY?.trim() || "";
  } catch {
    throw Error("Revisa la sintaxis de config.js y reinicia el bot.");
  }
}

if (require.main === module) initConfig();
module.exports = { initConfig, orbitKey };
