import { describe, it } from "node:test";
import { expect } from "./expect.js";
import { tmLanguage } from "canto34/syntax";
import { lexer } from "../dist/example.js";
import { parse } from "plist";
import { Lexer } from "canto34";

describe("the tmLanguage generator", () => {
  it("should generate a file without complaining", () => {
    const actual = tmLanguage.generateTmLanguageDefinition(lexer);
    expect(actual.length).not.toBe(0);
  });
});

it("round-trips XML text and roles without modifying the token definition", () => {
  const languageName = "A&B<test>\r🎶";
  const custom = new Lexer({ languageName });
  const role = ["entity", "tag"];
  custom.addTokenType({ name: "tag", regexp: /^<x>&/i, role });
  custom.addTokenType({ name: "word", regexp: /^[a-z]+/, role: "keyword" });
  const xml = tmLanguage.generateTmLanguageDefinition(custom);
  expect(parse(xml)).toEqual({
    name: languageName,
    patterns: [
      { name: `entity.tag.${languageName}`, match: "<x>&" },
      { name: `keyword.word.${languageName}`, match: "[a-z]+" },
    ],
  });
  expect(role).toEqual(["entity", "tag"]);
});

it("rejects characters that XML cannot represent", () => {
  const custom = new Lexer({ languageName: "\0" });
  expect(() => tmLanguage.generateTmLanguageDefinition(custom)).toThrow(
    TypeError,
  );
});
