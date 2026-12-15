import { Lexer, Parser } from "./canto34.js";
export declare const lexer: Lexer;
declare class NameValueParser extends Parser {
    result: {
        name: string;
        value: number;
    }[];
    listOfNameValuePairs(): void;
    nameValuePair(): void;
}
export declare const parser: NameValueParser;
export {};
