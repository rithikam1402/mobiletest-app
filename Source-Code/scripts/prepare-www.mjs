import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "www");

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

fs.copyFileSync(path.join(root, "index.html"), path.join(out, "index.html"));
for (const dir of ["css", "js", "wasm"]) {
  fs.cpSync(path.join(root, dir), path.join(out, dir), { recursive: true });
}

console.log("Prepared www/ bundle for Capacitor.");
