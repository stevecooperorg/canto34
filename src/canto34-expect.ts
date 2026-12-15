import type { Position, Token } from "./canto34.js";

const pass = (message: string) => ({
  message: () => message,
  pass: true,
});

const fail = (message: string) => ({
  message: () => message,
  pass: false,
});

export const expectMatchers = {
  toHaveTokenTypes(
    actual: readonly Pick<Token, "type">[],
    expected: readonly string[],
  ) {
    const actualLength = actual.length;
    const expectedLength = expected.length;

    if (actualLength !== expectedLength) {
      return fail(
        `Expected ${expectedLength} tokens but found ${actualLength}`,
      );
    }

    for (let i = 0; i < actualLength; i++) {
      const actualType = actual[i].type;
      const expectedType = expected[i];
      if (actualType !== expectedType) {
        return fail(
          `Expected token type '${expectedType}' but found '${actualType}' at index ${i}`,
        );
      }
    }

    return pass("");
  },
  toHaveTokenContent(
    actual: readonly Pick<Token, "content">[],
    expected: readonly unknown[],
  ) {
    const actualLength = actual.length;
    const expectedLength = expected.length;

    if (actualLength !== expectedLength) {
      return fail(
        `Expected ${expectedLength} tokens but found ${actualLength}`,
      );
    }

    for (let i = 0; i < actualLength; i++) {
      const actualContent = actual[i].content;
      const expectedContent = expected[i];

      if (actualContent !== expectedContent) {
        return fail(
          `Expected token content '${expectedContent}' but found '${actualContent}' at index${i}`,
        );
      }
    }

    return pass("");
  },
  toBeAt(actual: Position, line: number, character: number) {
    const actualLine = actual.line;
    const actualCharacter = actual.character;
    if (actualLine !== line) {
      return fail(`Expected line to be ${line} but it was ${actualLine}`);
    }

    if (actualCharacter !== character) {
      return fail(
        `Expected character to be ${character}  but it was ${actualCharacter}`,
      );
    }

    return pass("");
  },
};
