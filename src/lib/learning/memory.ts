import "server-only";
import { sign, unsign } from "@/lib/auth/tokens";
import { shuffle } from "./practice";
type Round = {
  game: "memory";
  owner: string;
  deck: string[];
  shown: number[];
  matched: number[];
  moves: number;
  expires: number;
};
export function memoryRound(owner: string, token?: string, value?: unknown) {
  let state: Round;
  if (token) {
    const raw = unsign(token);
    if (!raw) return null;
    state = JSON.parse(raw);
    const i = Number(value);
    if (
      state.game !== "memory" ||
      state.owner !== owner ||
      state.expires < Date.now() ||
      !Number.isInteger(i) ||
      i < 0 ||
      i >= state.deck.length ||
      state.matched.includes(i)
    )
      return null;
    if (state.shown.length === 2) state.shown = [];
    if (state.shown.includes(i)) return null;
    state.shown.push(i);
    state.moves++;
    if (
      state.shown.length === 2 &&
      state.deck[state.shown[0]] === state.deck[state.shown[1]]
    ) {
      state.matched.push(...state.shown);
      state.shown = [];
    }
  } else
    state = {
      game: "memory",
      owner,
      deck: shuffle(["☀", "☀", "☾", "☾", "★", "★"]),
      shown: [],
      matched: [],
      moves: 0,
      expires: Date.now() + 3600000,
    };
  const complete = state.matched.length === state.deck.length;
  return {
    cards: state.deck.map((v, i) =>
      state.matched.includes(i) || state.shown.includes(i) ? v : "",
    ),
    disabled: state.matched.concat(state.shown.length === 1 ? state.shown : []),
    challenge: complete ? undefined : sign(JSON.stringify(state)),
    complete,
    text: complete
      ? "כל שלושת הזוגות נמצאו. ההשלמה נשמרה."
      : state.shown.length === 2
        ? "שני כרטיסים שונים. בחרו כרטיס לסיבוב הבא."
        : "מצאו זוגות של שמש, ירח וכוכב.",
  };
}
