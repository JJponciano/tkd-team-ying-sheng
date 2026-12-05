// Prüft, ob jeder data-i18n-Schlüssel eine englische Übersetzung hat.
// Aufruf im Projektordner:  node tools/check-i18n.mjs
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
const ctx = { window: {} };
vm.runInNewContext(readFileSync("assets/js/i18n-en.js", "utf8"), ctx);
const en = ctx.window.I18N_EN;
const used = new Set();
let missing = 0;
for (const f of readdirSync(".").filter(f => f.endsWith(".html"))) {
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) used.add(m[1]);
  for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g))
    m[1].split(",").forEach(p => used.add(p.split(":")[1].trim()));
  for (const k of [...used]) if (!(k in en)) { console.log(`FEHLT in i18n-en.js: ${k}  (${f})`); used.delete(k); missing++; }
}
const unused = Object.keys(en).filter(k => !used.has(k) && !k.startsWith("js."));
if (unused.length) console.log("Nicht verwendet:", unused.join(", "));
console.log(missing ? `${missing} fehlende Übersetzung(en)` : "Alle Schlüssel übersetzt.");
process.exit(missing ? 1 : 0);
