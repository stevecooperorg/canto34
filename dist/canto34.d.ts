/** One-based location in the input, measured in UTF-16 code units. */
export interface Position {
    line: number;
    character: number;
}
export interface Token<T = unknown> extends Position {
    type: string;
    content: T;
}
export type ConsumeResult<T = unknown> = {
    success: false;
} | {
    success: true;
    consumed: string;
    content?: T;
};
export type ConsumeFunction<T = unknown> = (remaining: string) => ConsumeResult<T>;
/** When both are supplied, consume drives lexing and regexp drives highlighting. */
export type TokenDefinition<T = unknown> = {
    name: string;
    ignore?: boolean;
    role?: string | string[];
    interpret?: (consumed: string) => T;
} & ({
    regexp: RegExp;
    consume?: never;
} | {
    regexp?: RegExp;
    consume: ConsumeFunction<T>;
});
export interface LexerOptions {
    languageName?: string;
}
export declare class PatternDefinitionException extends Error {
}
export declare class LexerException extends Error {
}
export declare class ParserException extends Error {
}
/** Tries token definitions in registration order at each input position. */
export declare class Lexer {
    options: Required<LexerOptions>;
    tokenTypes: TokenDefinition[];
    constructor(options?: LexerOptions);
    addTokenType(tokenType: TokenDefinition): void;
    tokenize(content: string): Token[];
}
export declare class StandardTokenTypes {
    static constant(literal: string, name: string, role?: string | string[]): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static floatingPoint(): {
        name: string;
        regexp: RegExp;
        role: string[];
        interpret(content: string): number;
    };
    static integer(): {
        name: string;
        regexp: RegExp;
        role: string[];
        interpret(content: string): number;
    };
    static whitespace(): {
        name: string;
        ignore: boolean;
        regexp: RegExp;
    };
    static whitespaceWithNewlines(): {
        name: string;
        ignore: boolean;
        regexp: RegExp;
    };
    static real(): {
        name: string;
        regexp: RegExp;
        role: string[];
    };
    static comma(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static period(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static star(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static colon(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static openParen(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static closeParen(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static openBracket(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static closeBracket(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static openSquareBracket(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static closeSquareBracket(): {
        name: string;
        regexp: RegExp;
        role: string | string[];
    };
    static JsonString(): {
        name: string;
        regexp: RegExp;
        consume(remaining: string): ConsumeResult<string>;
    };
}
export declare class Parser<T extends Token = Token> {
    tokens: T[];
    /** Matching consumes tokens from the supplied array. */
    initialize(tokens: T[]): void;
    la1(tokenType: string): boolean;
    match(tokenType: string): T;
    eof(): boolean;
    expectEof(): void;
}
export declare class LineTracker implements Position {
    line: number;
    character: number;
    justSeenSlashR: boolean;
    consume(content: string): void;
}
