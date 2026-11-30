import { prisma } from "@/lib/db";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { hashToken, newToken } from "@/lib/auth/tokens";

const TTL_MS = 60 * 60 * 1000;

/** Creates a one-hour reset token. Returns null for unknown/disabled users (caller must not reveal that). */
export async function createPasswordReset(email: string): Promise<{ token: string; email: string; name: string } | null> {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user || user.disabled) return null;
  await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
  const token = newToken();
  await prisma.passwordReset.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + TTL_MS) } });
  return { token, email: user.email, name: user.displayName };
}

export async function resetPassword(token: string, password: string): Promise<"ok" | "invalid" | "weak"> {
  if (password.length < MIN_PASSWORD_LENGTH || password.length > 200) return "weak";
  const passwordHash = await hashPassword(password);
  // Atomic single use.
  const claimed = await prisma.passwordReset.updateMany({ where: { tokenHash: hashToken(token), usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
  if (claimed.count !== 1) return "invalid";
  const row = await prisma.passwordReset.findUniqueOrThrow({ where: { tokenHash: hashToken(token) } });
  await prisma.$transaction([
    prisma.user.update({ where: { id: row.userId }, data: { passwordHash } }),
    prisma.session.deleteMany({ where: { userId: row.userId, childDevice: false } }), // sign out every grown-up device (the child's own device stays connected)
  ]);
  return "ok";
}
