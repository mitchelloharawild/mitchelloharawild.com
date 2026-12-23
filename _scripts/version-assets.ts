// Add a content hash to the site's own CSS and JS links, so caches fetch changed files.
import { walk } from "stdlib/fs";
import { join } from "stdlib/path";

const site = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR")!;
const assets = ["styles.css", "theme/nav.css", "theme/site.css", "js/home.js"];

const hashes = new Map<string, string>();
for (const asset of assets) {
  const digest = await crypto.subtle.digest("SHA-256", await Deno.readFile(join(site, asset)));
  hashes.set(asset, Array.from(new Uint8Array(digest).slice(0, 4), (b) => b.toString(16).padStart(2, "0")).join(""));
}

const links = /((?:href|src)="(?:\.{0,2}\/)*)(styles\.css|theme\/nav\.css|theme\/site\.css|js\/home\.js)(?:\?v=\w+)?"/g;
for await (const { path } of walk(site, { exts: [".html"], includeDirs: false })) {
  const html = await Deno.readTextFile(path);
  const versioned = html.replace(links, (_, prefix, asset) => `${prefix}${asset}?v=${hashes.get(asset)}"`);
  if (versioned !== html) await Deno.writeTextFile(path, versioned);
}
