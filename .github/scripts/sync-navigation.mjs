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

function renderFooter(file, indent, newline) {
  const relativeRoot = posix.relative(posix.dirname(file), ".");
  const prefix = relativeRoot ? relativeRoot + "/" : "";
  return [
    '<footer class="site-footer">',
    '  <div class="site-footer-content">',
    `    <a href="${prefix}index.html"><img src="${prefix}images/icons/c2b_logo_black.webp" alt="C.2.B project" loading="lazy" /></a>`,
    '    <nav aria-label="フッターナビゲーション">',
    "      <ul>",
    ...links.map(([href, label]) => `        <li><a href="${prefix}${href}">${label}</a></li>`),
    "      </ul>",
    "    </nav>",
    "  </div>",
    '  <div class="site-footer-meta">',
    "    <small>@C.2.B project</small>",
    '    <div class="site-footer-social">',
    `      <a href="https://www.nicovideo.jp/user/57936866/mylist/55857234"><img src="${prefix}images/icons/niconico_logo_black.webp" alt="ニコニコ動画" width="24" height="24" loading="lazy" /></a>`,
    `      <a href="https://twitter.com/C2Bproject"><img src="${prefix}images/icons/x_logo_black.webp" alt="X" width="24" height="24" loading="lazy" /></a>`,
    "    </div>",
    "  </div>",
    "</footer>",
  ].map((line) => indent + line).join(newline);
}

const footer = /^([\t ]*)(?:<footer class="site-footer">[\s\S]*?<\/footer>|<footer>\s*<div class="copyright" id="copyright"><\/div>\s*<\/footer>)/gm;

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
  }).replace(footer, (_, indent) => renderFooter(file, indent, newline));
  if (html === updated) continue;
  if (check) outdated.push(file);
  else writeFileSync(root + file, updated, "utf8");
}

if (outdated.length) {
  console.error("Run node .github/scripts/sync-navigation.mjs to update:");
  console.error(outdated.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`${check ? "Checked" : "Synced"} ${count} shared navigation blocks and their footers.`);
}
