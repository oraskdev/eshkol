import { randomInt } from "node:crypto";

// No look-alike characters (0/O, 1/I/L) — parents type these on phones.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const INVITE_PREFIX = "A1";
export const MAX_INVITE_ATTEMPTS = 10;

/** e.g. A1-K7QM-X3RD */
export function generateInviteCode(): string {
  const part = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `${INVITE_PREFIX}-${part()}-${part()}`;
}

/** Accepts lowercase, spaces, missing dashes. */
export function normalizeInviteCode(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (raw.length !== 10) return raw;
  return `${raw.slice(0, 2)}-${raw.slice(2, 6)}-${raw.slice(6, 10)}`;
}

export function isInviteCodeShape(code: string): boolean {
  return /^[A-Z0-9]{2}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(code);
}
