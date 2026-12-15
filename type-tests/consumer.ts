import {
  Lexer,
  Parser,
  StandardTokenTypes,
  type TokenDefinition,
} from "canto34";
import { tmLanguage } from "canto34/syntax";
import { expectMatchers } from "canto34/expect";

const lexer = new Lexer({ languageName: "example" });
const digit: TokenDefinition<number> = {
  name: "digit",
  regexp: /^\d/,
  interpret: Number,
};
lexer.addTokenType(digit);
lexer.addTokenType(StandardTokenTypes.JsonString());
lexer.addTokenType({
  name: "custom",
  consume: (text) =>
    text.startsWith("!")
      ? { success: true, consumed: "!", content: true }
      : { success: false },
});

const tokens = lexer.tokenize("1");
const parser = new Parser();
parser.initialize(tokens);
expectMatchers.toBeAt(parser.match("digit"), 1, 1);
tmLanguage.generateTmLanguageDefinition(lexer).trim();

// @ts-expect-error A token needs a regular expression or a consumer.
lexer.addTokenType({ name: "empty" });
// @ts-expect-error Successful consumers must say what they consumed.
lexer.addTokenType({ name: "missing", consume: () => ({ success: true }) });
