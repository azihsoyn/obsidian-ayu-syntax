import assert from "node:assert/strict";
import { test } from "node:test";
import { isAyu, tokenize } from "../src/tokenize.ts";

/** Each colored piece as `kind:text`. */
function pieces(code: string): string[] {
  return tokenize(code).map((t) => `${t.kind}:${code.slice(t.from, t.to)}`);
}

test("keywords, types, the declared function and numbers", () => {
  assert.deepEqual(pieces("fn find(xs: Array[Int]) -> Int\n  requires x < 10\n  = x"), [
    "keyword:fn",
    "function:find",
    "type:Array",
    "type:Int",
    "type:Int",
    "keyword:requires",
    "number:10",
  ]);
});

test("strings, comments, characters, holes and booleans", () => {
  assert.deepEqual(
    pieces('let s = t"a ${b} \\" c" // let "x"\nlet c = \'\\n\'\nlet h = ?todo\nlet ok = true\nlet v = x2'),
    [
      "keyword:let",
      'string:t"a ${b} \\" c"',
      'comment:// let "x"',
      "keyword:let",
      "string:'\\n'",
      "keyword:let",
      "hole:?todo",
      "keyword:let",
      "number:true",
      "keyword:let",
    ],
  );
});

test("a quote alone and a name ending in t stay text", () => {
  assert.deepEqual(pieces("don't print\"x\""), ['string:"x"']);
  assert.deepEqual(pieces("it's"), []);
});

test("offsets count UTF-16 units, as the editor does", () => {
  const code = 'let fish = "🐟" // 鮎';
  const [, s, c] = tokenize(code);
  assert.equal(code.slice(s.from, s.to), '"🐟"');
  assert.equal(code.slice(c.from, c.to), "// 鮎");
});

test("which code blocks are Ayu", () => {
  for (const info of ["ayu", "ayu run", " ayu fragment", "ayu error x"]) assert.ok(isAyu(info), info);
  for (const info of ["", "rust", "ayurveda", "text ayu"]) assert.ok(!isAyu(info), info);
});
