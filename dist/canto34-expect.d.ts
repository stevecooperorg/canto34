import type { Position, Token } from "./canto34.js";
export declare const expectMatchers: {
    toHaveTokenTypes(actual: readonly Pick<Token, "type">[], expected: readonly string[]): {
        message: () => string;
        pass: boolean;
    };
    toHaveTokenContent(actual: readonly Pick<Token, "content">[], expected: readonly unknown[]): {
        message: () => string;
        pass: boolean;
    };
    toBeAt(actual: Position, line: number, character: number): {
        message: () => string;
        pass: boolean;
    };
};
