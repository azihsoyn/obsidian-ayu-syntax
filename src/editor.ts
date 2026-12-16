// Colors Ayu code blocks in the editor (Live Preview and source mode), which
// draws notes with CodeMirror 6.

import { RangeSetBuilder } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  type EditorView,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";
import { isAyu, type Kind, tokenize } from "./tokenize.ts";

const marks: Record<Kind, Decoration> = {
  keyword: Decoration.mark({ class: "ayu-keyword" }),
  type: Decoration.mark({ class: "ayu-type" }),
  string: Decoration.mark({ class: "ayu-string" }),
  number: Decoration.mark({ class: "ayu-number" }),
  comment: Decoration.mark({ class: "ayu-comment" }),
  function: Decoration.mark({ class: "ayu-function" }),
  hole: Decoration.mark({ class: "ayu-hole" }),
};

/** A fence: three or more backticks or tildes, and what follows them. */
const FENCE = /^\s*(`{3,}|~{3,})(.*)$/;

/**
 * The lines of each Ayu code block, `[from, text]`, that are on the screen.
 * The whole note is read for its fences, since a block can start above the
 * screen; only the lines on it are colored.
 */
export function ayuLines(
  lines: Iterable<{ from: number; to: number; text: string }>,
  visible: readonly { from: number; to: number }[],
): [number, string][] {
  const out: [number, string][] = [];
  let open: { ch: string; len: number; ayu: boolean } | null = null;
  for (const line of lines) {
    const m = FENCE.exec(line.text);
    if (!open) {
      if (m) open = { ch: m[1][0], len: m[1].length, ayu: isAyu(m[2]) };
      continue;
    }
    if (m && m[1][0] === open.ch && m[1].length >= open.len && m[2].trim() === "") {
      open = null;
      continue;
    }
    if (open.ayu && visible.some((r) => line.to >= r.from && line.from <= r.to)) {
      out.push([line.from, line.text]);
    }
  }
  return out;
}

function* docLines(view: EditorView) {
  const doc = view.state.doc;
  for (let n = 1; n <= doc.lines; n++) yield doc.line(n);
}

function decorate(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  for (const [from, text] of ayuLines(docLines(view), view.visibleRanges)) {
    for (const t of tokenize(text)) builder.add(from + t.from, from + t.to, marks[t.kind]);
  }
  return builder.finish();
}

export const ayuEditor = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = decorate(view);
    }
    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) this.decorations = decorate(update.view);
    }
  },
  { decorations: (plugin) => plugin.decorations },
);
