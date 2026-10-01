import { cpSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { resolve, relative } from "node:path";
const target = resolve("dist");
if (relative(process.cwd(), target) !== "dist") throw new Error("Invalid build output path");
rmSync(target, { recursive: true, force: true });
mkdirSync("dist/server", { recursive: true });
cpSync(".output/server", "dist/server", { recursive: true });
cpSync(".output/public", "dist/client", { recursive: true });
writeFileSync("dist/server/index.js", 'export { default } from "./index.mjs";\n');
