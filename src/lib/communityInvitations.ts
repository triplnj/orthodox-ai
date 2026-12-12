import "server-only";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/email";

export const invitationTokenHash = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export async function issueCommunityInvitation(userId: string, email: string) {
  if (!resend || !process.env.EMAIL_FROM) throw new Error("Community email delivery is not configured");
  const now = new Date();
  const prior = await prisma.communityInvitation.findFirst({
    where: { userId, status: "SENT", expiresAt: { gt: now } },
    select: { sentAt: true },
    orderBy: { createdAt: "desc" },
  });
  if (prior?.sentAt && Date.now() - prior.sentAt.getTime() < 60 * 60 * 1000) {
    throw new Error("An invitation was sent recently. Please try later.");
  }
  const token = crypto.randomBytes(32).toString("hex");
  const record = await prisma.communityInvitation.create({
    data: {
      userId, tokenHash: invitationTokenHash(token), status: "PENDING_SEND",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    select: { id: true },
  });
  const url = "https://www.orthodoxai.app/community/accept?token=" + token;
  try {
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: [email],
      subject: "Your invitation to OrthodoxAI Community",
      html: `<div style="font:16px Arial,sans-serif;max-width:620px;margin:auto;line-height:1.6;color:#111">
        <h1>You're invited to OrthodoxAI Community</h1>
        <p>We invite you to join a small, moderated pilot for thoughtful conversation about Orthodox Christian life, Scripture and the Church Fathers.</p>
        <p>Participation is voluntary and free for invited pilot members. Please sign in to your existing OrthodoxAI account and review the community guidelines before accepting.</p>
        <p><a href="${url}">Review and accept your invitation</a></p>
        <p>The invitation expires in seven days. If you prefer not to join, simply ignore this email.</p>
        <p>OrthodoxAI Community does not replace parish life or spiritual guidance from a priest.</p>
      </div>`,
    });
    if (error) throw new Error("Email provider rejected the invitation");
    await prisma.$transaction([
      prisma.communityInvitation.update({ where: { id: record.id }, data: { status: "SENT", sentAt: new Date() } }),
      prisma.communityInvitation.updateMany({
        where: { userId, id: { not: record.id }, status: "SENT" },
        data: { status: "REVOKED" },
      }),
    ]);
  } catch {
    await prisma.communityInvitation.update({ where: { id: record.id }, data: { status: "FAILED" } });
    throw new Error("Invitation could not be emailed. No access has been granted.");
  }
}
