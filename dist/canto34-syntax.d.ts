import type { Lexer } from "./canto34.js";
export declare class tmLanguage {
    /** Generate a TextMate XML property list from the lexer's token definitions. */
    static generateTmLanguageDefinition(lexer: Lexer): string;
}
