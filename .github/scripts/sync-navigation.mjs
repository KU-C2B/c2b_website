import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const check = process.argv.includes("--check");
const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", "*.html"],
  { cwd: root, encoding: "utf8" },
).split("\0").filter(Boolean);

const links = [
  ["index.html", "TOP"],
  ["about.html", "ABOUT"],
  ["work.html", "WORKS"],
  ["faq.html", "FAQ"],
  ["contact.html", "CONTACT"],
];
const archiveLinks = new Map([
  ["nf/2025/compilation/index.html", [["term.html", "Terms"]]],
]);

function renderNavigation(file, indent, newline) {
  const relativeRoot = posix.relative(posix.dirname(file), ".");
  const prefix = relativeRoot ? relativeRoot + "/" : "";
  // The compilation archive has its own Terms link between Works and FAQ.
  const pageLinks = [...links.slice(0, 3), ...(archiveLinks.get(file) ?? []), ...links.slice(3)];
  return [
    "<!-- 共通ナビゲーションは sync-navigation.mjs で更新 -->",
    '<nav role="navigation" aria-label="メインナビゲーション" class="main-navigation">',
    `  <a class="nav-brand" href="${prefix}index.html"><span>C.2.B project</span></a>`,
    "  <ul>",
    ...pageLinks.map(([href, label]) => `    <li><a href="${prefix}${href}"><span>${label}</span></a></li>`),
    "  </ul>",
    "</nav>",
  ].map((line) => indent + line).join(newline);
}

const navigation = /^([\t ]*)(?:<!-- 共通ナビゲーションは sync-navigation\.mjs で更新 -->\r?\n[\t ]*)?<nav\b[^>]*\bclass="main-navigation"[^>]*>[\s\S]*?<\/nav>/gm;
const outdated = [];
let count = 0;
for (const file of new Set(files)) {
  if (!existsSync(root + file)) continue;
  const html = readFileSync(root + file, "utf8");
  const newline = html.includes("\r\n") ? "\r\n" : "\n";
  const updated = html.replace(navigation, (_, indent) => {
    count++;
    return renderNavigation(file, indent, newline);
  });
  if (html === updated) continue;
  if (check) outdated.push(file);
  else writeFileSync(root + file, updated, "utf8");
}

if (outdated.length) {
  console.error("Run node .github/scripts/sync-navigation.mjs to update:");
  console.error(outdated.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`${check ? "Checked" : "Synced"} ${count} shared navigation blocks.`);
}
