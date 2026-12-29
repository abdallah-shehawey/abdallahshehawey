/* Draws scenes of src/art as SVG files that move by themselves, for a README:

     npm run readme-art -- <folder> [scene…]        (all scenes when none is named)

   Each file is the scene the site shows, with its motion as CSS. It names the fonts
   "Poetsen One" and "JetBrains Mono" and leaves it to whoever uses it to embed them. */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const art = join(root, "src/art");
const [folder, ...asked] = process.argv.slice(2);
if (!folder) {
  console.error("Usage: npm run readme-art -- <folder> [scene…]");
  process.exit(1);
}
const names = asked.length ? asked : readdirSync(join(art, "scenes")).map((file) => file.replace(/\.tsx$/, ""));

const bundle = await build({
  stdin: {
    contents: `
      import { renderToStaticMarkup } from "react-dom/server";
      import { createElement } from "react";
      import { styles } from "./css-stage";
      ${names.map((name, i) => `import S${i} from "./scenes/${name}";`).join("\n")}
      export const draw = [${names.map((_, i) => `() => ({ svg: renderToStaticMarkup(createElement(S${i})), ...styles() })`).join(",")}];`,
    resolveDir: art,
    loader: "tsx",
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "css-stage",
      setup: (plugins) =>
        plugins.onResolve({ filter: /(^|\/)stage$/ }, ({ importer }) =>
          importer.endsWith("css-stage.tsx") ? undefined : { path: join(art, "css-stage.tsx") },
        ),
    },
  ],
});
const output = { exports: {} };
new Function("module", "exports", "require", bundle.outputFiles[0].text)(output, output.exports, createRequire(import.meta.url));

/* The site's colours are variables; a picture on its own needs them spelled out. */
const variables = Object.fromEntries(
  [...readFileSync(join(root, "src/index.css"), "utf8").matchAll(/--([\w-]+):\s*(\d+) (\d+)% (\d+)%;/g)].map(([, name, ...hsl]) => [name, hsl.map(Number)]),
);
const colour = ([h, s, l], alpha) => {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n) => Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(((n + h / 30) % 12) - 3, 9 - ((n + h / 30) % 12), 1))));
  const rgb = [0, 8, 4].map(channel);
  return alpha ? `rgba(${rgb.join(",")},${alpha})` : `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
const settle = (text) =>
  text
    .replace(/hsl\(var\(--([\w-]+)\)(?:\s*\/\s*([\d.]+))?\)/g, (_, name, alpha) => colour(variables[name], alpha))
    .replace(/hsl\((\d+) (\d+)% (\d+)%(?:\s*\/\s*([\d.]+))?\)/g, (_, h, s, l, alpha) => colour([+h, +s, +l], alpha))
    .replace(/(?<!scale\()-?\d+\.\d{3,}/g, (n) => String(+(+n).toFixed(2)));

const fonts =
  ".c{font-family:'JetBrains Mono',ui-monospace,'DejaVu Sans Mono',Menlo,Consolas,monospace;font-variant-ligatures:none}" +
  ".n{font-family:'Poetsen One','Noto Sans Arabic','Segoe UI',Tahoma,system-ui,sans-serif}.c,.n{white-space:pre}";

mkdirSync(folder, { recursive: true });
names.forEach((name, i) => {
  const { svg, css } = output.exports.draw[i]();
  const style = `<style>${fonts}${css.replace(/hsl\([^)]*\)[^);]*\)?/g, settle)}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>`;
  const file = settle(svg).replace(/(<svg[^>]*>)/, `$1${style}`);
  if (/NaN|undefined|Infinity|hsl\(/.test(file)) throw new Error(`${name}: something is missing in the drawing`);
  writeFileSync(join(folder, `${name}.svg`), `${file}\n`);
  console.log(`${name}.svg  ${(Buffer.byteLength(file) / 1024).toFixed(1)} KB`);
});
