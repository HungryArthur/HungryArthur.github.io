import { mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const files = ["index.html", ...readdirSync("assets", { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name))];

for (const file of files) {
  const destination = join("dist", file);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(file, destination);
}
console.log("Built", files.length, "files");
