const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { initConfig, orbitKey } = require("../utils/orbit-config");

test("config.js conserva la clave local y da prioridad al entorno", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "alexai-config-"));
  t.after(() => fs.rmSync(root, { recursive: true }));
  fs.copyFileSync(path.resolve(__dirname, "../config.example.js"), path.join(root, "config.example.js"));
  const file = path.join(root, "config.js");
  initConfig(root);
  assert.ok(fs.existsSync(file));
  fs.writeFileSync(file, 'module.exports = { ORBITX_API_KEY: " local " };');
  initConfig(root);
  assert.equal(orbitKey(root, {}), "local");
  assert.equal(orbitKey(root, { ORBITX_API_KEY: "env" }), "env");
});
