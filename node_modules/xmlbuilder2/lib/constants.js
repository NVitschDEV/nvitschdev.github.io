"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeAttributeValueLookup = exports.encodeAttributeValueRegex = exports.encodeTextValueLookup = exports.encodeTextValueRegex = exports.decodeNumberedEntityRegex = exports.decodeValueLookup = exports.decodeValueRegex = exports.entityNumberRegex = exports.nonEntityAmpersandRegex = void 0;
exports.nonEntityAmpersandRegex = /&(?![A-Za-z]+;|#\d+;)/g;
exports.entityNumberRegex = /&#(?:x([a-fA-F0-9]+)|([0-9]+));/g;
/* Regex patterns for parsing XML
 * ------------------------------
 * For the value of text and attribute nodes; all five predefined entitites, numeric character references (`&#nnnn;`)
 * and hexadecimal numeric character references (`&#xhhhh;`) are decoded (note that the `x` must be lowercase).
 * The two examples given below for the Yen character applies to all numeric character references.
 * The five predefined entities are `&amp;`, `&lt;`, `&gt;` ,`&apos;` and `&quot;`.
 *
 * | Value    | Decoded Value |
 * |----------|---------------|
 * | `&amp;`  | `&`           |
 * | `&lt;`   | `<`           |
 * | `&gt;`   | `>`           |
 * | `&apos;` | `'`           |
 * | `&quot;` | `"`           |
 * | `&#9;`   | `\t`          |
 * | `&#10;`  | `\n`          |
 * | `&#xA;`  | `\n`          |
 * | `&#13;`  | `\r`          |
 * | `&#xD;`  | `\r`          |
 * | `&#165;` | `¥` (e.g.)    |
 * | `&#xA5;` | `¥` (e.g.)    |
 */
exports.decodeValueRegex = /&(amp|lt|gt|apos|quot);/g;
exports.decodeValueLookup = {
    "amp": "&",
    "lt": "<",
    "gt": ">",
    "apos": "'",
    "quot": '"',
};
exports.decodeNumberedEntityRegex = /&#(?:x([a-fA-F0-9]+)|([0-9]+));/g;
/* Regex patterns for serializing XML
 * ----------------------------------
 * For the value of text nodes; `&`, `<` and `>` are encoded into predefined entitites and `\r` is encoded into a numeric
 * character reference (a literal CR would be normalized to LF when parsed), other characters are left as-is.
 *
 * | Value | Encoded Value |
 * |-------|---------------|
 * | `&`   | `&amp;`       |
 * | `<`   | `&lt;`        |
 * | `>`   | `&gt;`        |
 * | `\r`  | `&#13;`       |
 *
 * & is handled by the nonEntityAmpersandRegex above.
 */
exports.encodeTextValueRegex = /<|>|\r/g;
exports.encodeTextValueLookup = {
    "<": "&lt;",
    ">": "&gt;",
    "\r": "&#13;",
};
/* For the value of attribute nodes, `&`, `<`, `>` and `"` are encoded (apostrophe is not encoded since attribute values
 * are always serialized with double quotes). In additition, `\t`, `\n`and `\r` are also encoded into numeric character
 * references.
 *
 * | Value | Encoded Value |
 * |-------|---------------|
 * | `&`   | `&amp;`       |
 * | `<`   | `&lt;`        |
 * | `>`   | `&gt;`        |
 * | `"`   | `&quot;`      |
 * | `\t`  | `&#9;`        |
 * | `\n`  | `&#10;`       |
 * | `\r`  | `&#13;`       |
 *
 * & is handled by the nonEntityAmpersandRegex above.
 */
exports.encodeAttributeValueRegex = /<|>|"|\t|\n|\r/g;
exports.encodeAttributeValueLookup = {
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "\t": "&#9;",
    "\n": "&#10;",
    "\r": "&#13;",
};
//# sourceMappingURL=constants.js.map