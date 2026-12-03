import "server-only";
import { sign, unsign } from "../auth/tokens";
export function protectedLink(
  accountId: string,
  query: Record<string, string>,
) {
  const params = new URLSearchParams(query);
  const token = sign(
    JSON.stringify({
      purpose: "learning-export",
      accountId,
      query: params.toString(),
      expires: Date.now() + 15 * 60000,
    }),
  );
  params.set("ticket", token);
  return "/api/learning/file?" + params.toString();
}
export function validFileTicket(accountId: string, input: URLSearchParams) {
  const params = new URLSearchParams(input),
    token = params.get("ticket");
  if (!token || token.length > 4096) return false;
  params.delete("ticket");
  const raw = unsign(token);
  if (!raw) return false;
  try {
    const p = JSON.parse(raw);
    return (
      p.purpose === "learning-export" &&
      p.accountId === accountId &&
      p.query === params.toString() &&
      p.expires > Date.now()
    );
  } catch {
    return false;
  }
}
