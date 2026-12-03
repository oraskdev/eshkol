declare module "bidi-js" {
  type Levels = {
    levels: Uint8Array;
    paragraphs: { start: number; end: number; level: number }[];
  };
  export default function bidi(): {
    getEmbeddingLevels(text: string, direction: "rtl" | "ltr"): Levels;
    getReorderedIndices(text: string, levels: Levels): number[];
    getMirroredCharacter(character: string): string | null;
  };
}
