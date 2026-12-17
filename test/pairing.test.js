const test = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizePhone,
  chooseLogin,
  pairingHandler,
} = require("../utils/pairing");

test("normaliza el número y rechaza entradas inválidas", () => {
  assert.equal(normalizePhone("+1 (202) 555-0123"), "12025550123");
  for (const input of ["", "123", "abc12025550123", "0012025550123"])
    assert.equal(normalizePhone(input), null);
});
test("solicita ocho dígitos una vez por conexión y no muestra el QR", async () => {
  let requests = 0;
  const output = [];
  const onQr = pairingHandler(
    {
      authState: { creds: {} },
      async requestPairingCode(phone, code) {
        requests++;
        assert.equal(phone, "12025550123");
        assert.match(code, /^\d{8}$/);
        return code;
      },
    },
    "12025550123",
    (s) => output.push(s),
  );
  await Promise.all([onQr("qr1"), onQr("qr2")]);
  assert.equal(requests, 1);
  assert.match(output[0], /\d{4}-\d{4}$/);
  assert.doesNotMatch(output.join(" "), /qr1|qr2|12025550123/);
});
test("conserva sesiones existentes y permite recuperar intentos incompletos", async () => {
  const linked = { me: { id: "user" }, account: {}, pairingCode: "fixture" };
  assert.equal(await chooseLogin(linked), null);
  assert.equal(linked.me.id, "user");
  const pending = { me: { id: "pending" }, pairingCode: "fixture" };
  process.argv.push("--qr");
  try {
    assert.equal(await chooseLogin(pending), null);
  } finally {
    process.argv.pop();
  }
  assert.deepEqual(pending, {});
});
test("un error permite reintentar sin imprimir información interna", async () => {
  const output = [];
  let calls = 0;
  const handler = pairingHandler(
    {
      authState: { creds: {} },
      async requestPairingCode(phone, code) {
        if (!calls++) throw Error("privado-interno");
        return code;
      },
    },
    "12025550123",
    (s) => output.push(s),
  );
  await handler("first");
  await handler("second");
  assert.equal(calls, 2);
  assert.doesNotMatch(output.join(" "), /privado-interno/);
  assert.match(output[1], /\d{4}-\d{4}$/);
});
