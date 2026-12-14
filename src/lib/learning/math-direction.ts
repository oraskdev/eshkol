// Keep a complete mathematical expression in reading order inside a Hebrew sentence.
export function isolateMath(text: string) {
  // Read an ordered list from left to right as a single unit, including in the
  // printable. Require spaces after commas so thousands separators stay intact.
  // Match equations before arithmetic so a numeric fragment cannot split
  // the parentheses or move the minus sign to the other side of x.
  return text.replace(/(?<![\p{L}\d])(?=[\d()x +−=]{0,64}x)[\d(x][\d()x +−]{0,64}=[ ]*[\d(x](?:[\d()x +−]{0,64}[\dx)])?(?![\p{L}\d])|(?<![\d.,/−-])\d+(?:,[ \t]+\d+){2,}(?![\d/]|[.,]\d)|(?:\d+(?:\.\d+|\/\d+)?|□)(?:(?:[ \t]*[+−×÷=][ \t]*|[ \t]+:[ \t]+)(?:\d+(?:\.\d+|\/\d+)?|□))+/gu, expression => "\u2066" + expression + "\u2069");
}
