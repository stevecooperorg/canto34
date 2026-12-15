// TextMate needs only string values and a fixed dictionary/array structure.
function xmlText(value) {
    if (/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u.test(value)) {
        throw new TypeError("Invalid XML character in syntax definition");
    }
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\r", "&#13;");
}
export class tmLanguage {
    /** Generate a TextMate XML property list from the lexer's token definitions. */
    static generateTmLanguageDefinition(lexer) {
        const { languageName } = lexer.options;
        const patterns = lexer.tokenTypes.map(({ name, role, regexp }) => {
            if (!regexp)
                throw new Error(`no regex for ${name}`);
            const roles = typeof role === "string" ? [role] : (role ?? []);
            const parts = new Set([...roles, name]);
            if (languageName)
                parts.add(languageName);
            const match = regexp.source.replace(/^\^/, "");
            return `      <dict>
        <key>match</key>
        <string>${xmlText(match)}</string>
        <key>name</key>
        <string>${xmlText([...parts].join("."))}</string>
      </dict>`;
        });
        return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>name</key>
    <string>${xmlText(languageName)}</string>
    <key>patterns</key>
    <array>
${patterns.join("\n")}
    </array>
  </dict>
</plist>`;
    }
}
