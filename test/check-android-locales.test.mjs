import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "..", "scripts", "check-android-locales.mjs");
let root;

const base = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="title">Configure %1$s</string>
    <string-array name="modes"><item>Light</item><item>Dark</item></string-array>
    <plurals name="count"><item quantity="one">%d item</item><item quantity="other">%d items</item></plurals>
</resources>
`;

function writeLocale(folder, xml) {
  const dir = path.join(root, folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "strings.xml"), xml);
}

function run() {
  return execFileSync(process.execPath, [script, "--res", root], { encoding: "utf8" });
}

before(() => {
  root = mkdtempSync(path.join(tmpdir(), "android-locales-"));
  writeLocale("values", base);
  writeLocale("values-pt-rBR", `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="title">Configurar %1$s</string>
    <string-array name="modes"><item>Claro</item><item>Escuro</item></string-array>
    <plurals name="count"><item quantity="one">%d item</item><item quantity="other">%d itens</item></plurals>
</resources>
`);
  writeLocale("values-es", `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="title">Configurar %1$s</string>
    <string-array name="modes"><item>Claro</item><item>Oscuro</item></string-array>
    <plurals name="count"><item quantity="one">%d elemento</item><item quantity="other">%d elementos</item></plurals>
</resources>
`);
  writeLocale("values-zh-rCN", `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="title">配置 %1$s</string>
    <string-array name="modes"><item>浅色</item><item>深色</item></string-array>
    <plurals name="count"><item quantity="other">%d 项</item></plurals>
</resources>
`);
});

after(() => {
  rmSync(root, { recursive: true, force: true });
});

test("accepts four complete locale sets", () => {
  assert.match(run(), /^OK: 4 locales/);
});

test("rejects a missing key", () => {
  writeLocale("values-es", `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string-array name="modes"><item>Claro</item><item>Oscuro</item></string-array>
    <plurals name="count"><item quantity="one">%d elemento</item><item quantity="other">%d elementos</item></plurals>
</resources>
`);
  assert.throws(run, (error) => {
    assert.equal(error.status, 1);
    assert.match(error.stderr, /values-es: missing string title/);
    return true;
  });
});
