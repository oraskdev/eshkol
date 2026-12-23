/** A worksheet's instructions as they should be shown: paragraphs of text, and the lines that are program code. */
export type MethodBlock = { kind: "text" | "code"; text: string; ltr: boolean };

const LOCAL = /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Cyrillic}]/u;
const isCode = (line: string) => !LOCAL.test(line) && (/[()[\]{}=&]/.test(line) || /^(?:from|import)\s/.test(line));

export function methodBlocks(method: string): MethodBlock[] {
  const blocks: MethodBlock[] = [];
  for (const line of method.split("\n").filter((l) => l.trim())) {
    const last = blocks[blocks.length - 1];
    if (!isCode(line)) blocks.push({ kind: "text", text: line.trim(), ltr: !LOCAL.test(line) });
    else if (last?.kind === "code") last.text += "\n" + line;
    else blocks.push({ kind: "code", text: line, ltr: true });
  }
  return blocks;
}
