/* Draws scenes of src/art as SVG files that move by themselves, for a README:

     npm run readme-art -- <folder> [scene…]        (all scenes when none is named)

   Each file is the scene the site shows, with its motion as CSS, in the README's own
   colours and font. */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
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

/* The README has a look of its own, a dark terminal with a blue accent, so the site's
   colours become the ones of assets/kit.py in the profile's repo. */
const theme = {
  foreground: "#dbe2ea",
  "muted-foreground": "#8b949e",
  border: "#2b3440",
  primary: "#58a6ff",
  accent: "#3fb950",
  background: "#0b1017",
  card: "#161b22",
  secondary: "#1b222c",
};
const others = {
  "#f5a524": "#e3b341",
  "#f4596b": "#ff6a69",
  "#2eb86f": "#3fb950",
  "#a78bfa": "#bc8cff",
  "hsl(220 15% 13%)": "#1c2430",
  "hsl(220 15% 17%)": "#1f2833",
  "hsl(150 70% 72%)": "#7ee787",
};
/* The logos keep the colours they have in assets/logos there. */
const brands = { st: ["#3cb4e6"], espressif: ["#f0463c"], raspberrypi: ["#63c54d", "#c51850"] };

const alpha = (hex, a) => (a ? `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})` : hex);
const coloured = (text) =>
  text
    .replace(/hsl\(var\(--([\w-]+)\)(?:\s*\/\s*([\d.]+))?\)/g, (_, name, a) => alpha(theme[name], a))
    .replace(/#[0-9a-f]{6}\b|hsl\(\d[^)]*\)/gi, (value) => others[value.toLowerCase()] ?? value);
const rounded = (svg) => svg.replace(/-?\d+\.\d{3,}/g, (n) => String(+(+n).toFixed(/^-?0\./.test(n) ? 4 : 2)));
const painted = (svg) =>
  svg.replace(/<g data-logo="(\w+)"[^>]*>.*?<\/g>/gs, (logo, name) => {
    const colours = [...brands[name]];
    return logo.replaceAll(`fill="${theme.primary}"`, () => `fill="${colours.shift()}"`).replaceAll(/ fill-opacity="[^"]*"| data-logo="\w+"/g, "");
  });

const fonts =
  "text{font-family:ui-monospace,'SF Mono','JetBrains Mono','Fira Code','DejaVu Sans Mono',Menlo,Consolas,monospace;font-variant-ligatures:none;white-space:pre}" +
  ".n{font-weight:600}.a{font-family:'Noto Sans Arabic','Noto Naskh Arabic','Segoe UI',Tahoma,system-ui,sans-serif}";

mkdirSync(folder, { recursive: true });
names.forEach((name, i) => {
  const { svg, css } = output.exports.draw[i]();
  const style = `<style>${fonts}${coloured(css)}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>`;
  const file = painted(coloured(rounded(svg))).replace(/(<svg[^>]*>)/, `$1${style}`);
  if (/NaN|undefined|Infinity|hsl\(/.test(file)) throw new Error(`${name}: something is missing in the drawing`);
  writeFileSync(join(folder, `${name}.svg`), `${file}\n`);
  console.log(`${name}.svg  ${(Buffer.byteLength(file) / 1024).toFixed(1)} KB`);
});
