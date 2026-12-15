import { Lexer, Parser, StandardTokenTypes } from "./canto34.js";
export const lexer = new Lexer();
lexer.addTokenType({ name: "ws", regexp: /^[ \t]+/, ignore: true });
lexer.addTokenType({
    name: "name",
    regexp: /^[a-z]+/,
    role: ["entity", "name"],
});
lexer.addTokenType(StandardTokenTypes.comma());
lexer.addTokenType(StandardTokenTypes.period());
lexer.addTokenType(StandardTokenTypes.integer());
class NameValueParser extends Parser {
    result = [];
    listOfNameValuePairs() {
        this.result = [];
        this.nameValuePair();
        while (!this.eof() && this.la1("comma")) {
            this.match("comma");
            this.nameValuePair();
        }
        this.match("period");
    }
    nameValuePair() {
        const name = this.match("name").content;
        const value = this.match("integer").content;
        if (typeof name !== "string" || typeof value !== "number") {
            throw new TypeError("Expected a name and an integer");
        }
        this.result.push({ name, value });
    }
}
export const parser = new NameValueParser();
