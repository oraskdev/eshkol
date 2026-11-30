import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { mailDomain } from "@/lib/email";
import { htmlToText, ownRecipient, parseAddress, threadKeyOf, verifyWebhook } from "@/lib/inbox";

export const dynamic = "force-dynamic";

type Received = { email_id?: string; from?: string; to?: string[]; subject?: string; message_id?: string };

/**
 * Inbound e-mail webhook. The provider account may serve other domains too,
 * so anything not addressed to OUR domain is acknowledged and ignored.
 */
export async function POST(req: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const domain = mailDomain();
  if (!secret || !domain || !process.env.RESEND_API_KEY) return new NextResponse(null, { status: 503 });
  const raw = await req.text();
  const ok = verifyWebhook(secret, { id: req.headers.get("svix-id"), timestamp: req.headers.get("svix-timestamp"), signature: req.headers.get("svix-signature") }, raw);
  if (!ok) return new NextResponse(null, { status: 401 });

  let event: { type?: string; data?: Received };
  try {
    event = JSON.parse(raw);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const d = event.data;
  if (event.type !== "email.received" || !d?.email_id) return NextResponse.json({ ignored: true });
  const toAddr = ownRecipient(d.to ?? [], domain);
  if (!toAddr) return NextResponse.json({ ignored: true });
  if (await prisma.inboxMessage.findUnique({ where: { providerId: d.email_id } })) return NextResponse.json({ duplicate: true });

  // The webhook only carries metadata — fetch the body.
  let text = "";
  let html: string | null = null;
  let attachments: Prisma.InputJsonValue | undefined;
  let inReplyTo: string | null = null;
  try {
    const res = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(d.email_id)}`, { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return new NextResponse(null, { status: 503 });
    const full = await res.json();
    html = typeof full.html === "string" ? full.html.slice(0, 400_000) : null;
    text = typeof full.text === "string" && full.text.trim() ? full.text : html ? htmlToText(html) : "";
    if (Array.isArray(full.attachments)) attachments = full.attachments.slice(0, 20).map((a: { filename?: string; content_type?: string; size?: number }) => ({ filename: String(a.filename ?? "קובץ").slice(0, 120), type: String(a.content_type ?? ""), size: Number(a.size ?? 0) }));
    const hdr = full.headers && typeof full.headers === "object" ? (full.headers as Record<string, unknown>) : {};
    const irt = hdr["in-reply-to"] ?? hdr["In-Reply-To"];
    inReplyTo = typeof irt === "string" ? irt.slice(0, 300) : null;
  } catch {
    return new NextResponse(null, { status: 503 });
  }

  const from = parseAddress(d.from ?? "");
  const subject = (d.subject ?? "").slice(0, 300) || "(ללא נושא)";
  await prisma.inboxMessage.upsert({
    where: { providerId: d.email_id },
    update: {},
    create: {
      direction: "IN", providerId: d.email_id, threadKey: threadKeyOf(from.address, subject),
      fromAddr: from.address.slice(0, 200), fromName: from.name?.slice(0, 120) ?? null, toAddr,
      subject, text: text.slice(0, 100_000), html, attachments, messageId: d.message_id?.slice(0, 300) ?? null, inReplyTo,
    },
  });
  return NextResponse.json({ stored: true });
}
