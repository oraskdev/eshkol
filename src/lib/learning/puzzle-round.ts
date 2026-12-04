import "server-only";
import { randomInt } from "node:crypto";
import { board, startPuzzle } from "./puzzle-engine";
import { sign, unsign } from "../auth/tokens";
export function puzzleRound(
  key: string,
  accountId: string,
  challenge: unknown,
  value: unknown,
) {
  let state = startPuzzle(key);
  if (!challenge && key === "garden-memory-pairs") state[3] = randomInt(6);
  let moved = false;
  if (challenge) {
    if (typeof challenge !== "string" || challenge.length > 4096) return null;
    const raw = unsign(challenge);
    if (!raw) return null;
    const ticket = JSON.parse(raw);
    if (
      ticket.kind !== "puzzle" ||
      ticket.key !== key ||
      ticket.account !== accountId ||
      ticket.until <= Date.now()
    )
      return null;
    state = ticket.state;
    const move = board(key, state).turns.find((t) => t.label === value);
    if (!move) return null;
    moved = String(state) !== String(move.next);
    state = move.next;
  }
  const b = board(key, state);
  return {
    text:
      b.view +
      "\n" +
      (b.won
        ? "הצלחתם לפתור את האתגר!"
        : b.turns.length === 0
          ? "אין מהלך נוסף. אפשר להתחיל סיבוב חדש."
          : challenge && !moved
            ? "השלב דורש השלמה של משימה קודמת."
            : ""),
    prompt: b.won || !b.turns.length ? undefined : "המהלך הבא",
    options: b.turns.map((t) => t.label),
    complete: b.won,
    challenge: sign(
      JSON.stringify({
        kind: "puzzle",
        key,
        account: accountId,
        state,
        until: Date.now() + 3600000,
      }),
    ),
  };
}
