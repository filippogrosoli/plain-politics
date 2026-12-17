// Before any deploy: refuses a build that still holds draft text (a privacy page without its contact, a weekly set
// nobody has checked). Run after `npm run build`:  node tools/predeploy.mjs   (exits 1 and lists what to fix)
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve(import.meta.dirname, "..", "dist");
const BLOCKERS = [/\bDRAFT\b/, /to be added by the owner/i, /Contact details to be added/i];
const problems = [];
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const file = path.join(dir, name);
    if (fs.statSync(file).isDirectory()) walk(file);
    else if (/\.(html|json)$/.test(name)) {
      const text = fs.readFileSync(file, "utf8");
      for (const re of BLOCKERS) if (re.test(text)) problems.push(`${path.relative(DIST, file)}: ${re}`);
    }
  }
}
if (!fs.existsSync(DIST)) { console.error("No dist/ folder: run npm run build first."); process.exit(2); }
walk(DIST);
if (problems.length) { console.error("Not ready to deploy:\n" + problems.map((p) => "  " + p).join("\n")); process.exit(1); }
console.log("predeploy: no draft text found in dist/.");
