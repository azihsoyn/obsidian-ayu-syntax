// Bundles src/main.ts into main.js, as Obsidian's sample plugin does
// (https://github.com/obsidianmd/obsidian-sample-plugin, 0BSD): Obsidian and
// CodeMirror are provided by the app, so they stay outside the bundle.
import esbuild from "esbuild";

const production = process.argv[2] === "production";

const context = await esbuild.context({
  entryPoints: ["src/main.ts"],
  bundle: true,
  external: ["obsidian", "electron", "@codemirror/*", "@lezer/*"],
  format: "cjs",
  target: "es2020",
  logLevel: "info",
  sourcemap: production ? false : "inline",
  treeShaking: true,
  outfile: "main.js",
});

if (production) {
  await context.rebuild();
  process.exit(0);
} else {
  await context.watch();
}
