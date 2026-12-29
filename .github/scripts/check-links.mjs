import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const rootPath = fileURLToPath(new URL("../../", import.meta.url));
const paths = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
  { cwd: rootPath, encoding: "utf8" },
)
  .split("\0")
  .filter((path) => path && existsSync(rootPath + path));

const files = new Set(paths);
const htmlIds = new Map();
const references = [];
const errors = [];
const sites = [
  { name: "Cloudflare Workers", origin: "https://c2b-website.c2bpro.workers.dev", prefix: "" },
  { name: "GitHub Pages", origin: "https://ku-c2b.github.io", prefix: "/c2b_website" },
];

function lineAt(source, offset) {
  return source.slice(0, offset).split("\n").length;
}

function decodeHtmlAttribute(value) {
  return value.replace(/&(?:amp|quot|apos|lt|gt);/g, (entity) => ({
    "&amp;": "&", "&quot;": '"', "&apos;": "'", "&lt;": "<", "&gt;": ">",
  })[entity]);
}

function readHtml(path, source) {
  const ids = new Set();
  const targets = new Set();
  // Skip comments and the contents of raw-text elements while inspecting their opening tags.
  const tags = /<!--[\s\S]*?-->|<([a-z][\w:-]*)\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>/gi;
  for (let match; (match = tags.exec(source)); ) {
    if (!match[1]) continue;
    const tag = match[1].toLowerCase();
    const attributes = new Map();
    for (const attribute of match[2].matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/g)) {
      const [, name, doubleQuoted, singleQuoted, unquoted] = attribute;
      attributes.set(name.toLowerCase(), decodeHtmlAttribute(doubleQuoted ?? singleQuoted ?? unquoted));
    }

    const line = lineAt(source, match.index);
    const id = attributes.get("id");
    if (id) {
      if (ids.has(id)) errors.push([path, line, "duplicate id", id]);
      ids.add(id);
      targets.add(id);
    }
    if (tag === "a" && attributes.get("name")) targets.add(attributes.get("name"));

    for (const name of ["href", "src", "poster"]) {
      const value = attributes.get(name)?.trim();
      if (value) references.push({ path, line, value, checkFragment: tag === "a" && name === "href" });
    }

    const property = attributes.get("property") ?? attributes.get("name");
    const content = attributes.get("content")?.trim();
    if (tag === "meta" && ["og:image", "og:url", "twitter:image"].includes(property) && content) {
      references.push({ path, line, value: content });
    }

    if (["script", "style", "textarea", "title"].includes(tag)) {
      const closeTag = new RegExp("</" + tag + "\\s*>", "gi");
      closeTag.lastIndex = tags.lastIndex;
      const close = closeTag.exec(source);
      if (tag === "style") {
        readCss(path, source.slice(tags.lastIndex, close?.index), lineAt(source, tags.lastIndex) - 1);
      }
      tags.lastIndex = close ? closeTag.lastIndex : source.length;
    }
  }
  htmlIds.set(path, targets);
}

function readCss(path, source, lineOffset = 0) {
  const tokens = /\/\*[\s\S]*?\*\/|url\(\s*(?:"([^"]*)"|'([^']*)'|([^"'\s)]+))\s*\)/gi;
  for (const match of source.matchAll(tokens)) {
    const value = match[1] ?? match[2] ?? match[3];
    if (value && !value.startsWith("#")) {
      references.push({ path, line: lineAt(source, match.index) + lineOffset, value });
    }
  }
}

function checkReference(site, reference) {
  const { path, line, value, checkFragment } = reference;
  const page = path.split("/").map(encodeURIComponent).join("/");
  let destination;
  try {
    destination = new URL(value, site.origin + site.prefix + "/" + page);
  } catch {
    errors.push([path, line, site.name + " invalid URL", value]);
    return;
  }

  if (destination.origin !== site.origin) return;
  if (destination.pathname !== site.prefix && !destination.pathname.startsWith(site.prefix + "/")) {
    errors.push([path, line, site.name + " URL is outside the site", value]);
    return;
  }

  try {
    const target = decodeURIComponent(destination.pathname.slice(site.prefix.length)).replace(/^\//, "");
    const index = target && !target.endsWith("/") ? target + "/index.html" : target + "index.html";
    const file = files.has(target) ? target : index;
    if (!files.has(file)) {
      errors.push([path, line, site.name + " file not found (paths are case-sensitive)", value]);
    } else if (checkFragment && destination.hash && htmlIds.has(file)) {
      const id = decodeURIComponent(destination.hash.slice(1));
      if (!htmlIds.get(file).has(id)) errors.push([path, line, site.name + " anchor not found", value]);
    }
  } catch {
    errors.push([path, line, site.name + " invalid URL encoding", value]);
  }
}

let cssCount = 0;
for (const path of files) {
  if (path.endsWith(".html")) readHtml(path, readFileSync(rootPath + path, "utf8"));
  if (path.endsWith(".css")) {
    readCss(path, readFileSync(rootPath + path, "utf8"));
    cssCount += 1;
  }
}

for (const site of sites) {
  for (const reference of references) checkReference(site, reference);
}
for (const [path, line, message, value] of errors) {
  console.error(JSON.stringify(path) + ":" + line + ": " + message + " " + JSON.stringify(value));
}

console.log("Checked " + htmlIds.size + " HTML files, " + cssCount + " CSS files and " + references.length + " references (" + errors.length + " errors).");
if (errors.length) process.exitCode = 1;
