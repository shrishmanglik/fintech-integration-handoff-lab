import fs from "node:fs";
import path from "node:path";

const excluded = new Set([
  ".git",
  ".next",
  "coverage",
  "node_modules",
  "output",
  "playwright-report",
  "test-results",
]);
const patterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/,
  /\brk_(?:live|test)_[A-Za-z0-9]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\b(?:password|secret|token)\s*[:=]\s*["'][^"']{12,}["']/i,
];
const textExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".sql",
  ".ts",
  ".tsx",
  ".yaml",
  ".yml",
]);
const matches = [];
let scannedFiles = 0;

function visit(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(fullPath);
      continue;
    }
    if (!textExtensions.has(path.extname(entry.name))) continue;
    scannedFiles += 1;
    const contents = fs.readFileSync(fullPath, "utf8");
    contents.split(/\r?\n/).forEach((line, index) => {
      if (patterns.some((pattern) => pattern.test(line))) {
        matches.push({
          file: path.relative(process.cwd(), fullPath),
          line: index + 1,
        });
      }
    });
  }
}

visit(process.cwd());
if (matches.length > 0) {
  process.stderr.write(`${JSON.stringify({ scannedFiles, matches })}\n`);
  process.exit(1);
}
process.stdout.write(
  `${JSON.stringify({ scannedFiles, matches: 0, result: "PASS" })}\n`,
);
