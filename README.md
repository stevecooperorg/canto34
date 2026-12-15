# Canto34

Canto34 is a small toolkit for writing regex-based lexers and recursive-descent
parsers. You describe the tokens, then write ordinary methods for the grammar.
It works well for domain-specific languages and has no runtime dependencies.

## Install

```sh
npm install canto34
```

Version 4 ships native ES modules targeting ES2025 and includes TypeScript
declarations. Use the same imports in JavaScript and TypeScript.

```js
import { Lexer, Parser, StandardTokenTypes } from "canto34";
```

### Migrating from v3

Replace `require()`, RequireJS and script globals with ES imports. The package
no longer ships CommonJS or AMD builds. Existing `canto34/dist/canto34` and
`canto34/src/canto34` module paths, including the syntax and matcher variants,
remain aliases with or without the `.js` extension.

| Import | Public API |
| --- | --- |
| `canto34` | `Lexer`, `Parser`, `StandardTokenTypes`, `LineTracker`, `PatternDefinitionException`, `LexerException`, `ParserException` |
| `canto34/syntax` | `tmLanguage` |
| `canto34/expect` | `expectMatchers` |

## Parse a list of name-value pairs

Define the tokens in the order you want the lexer to try them. The first
matching definition wins. Ignored tokens still advance the line and character.

```js
import { Lexer, Parser, StandardTokenTypes } from "canto34";

const lexer = new Lexer({ languageName: "nameValuePairs" });
lexer.addTokenType(StandardTokenTypes.whitespace());
lexer.addTokenType({ name: "name", regexp: /^[a-z]+/, role: ["entity", "name"] });
lexer.addTokenType(StandardTokenTypes.comma());
lexer.addTokenType(StandardTokenTypes.period());
lexer.addTokenType(StandardTokenTypes.integer());

class NameValueParser extends Parser {
  pair() {
    const name = this.match("name").content;
    const value = this.match("integer").content;
    return { name, value };
  }

  parse(input) {
    this.initialize(lexer.tokenize(input));
    const pairs = [this.pair()];
    while (!this.eof() && this.la1("comma")) {
      this.match("comma");
      pairs.push(this.pair());
    }
    this.match("period");
    this.expectEof();
    return pairs;
  }
}

const parser = new NameValueParser();
console.log(parser.parse("foo 1, bar 2."));
// [{ name: "foo", value: 1 }, { name: "bar", value: 2 }]
```

`la1` checks the next token. `match` consumes it or throws a `ParserException`.
The parser consumes the supplied array, so use `initialize([...tokens])` if you
want to keep the original tokens.

## TypeScript

The core module exports the types `Token`, `Position`, `TokenDefinition`,
`ConsumeFunction`, `ConsumeResult` and `LexerOptions`. Token content defaults to
`unknown` because one lexer can return several different kinds of values.

```ts
import type { TokenDefinition } from "canto34";

const hex = {
  name: "hex",
  regexp: /^0x[0-9a-f]+/i,
  interpret: (text) => Number.parseInt(text, 16),
} satisfies TokenDefinition<number>;
```

For a custom scanner, supply a `consume(remaining)` function. Return
`{ success: false }` to try the next definition or
`{ success: true, consumed, content }` to accept a nonempty prefix.
The optional `interpret` function takes precedence over `content`.
A zero-length match throws a `LexerException` to prevent an infinite loop.

## Browser modules

Serve [browserExample.html](browserExample.html) and the adjacent `dist`
directory over HTTP. For example, run `python3 -m http.server --bind 127.0.0.1`
in the project root and open [the example](http://127.0.0.1:8000/browserExample.html).
You can also import the compiled files directly from your own page.

```html
<script type="module">
  import { Lexer, StandardTokenTypes } from "./dist/canto34.js";

  const lexer = new Lexer();
  lexer.addTokenType(StandardTokenTypes.integer());
  console.log(lexer.tokenize("42"));
</script>
```

## TextMate syntax highlighting

Use the lexer defined above to generate a grammar for a TextMate-compatible
editor. Each token needs a `regexp`, even if lexing uses a custom consumer.
The optional `role` string or array supplies the scope prefix.

```js
import { writeFile } from "node:fs/promises";
import { tmLanguage } from "canto34/syntax";

const xml = tmLanguage.generateTmLanguageDefinition(lexer);
await writeFile("nameValuePairs.tmLanguage", xml);
```

## Testing a lexer

Register the matchers with Jest or the standalone `expect` package.

```js
import { expect } from "expect";
import { expectMatchers } from "canto34/expect";

expect.extend(expectMatchers);
const tokens = lexer.tokenize("foo 1.");
expect(tokens).toHaveTokenTypes(["name", "integer", "period"]);
expect(tokens).toHaveTokenContent(["foo", 1, "."]);
expect(tokens[0]).toBeAt(1, 1);
```

## Development

Use a current release of Node.js 22, 24 or 26. Run `npm ci`, then `npm test`
to build the library, check its public types and run the JavaScript tests
against its package exports. Run `npm run lint` and `npm audit` before submitting
changes. Commit the generated files in `dist` alongside the TypeScript source.
`npm pack` rebuilds the JavaScript and declarations before packaging.
