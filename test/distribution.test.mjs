import assert from "node:assert/strict";
import { test } from "node:test";
import * as core from "canto34";
import { tmLanguage } from "canto34/syntax";
import { expectMatchers } from "canto34/expect";

test("legacy module paths share the public ES module instances", async () => {
  for (const prefix of ["src", "dist"]) {
    for (const extension of ["", ".js"]) {
      const base = `canto34/${prefix}/canto34`;
      assert.equal(await import(base + extension), core);
      assert.equal(
        (await import(base + "-syntax" + extension)).tmLanguage,
        tmLanguage,
      );
      assert.equal(
        (await import(base + "-expect" + extension)).expectMatchers,
        expectMatchers,
      );
    }
  }
});

test("a match must consume input before the lexer can advance", () => {
  for (const pattern of [
    { regexp: /^/ },
    { consume: () => ({ success: true, consumed: "" }) },
  ]) {
    const lexer = new core.Lexer();
    lexer.addTokenType({ name: "empty", ...pattern });
    assert.throws(() => lexer.tokenize("abc"), core.LexerException);
  }
});
