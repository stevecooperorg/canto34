export class PatternDefinitionException extends Error {
}
export class LexerException extends Error {
}
export class ParserException extends Error {
}
/** Tries token definitions in registration order at each input position. */
export class Lexer {
    options;
    tokenTypes = [];
    constructor(options = {}) {
        this.options = { languageName: "unnamedlanguage", ...options };
    }
    addTokenType(tokenType) {
        if (!tokenType.name) {
            throw new PatternDefinitionException("Token types must have a 'name' property");
        }
        if (!tokenType.regexp && !tokenType.consume) {
            throw new PatternDefinitionException("Token types must have a 'regexp' property or a 'consume' function");
        }
        if (tokenType.regexp && !(tokenType.regexp instanceof RegExp)) {
            throw new PatternDefinitionException("Token types 'regexp' property must be an instance of RegExp");
        }
        if (tokenType.consume && typeof tokenType.consume !== "function") {
            throw new PatternDefinitionException("Token types 'consume' property must be a function");
        }
        if (tokenType.interpret && typeof tokenType.interpret !== "function") {
            throw new PatternDefinitionException("Token types 'interpret' property must be a function");
        }
        this.tokenTypes.push(tokenType);
    }
    tokenize(content) {
        if (content === undefined) {
            throw new LexerException("No content provided");
        }
        if (this.tokenTypes.length === 0) {
            throw new LexerException("No token types defined");
        }
        const result = [];
        const tracker = new LineTracker();
        let remaining = content;
        scan: while (remaining.length > 0) {
            for (const definition of this.tokenTypes) {
                let consumed;
                let value;
                if (definition.consume) {
                    const match = definition.consume(remaining);
                    if (!match.success)
                        continue;
                    consumed = match.consumed;
                    if (!remaining.startsWith(consumed)) {
                        throw new LexerException(`The consume function for ${definition.name} failed to return the start of the remaining content at ${tracker.line}.${tracker.character} and instead returned ${consumed}`);
                    }
                    value = match.content;
                }
                else {
                    const match = definition.regexp.exec(remaining);
                    if (match?.index !== 0)
                        continue;
                    consumed = match[0];
                }
                if (!consumed.length) {
                    throw new LexerException(`Token ${definition.name} consumed no input at ${tracker.line}.${tracker.character}`);
                }
                const tokenContent = definition.interpret
                    ? definition.interpret(consumed)
                    : (value ?? consumed);
                if (!definition.ignore) {
                    result.push({
                        content: tokenContent,
                        type: definition.name,
                        line: tracker.line,
                        character: tracker.character,
                    });
                }
                remaining = remaining.slice(consumed.length);
                tracker.consume(consumed);
                continue scan;
            }
            const userPartOfString = remaining.slice(0, 15);
            const visibleUserPartOfString = userPartOfString
                .replace("\r", "\\r")
                .replace("\t", "\\t")
                .replace("\n", "\\n");
            throw new LexerException(`No viable alternative at ${tracker.line}.${tracker.character}: '${visibleUserPartOfString}...'`);
        }
        return result;
    }
}
function escapeRegExp(string) {
    return string.replace(/([.*+?^=!:${}()|[\]/\\])/g, "\\$1");
}
export class StandardTokenTypes {
    static constant(literal, name, role) {
        role = role || ["keyword"];
        return {
            name,
            regexp: new RegExp(`^${escapeRegExp(literal)}`),
            role,
        };
    }
    static floatingPoint() {
        return {
            name: "floating point",
            regexp: /(^-?\d*\.\d+)/,
            role: ["constant", "numeric"],
            interpret(content) {
                return parseFloat(content);
            },
        };
    }
    static integer() {
        return {
            name: "integer",
            regexp: /^-?\d+/,
            role: ["constant", "numeric"],
            interpret(content) {
                return parseInt(content);
            },
        };
    }
    static whitespace() {
        return {
            name: "whitespace",
            ignore: true,
            regexp: /^[ \t]+/,
        };
    }
    static whitespaceWithNewlines() {
        return {
            name: "whitespace",
            ignore: true,
            regexp: /^[ \t\r\n]+/,
        };
    }
    static real() {
        return {
            name: "real number",
            regexp: /^X/,
            role: ["constant", "numeric"],
        };
    }
    static comma() {
        return this.constant(",", "comma", ["punctuation"]);
    }
    static period() {
        return this.constant(".", "period", ["punctuation"]);
    }
    static star() {
        return this.constant("*", "star", ["punctuation"]);
    }
    static colon() {
        return this.constant(":", "colon", ["punctuation"]);
    }
    static openParen() {
        return this.constant("(", "open paren", ["punctuation"]);
    }
    static closeParen() {
        return this.constant(")", "close paren", ["punctuation"]);
    }
    static openBracket() {
        return this.constant("{", "open bracket", ["punctuation"]);
    }
    static closeBracket() {
        return this.constant("}", "close bracket", ["punctuation"]);
    }
    static openSquareBracket() {
        return this.constant("[", "open square bracket", ["punctuation"]);
    }
    static closeSquareBracket() {
        return this.constant("]", "close square bracket", ["punctuation"]);
    }
    static JsonString() {
        return {
            name: "string",
            regexp: /"(?:[^"\\]|\\.)*"/,
            consume(remaining) {
                const fail = { success: false };
                if (!remaining.startsWith('"')) {
                    return fail;
                }
                let content = "";
                let pos = 1;
                let finished = false;
                do {
                    if (pos >= remaining.length) {
                        return fail;
                    }
                    const ch = remaining[pos];
                    pos += 1;
                    switch (ch) {
                        case '"':
                            finished = true;
                            break;
                        case "\\":
                            const ch2 = remaining[pos];
                            pos += 1;
                            switch (ch2) {
                                case '"':
                                    return fail;
                                case "t":
                                    content += "\t";
                                    break;
                                case "r":
                                    content += "\r";
                                    break;
                                case "n":
                                    content += "\n";
                                    break;
                                case "u":
                                    const unicodeDigits = remaining.slice(pos, pos + 4);
                                    if (unicodeDigits.length !== 4 ||
                                        !/\d{4}/.test(unicodeDigits)) {
                                        content += "\\u";
                                    }
                                    else {
                                        pos += 4;
                                        const codePoint = parseInt(unicodeDigits, 10);
                                        const codePointString = String.fromCharCode(codePoint);
                                        content += codePointString;
                                    }
                                    break;
                                default:
                                    // something like \q, which doesn't mean anything
                                    return fail;
                            }
                            break;
                        default:
                            content += ch;
                            break;
                    }
                } while (!finished);
                const consumed = remaining.substring(0, pos);
                return {
                    success: true,
                    consumed,
                    content,
                };
            },
        };
    }
}
export class Parser {
    tokens = [];
    /** Matching consumes tokens from the supplied array. */
    initialize(tokens) {
        if (!tokens) {
            throw new ParserException("No tokens provided to the parser");
        }
        if (!Array.isArray(tokens)) {
            throw new ParserException("A non-array was provided to the parser instead of a token array");
        }
        this.tokens = tokens;
    }
    la1(tokenType) {
        if (this.eof()) {
            throw new ParserException("No tokens available");
        }
        return this.tokens[0].type === tokenType;
    }
    match(tokenType) {
        if (this.eof()) {
            throw new ParserException(`Expected ${tokenType} but found EOF`);
        }
        if (!this.la1(tokenType)) {
            throw new ParserException(`Expected ${tokenType} but found ${this.tokens[0].type} at l${this.tokens[0].line}.${this.tokens[0].character}`);
        }
        return this.tokens.shift();
    }
    eof() {
        return this.tokens.length === 0;
    }
    expectEof() {
        if (!this.eof()) {
            throw new ParserException(`Expected EOF but found ${this.tokens[0].type} at l${this.tokens[0].line}.${this.tokens[0].character}`);
        }
    }
}
export class LineTracker {
    line = 1;
    character = 1;
    justSeenSlashR = false;
    consume(content) {
        for (let i = 0, len = content.length; i < len; i++) {
            if (content[i] === "\r") {
                this.line += 1;
                this.character = 1;
                this.justSeenSlashR = true;
            }
            else if (content[i] === "\n") {
                if (!this.justSeenSlashR) {
                    this.line += 1;
                }
                this.character = 1;
                this.justSeenSlashR = false;
            }
            else {
                this.character += 1;
                this.justSeenSlashR = false;
            }
        }
    }
}
