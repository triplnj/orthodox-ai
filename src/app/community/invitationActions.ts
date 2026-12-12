"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { communityAccess, isRoom } from "@/lib/community";
import { getSessionUser } from "@/lib/session";
import { invitationTokenHash, issueCommunityInvitation } from "@/lib/communityInvitations";
import { getBlogAdminUser } from "@/lib/blogAdmin";

export async function applyToCommunity(form: FormData) {
  const user = await getSessionUser();
  if (!user?.emailVerified) redirect("/login");
  const access = await communityAccess();
  if (access.allowed) redirect("/community");
  if (access.reason === "suspended") throw new Error("This account is suspended");
  const room = form.get("room");
  const topic = form.get("topic");
  const motivation = form.get("motivation");
  if (typeof room !== "string" || !isRoom(room) ||
      typeof topic !== "string" || topic.trim().length < 10 || topic.trim().length > 120 ||
      typeof motivation !== "string" || motivation.trim().length < 15 || motivation.trim().length > 500) {
    throw new Error("Please include a discussion topic and a short explanation.");
  }
  const existing = await prisma.communityApplication.findUnique({ where: { userId: user.id } });
  if (existing) redirect("/community?application=existing");
  await prisma.communityApplication.create({
    data: { userId: user.id, room, topic: topic.trim(), motivation: motivation.trim(), status: "PENDING" },
  });
  revalidatePath("/admin/community");
  redirect("/community?application=submitted");
}

export async function emailCommunityInvitation(form: FormData) {
  if (!(await getBlogAdminUser())) redirect("/login");
  const email = form.get("email");
  if (typeof email !== "string" || email.length > 254 || !email.includes("@")) throw new Error("Invalid email");
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user?.emailVerified) throw new Error("Verified account not found");
  const member = await prisma.communityMember.findUnique({ where: { userId: user.id } });
  if (member?.status === "SUSPENDED") throw new Error("Suspended account needs separate review");
  if (member?.status === "ACTIVE") throw new Error("Already a community member");
  await issueCommunityInvitation(user.id, user.email);
  await prisma.communityApplication.updateMany({ where: { userId: user.id, status: "PENDING" }, data: { status: "APPROVED" } });
  revalidatePath("/admin/community");
  redirect("/admin/community?invited=1");
}

export async function acceptCommunityInvitation(form: FormData) {
  const user = await getSessionUser();
  if (!user?.emailVerified) redirect("/login");
  if (form.get("agree") !== "yes") throw new Error("You must accept the community guidelines");
  const token = form.get("token");
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) throw new Error("Invalid invitation");
  const tokenHash = invitationTokenHash(token);
  const invitation = await prisma.communityInvitation.findUnique({ where: { tokenHash } });
  if (!invitation || invitation.userId !== user.id || invitation.status !== "SENT" ||
      invitation.expiresAt <= new Date()) throw new Error("Invitation is invalid or expired");
  const member = await prisma.communityMember.findUnique({ where: { userId: user.id } });
  if (member?.status === "SUSPENDED") throw new Error("This account is suspended");
  await prisma.$transaction(async tx => {
    const changed = await tx.communityInvitation.updateMany({
      where: { id: invitation.id, userId: user.id, status: "SENT", expiresAt: { gt: new Date() } },
      data: { status: "ACCEPTED", acceptedAt: new Date() },
    });
    if (changed.count !== 1) throw new Error("Invitation has already been used");
    await tx.communityMember.upsert({
      where: { userId: user.id }, create: { userId: user.id, status: "ACTIVE" },
      update: { status: "ACTIVE" },
    });
  });
  revalidatePath("/community");
  redirect("/community?welcome=1");
}

export async function joinPaidCommunity(form: FormData) {
  const access = await communityAccess();
  if (!access.user || !access.paidEligible || access.reason === "suspended") redirect("/community");
  if (form.get("agree") !== "yes") throw new Error("Please accept the community guidelines");
  const existing = await prisma.communityMember.findUnique({ where: { userId: access.user.id } });
  if (existing?.status === "SUSPENDED") throw new Error("Access suspended");
  await prisma.communityMember.upsert({
    where: { userId: access.user.id },
    create: { userId: access.user.id, status: "ACTIVE" },
    update: { status: "ACTIVE" },
  });
  revalidatePath("/community");
  redirect("/community?welcome=1");
}
