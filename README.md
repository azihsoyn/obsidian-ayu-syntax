# Ayu syntax highlighting for Obsidian

Colors code blocks in [Ayu](https://ayu-lang.org/), a verified language for
WebAssembly, in Obsidian's editor (Live Preview and source mode) and in reading
view.

````markdown
```ayu
fn find(xs: Array[Int], target: Int) -> Int
  ensures result == -1 || (0 <= result && result < xs.len())
{
  ...
}
```
````

A block tagged `ayu run`, `ayu fragment` or `ayu error ...`, as in Ayu's own
documents, is Ayu too. The colors are your theme's own colors for code, so light and
dark themes both read.

## Install

Until it is in Obsidian's list of community plugins, copy it in by hand:

1. Build it: `npm install`, then `npm run build`.
2. Copy `main.js`, `manifest.json` and `styles.css` into
   `<your vault>/.obsidian/plugins/ayu-lang/`.
3. In Obsidian, turn it on in Settings → Community plugins.

## How it works

- `src/tokenize.ts` splits Ayu code into the pieces to color. It follows the
  highlighter of the Ayu site (`highlight_ayu` in `site/gen/src/blog.rs` of
  [azihsoyn/ayu-lang](https://github.com/azihsoyn/ayu-lang), MIT OR Apache-2.0), so
  a program looks the same in a note as on ayu-lang.org.
- `src/keywords.ts` is the compiler's list of keywords, written by
  `node scripts/keywords.mjs <path to an ayu-lang checkout>`. It reads them the way
  the Ayu site does, from the compiler's `src/lexer.rs` and `src/parser.rs`. Run it
  again when the language gains a keyword.
- `src/editor.ts` colors the editor (CodeMirror 6), and `src/main.ts` the reading
  view.
- `esbuild.config.mjs` is the build of Obsidian's
  [sample plugin](https://github.com/obsidianmd/obsidian-sample-plugin) (0BSD).

`npm test` runs the tests in `tests/`.

Ayu is pre-alpha, and its syntax will change. This plugin, like Ayu, is written by
AI agents.

## License

MIT OR Apache-2.0, as Ayu is: see `LICENSE-MIT` and `LICENSE-APACHE`.
