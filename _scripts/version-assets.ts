// Add a content hash to links to the site's own assets, so caches fetch changed files.
import { walk } from "stdlib/fs";
import { dirname, join } from "stdlib/path";

const site = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR")!;
const styles = ["styles.css", "theme/nav.css", "theme/site.css"];

async function hash(path: string) {
  const digest = await crypto.subtle.digest("SHA-256", await Deno.readFile(path));
  return Array.from(new Uint8Array(digest).slice(0, 4), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Images and fonts in the CSS come first, as they change the hash of the CSS
for (const style of styles) {
  const path = join(site, style);
  let css = await Deno.readTextFile(path);
  for (const [link, file] of css.matchAll(/url\("([\w.\/-]+)(?:\?v=\w+)?"\)/g)) {
    css = css.replaceAll(link, `url("${file}?v=${await hash(join(dirname(path), file))}")`);
  }
  await Deno.writeTextFile(path, css);
}

const hashes = new Map<string, string>();
for (const asset of [...styles, "js/home.js"]) hashes.set(asset, await hash(join(site, asset)));

const links = /((?:href|src)="(?:\.{0,2}\/)*)(styles\.css|theme\/nav\.css|theme\/site\.css|js\/home\.js)(?:\?v=\w+)?"/g;
for await (const { path } of walk(site, { exts: [".html"], includeDirs: false })) {
  const html = await Deno.readTextFile(path);
  const versioned = html.replace(links, (_, prefix, asset) => `${prefix}${asset}?v=${hashes.get(asset)}"`);
  if (versioned !== html) await Deno.writeTextFile(path, versioned);
}
