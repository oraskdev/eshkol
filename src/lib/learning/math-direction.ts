// Keep a complete mathematical expression in reading order inside a Hebrew sentence.
export function isolateMath(text: string) {
  return text.replace(/(?:\d+(?:\.\d+|\/\d+)?|□)(?:(?:[ \t]*[+−×÷=][ \t]*|[ \t]+:[ \t]+)(?:\d+(?:\.\d+|\/\d+)?|□))+/gu, expression => "\u2066" + expression + "\u2069");
}
