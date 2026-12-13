import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const registryDir = join(rootDir, "open-sse", "providers", "registry");
const indexPath = join(registryDir, "index.js");
const checkOnly = process.argv.includes("--check");

const HIDDEN = new Map([
  ["devin-cli.js", "devin-cli — hidden, spawns local agent with shell/fs access"],
  ["trae.js", "trae — hidden, no tool calling"],
  ["windsurf.js", "windsurf — hidden, no tool calling"],
]);

const files = readdirSync(registryDir)
  .filter((name) => name.endsWith(".js") && name !== "index.js")
  .sort();

const active = files.filter((name) => !HIDDEN.has(name));
const hidden = files.filter((name) => HIDDEN.has(name));

const importLines = active.map((file, position) => `import p${position} from "./${file}";`);
for (const file of hidden) {
  importLines.push(`// import h_${file.slice(0, -3).replaceAll("-", "_")} from "./${file}";`);
}

const arrayLines = active.map((file, position) => `  p${position},`);
for (const file of hidden) {
  arrayLines.push(`  // hidden: ${HIDDEN.get(file)}`);
}

const generated = [
  "// Auto-generated: static imports for all registry entries",
  ...importLines,
  "export default [",
  ...arrayLines,
  "];",
  "",
].join("\n");

if (checkOnly) {
  const current = existsSync(indexPath)
    ? readFileSync(indexPath, "utf8").replace(/\r\n/g, "\n")
    : "";
  if (current !== generated) {
    console.error("registry/index.js is out of sync; run: node scripts/generate-registry-index.mjs");
    process.exit(1);
  }
  console.log("registry/index.js is in sync");
} else {
  writeFileSync(indexPath, generated);
  console.log(`Wrote ${active.length} registry imports to open-sse/providers/registry/index.js`);
}
