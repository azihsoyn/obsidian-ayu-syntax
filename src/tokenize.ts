// Splits Ayu code into the pieces to color. It follows the Ayu site's
// highlighter (`highlight_ayu` in site/gen/src/blog.rs of
// https://github.com/azihsoyn/ayu-lang, MIT OR Apache-2.0), so a program looks
// the same in a note as on ayu-lang.org.

import { KEYWORDS } from "./keywords.ts";

/** What a piece of code is, which picks its color. */
export type Kind =
  | "keyword"
  | "type" // a name that starts with a capital
  | "string" // a string or a character
  | "number" // a number, `true` or `false`
  | "comment"
  | "function" // the name a `fn` declares
  | "hole"; // a typed hole, `?name`

export interface Token {
  from: number;
  to: number;
  kind: Kind;
}

const KEYWORD_SET = new Set(KEYWORDS);

const isIdent = (c: string | undefined): boolean =>
  c !== undefined && /[\p{L}\p{N}_]/u.test(c);
const isDigit = (c: string | undefined): boolean => c !== undefined && c >= "0" && c <= "9";

/**
 * The colored pieces of `code`, in order, as offsets into it. Text between
 * them (names, operators, spaces) is left as it is. Text in `${...}` stays in
 * its string's color.
 */
export function tokenize(code: string): Token[] {
  const cs = Array.from(code);
  // Offsets are in UTF-16 units, as the editor and the DOM count them.
  const offset: number[] = [0];
  for (const c of cs) offset.push(offset[offset.length - 1] + c.length);
  const out: Token[] = [];
  const push = (start: number, end: number, kind: Kind) =>
    out.push({ from: offset[start], to: offset[end], kind });
  let i = 0;
  let afterFn = false;
  while (i < cs.length) {
    const c = cs[i];
    const next = cs[i + 1];
    const afterIdent = i > 0 && isIdent(cs[i - 1]);
    const start = i;
    if (c === "/" && next === "/") {
      while (i < cs.length && cs[i] !== "\n") i++;
      push(start, i, "comment");
    } else if (c === '"' || (c === "t" && next === '"' && !afterIdent)) {
      i += c === "t" ? 2 : 1;
      while (i < cs.length && cs[i] !== '"' && cs[i] !== "\n") i += cs[i] === "\\" ? 2 : 1;
      i = Math.min(i + 1, cs.length);
      push(start, i, "string");
    } else if (c === "'") {
      // A character, `'a'`, `'\n'` or `'\u{1F41F}'`; a quote alone is text.
      let close = -1;
      for (let j = i + 2; j < Math.min(cs.length, i + 12); j++) {
        if (cs[j] === "'") {
          close = j;
          break;
        }
      }
      if (close !== -1 && (close === i + 2 || cs[i + 1] === "\\")) {
        i = close + 1;
        push(start, i, "string");
      } else {
        i++;
      }
    } else if (isDigit(c) && !afterIdent) {
      while (i < cs.length && (isIdent(cs[i]) || (cs[i] === "." && isDigit(cs[i + 1])))) i++;
      push(start, i, "number");
    } else if (c === "?" && next !== undefined && /[a-z_]/.test(next)) {
      i++;
      while (i < cs.length && isIdent(cs[i])) i++;
      push(start, i, "hole");
    } else if (/[\p{L}_]/u.test(c)) {
      while (i < cs.length && isIdent(cs[i])) i++;
      const word = cs.slice(start, i).join("");
      let kind: Kind | null = null;
      if (word === "true" || word === "false") kind = "number";
      else if (KEYWORD_SET.has(word)) kind = "keyword";
      else if (afterFn) kind = "function";
      else if (c !== c.toLowerCase()) kind = "type";
      if (kind) push(start, i, kind);
      afterFn = word === "fn";
      continue;
    } else {
      i++;
    }
    if (!/\s/.test(c)) afterFn = false;
  }
  return out;
}

/** Whether a code block's info string (`ayu`, `ayu run`, ...) is Ayu. */
export function isAyu(info: string): boolean {
  return info.trim().split(/\s+/)[0] === "ayu";
}
