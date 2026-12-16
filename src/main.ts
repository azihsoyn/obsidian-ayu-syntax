import { Plugin } from "obsidian";
import { ayuEditor } from "./editor.ts";
import { tokenize } from "./tokenize.ts";

/** Colors a reading view's Ayu code element in place, keeping its text. */
export function color(code: HTMLElement): void {
  const text = code.textContent ?? "";
  const parts: Node[] = [];
  let at = 0;
  for (const t of tokenize(text)) {
    if (t.from > at) parts.push(document.createTextNode(text.slice(at, t.from)));
    const span = document.createElement("span");
    span.className = `ayu-${t.kind}`;
    span.textContent = text.slice(t.from, t.to);
    parts.push(span);
    at = t.to;
  }
  if (at < text.length) parts.push(document.createTextNode(text.slice(at)));
  code.replaceChildren(...parts);
}

export default class AyuSyntax extends Plugin {
  async onload() {
    // The editor: Live Preview and source mode.
    this.registerEditorExtension(ayuEditor);
    // The reading view. A block tagged `ayu run` or `ayu fragment` has the
    // class `language-ayu` too.
    this.registerMarkdownPostProcessor((el) => {
      for (const code of Array.from(el.querySelectorAll<HTMLElement>("pre > code.language-ayu"))) {
        color(code);
      }
    });
  }
}
