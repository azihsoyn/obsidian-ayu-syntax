import assert from "node:assert/strict";
import { test } from "node:test";
import { ayuLines } from "../src/editor.ts";

/** A note's lines as the editor gives them. */
function lines(note: string) {
  const out: { from: number; to: number; text: string }[] = [];
  let from = 0;
  for (const text of note.split("\n")) {
    out.push({ from, to: from + text.length, text });
    from += text.length + 1;
  }
  return out;
}

const everything = [{ from: 0, to: Number.MAX_SAFE_INTEGER }];

test("only the lines inside Ayu blocks are colored", () => {
  const note = [
    "# Notes",
    "```ayu run",
    "fn a() {}",
    "```",
    "```rust",
    "fn b() {}",
    "```",
    "~~~~ayu",
    "fn c() {}",
    "~~~",
    "still c",
    "~~~~",
    "after",
  ].join("\n");
  assert.deepEqual(
    ayuLines(lines(note), everything).map(([, text]) => text),
    ["fn a() {}", "fn c() {}", "~~~", "still c"],
  );
});

test("a block that starts above the screen is still colored on it", () => {
  const note = "```ayu\nlet a = 1\nlet b = 2\n```";
  const ls = lines(note);
  const screen = [{ from: ls[2].from, to: ls[3].to }];
  assert.deepEqual(
    ayuLines(ls, screen).map(([from, text]) => [from, text]),
    [[ls[2].from, "let b = 2"]],
  );
});

test("an unclosed block runs to the end of the note", () => {
  assert.deepEqual(
    ayuLines(lines("```ayu\nlet a = 1"), everything).map(([, text]) => text),
    ["let a = 1"],
  );
});
