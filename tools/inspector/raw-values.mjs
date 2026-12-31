// Finds looks typed by hand in the kit: sizes, spacing, corners, borders, letters, motion and named colors.
import ts from 'typescript';

/** Which token answers for each style property. The first match wins. */
const HOMES = [
  [/^border\w*Radius$/, 'radius'],
  [/^(border\w*|outline)Width$/, 'line'],
  [/^(padding|margin)\w*$|^(gap|rowGap|columnGap)$/, 'space'],
  [/^(fontSize|lineHeight|letterSpacing|fontWeight)$/, 'type'],
  [/^(min|max)?(width|height)$/i, 'space or iconSize'],
  [/^(top|right|bottom|left)$/, 'space'],
  [/^scale[XY]?$/, 'press'],
  [/^boxShadow$/, 'shadow or line'],
  [/^duration$/, null],
];
const COLOR_PROP = /color$/i;
const PAINT_ATTRIBUTE = /^(fill|stroke)$|color$/i;
/** The colors that CSS and React Native know by name. */
const NAMED = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral
    cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange
    darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey
    dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo
    ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink
    lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine
    mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose
    moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff
    peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue
    slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`.split(/\s+/),
);
const PX = /(?<![\d.])(?!0+(?:\.0+)?px)\d*\.?\d+px/;

/** The numbers and words that end up as the value. Skips what only decides or multiplies: conditions, indexes, ratios and nested code. */
function valuesIn(node, out = []) {
  if (ts.isObjectLiteralExpression(node) || ts.isFunctionLike(node)) return out;
  if (ts.isConditionalExpression(node)) return valuesIn(node.whenFalse, valuesIn(node.whenTrue, out));
  if (ts.isElementAccessExpression(node)) return out;
  if (ts.isBinaryExpression(node)) {
    const op = node.operatorToken.kind;
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) return valuesIn(node.right, out);
    if (op >= ts.SyntaxKind.LessThanToken && op <= ts.SyntaxKind.ExclamationEqualsEqualsToken) return out;
    // space.xl * 2 is still a token. 8 * 2 is not.
    const scales = op === ts.SyntaxKind.AsteriskToken || op === ts.SyntaxKind.SlashToken;
    if (scales && !(ts.isNumericLiteral(node.left) && ts.isNumericLiteral(node.right))) {
      for (const side of [node.left, node.right]) if (!ts.isNumericLiteral(side)) valuesIn(side, out);
      return out;
    }
  }
  if (ts.isNumericLiteral(node) || ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) out.push(node);
  else ts.forEachChild(node, (child) => void valuesIn(child, out));
  return out;
}
const isNumber = (n, prop) => {
  if (ts.isNumericLiteral(n)) return Number(n.text) !== 0 && !(/^scale/.test(prop) && Number(n.text) === 1);
  return PX.test(n.text) || (prop === 'fontWeight' && n.text !== '');
};

/** What one node of the syntax tree types by hand: [{ rule, node, message }]. styles is false where styles cannot be written, so only component props count. */
export function rawValuesOf(node, styles) {
  let prop, value, attribute = false;
  if (ts.isJsxAttribute(node) && node.initializer) {
    [prop, value, attribute] = [node.name.getText(), ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer, true];
  } else if (styles && ts.isPropertyAssignment(node) && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name))) {
    [prop, value] = [node.name.text, node.initializer];
  } else if (styles && ts.isBindingElement(node) && node.initializer && ts.isIdentifier(node.name)) {
    [prop, value] = [node.name.text, node.initializer];
  }
  if (!value) return [];

  if (attribute ? PAINT_ATTRIBUTE.test(prop) : COLOR_PROP.test(prop)) {
    // #hex and rgb() already have their own check.
    return valuesIn(value)
      .filter((n) => ts.isStringLiteralLike(n) && NAMED.has(n.text.toLowerCase()))
      .map((n) => ({ rule: 'no-raw-color', node: n, message: `Hardcoded color "${n.text}". Colors live in packages/tokens.` }));
  }
  const home = HOMES.find(([match]) => match.test(prop)) ?? (prop === 'size' && (attribute || ts.isBindingElement(node)) ? [null, 'iconSize'] : null);
  if (!home) return [];
  const fix = home[1] ? `Use ${home[1]} from @lab/tokens. Only this component has it? Name it in a constant.` : 'Name it in a constant.';
  return valuesIn(value)
    .filter((n) => isNumber(n, prop))
    .map((n) => ({ rule: 'no-raw-size', node: n, message: `${prop} "${n.text.trim()}" is typed by hand. ${fix}` }));
}
