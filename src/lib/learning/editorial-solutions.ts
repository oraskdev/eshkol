import "server-only";
export type Exercise = { prompt: string; answer: string; why: string };
type Solutions = {
  practice: Record<string, string[]>;
  answers: Record<string, Exercise[]>;
};
const empty: Solutions = { practice: {}, answers: {} };
const scope = globalThis as typeof globalThis & {
  kitaEditorialSolutions?: Solutions;
};
export const editorialSolutions = () => scope.kitaEditorialSolutions ?? empty;
export const installSolutions = (s: Solutions) => {
  scope.kitaEditorialSolutions = s;
};
