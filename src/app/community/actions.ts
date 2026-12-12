"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { communityAccess, isRoom } from "@/lib/community";
import { getBlogAdminUser } from "@/lib/blogAdmin";

function textField(form: FormData, key: string, max: number, min = 1) {
  const value = form.get(key);
  if (typeof value !== "string") throw new Error("Missing " + key);
  const cleaned = value.trim().replace(/\r\n/g, "\n");
  if (cleaned.length < min || cleaned.length > max || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(cleaned)) {
    throw new Error("Invalid text length");
  }
  return cleaned;
}
function dayStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
async function memberId() {
  const context = await communityAccess();
  if (!context.allowed || !context.user) redirect("/community");
  return context.user.id;
}

export async function createCommunityPost(form: FormData) {
  const userId = await memberId();
  const room = textField(form, "room", 30);
  if (!isRoom(room)) throw new Error("Unknown room");
  const title = textField(form, "title", 120, 5);
  const body = textField(form, "body", 2000, 15);
  const previous = await prisma.communityPost.count({ where: { userId, createdAt: { gte: dayStart() } } });
  if (previous >= 3) throw new Error("Daily post limit reached");
  await prisma.communityPost.create({ data: { userId, room, title, body, status: "PENDING" } });
  revalidatePath("/community");
  revalidatePath("/community/" + room);
  redirect("/community/" + room + "?submitted=1");
}

export async function createCommunityComment(form: FormData) {
  const userId = await memberId();
  const postId = textField(form, "postId", 100);
  const body = textField(form, "body", 1200, 5);
  const post = await prisma.communityPost.findUnique({ where: { id: postId }, select: { room: true, status: true } });
  if (!post || post.status !== "PUBLISHED") throw new Error("Discussion unavailable");
  const previous = await prisma.communityComment.count({ where: { userId, createdAt: { gte: dayStart() } } });
  if (previous >= 10) throw new Error("Daily comment limit reached");
  await prisma.communityComment.create({ data: { userId, postId, body, status: "PENDING" } });
  revalidatePath("/community/" + post.room);
  revalidatePath("/community/" + post.room + "/" + postId);
  redirect("/community/" + post.room + "/" + postId + "?submitted=1");
}

export async function reportCommunityContent(form: FormData) {
  const reporterId = await memberId();
  const type = textField(form, "type", 10);
  const id = textField(form, "id", 100);
  const reason = textField(form, "reason", 300, 8);
  if (!["post", "comment"].includes(type)) throw new Error("Invalid report type");
  if ((await prisma.communityReport.count({ where: { reporterId, createdAt: { gte: dayStart() } } })) >= 5) throw new Error("Report limit reached");
  if (type === "post") {
    const post = await prisma.communityPost.findUnique({ where: { id }, select: { status: true, room: true } });
    if (!post || post.status !== "PUBLISHED") throw new Error("Content unavailable");
    await prisma.communityReport.create({ data: { reporterId, postId: id, reason } });
    revalidatePath("/community/" + post.room + "/" + id);
    redirect("/community/" + post.room + "/" + id + "?reported=1");
  }
  const comment = await prisma.communityComment.findUnique({ where: { id },
    select: { status: true, post: { select: { room: true, status: true } }, postId: true } });
  if (!comment || comment.status !== "PUBLISHED" || comment.post.status !== "PUBLISHED") throw new Error("Content unavailable");
  await prisma.communityReport.create({ data: { reporterId, commentId: id, reason } });
  revalidatePath("/community/" + comment.post.room + "/" + comment.postId);
  redirect("/community/" + comment.post.room + "/" + comment.postId + "?reported=1");
}

export async function inviteCommunityMember(form: FormData) {
  if (!(await getBlogAdminUser())) redirect("/login");
  const email = textField(form, "email", 254, 5).toLowerCase();
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, emailVerified: true } });
  if (!user?.emailVerified) throw new Error("No verified account for that email");
  const current = await prisma.communityMember.findUnique({ where: { userId: user.id } });
  if (current?.status === "SUSPENDED") throw new Error("Suspended accounts require a separate review");
  await prisma.communityMember.upsert({
    where: { userId: user.id }, create: { userId: user.id, status: "INVITED" },
    update: { status: "INVITED" },
  });
  revalidatePath("/admin/community");
  redirect("/admin/community?invited=1");
}

export async function moderateCommunityItem(form: FormData) {
  if (!(await getBlogAdminUser())) redirect("/login");
  const type = textField(form, "type", 20);
  const id = textField(form, "id", 100);
  const action = textField(form, "decision", 20);
  if (type === "post" && (action === "publish" || action === "remove")) {
    await prisma.communityPost.update({ where: { id }, data: { status: action === "publish" ? "PUBLISHED" : "REMOVED" } });
  } else if (type === "comment" && (action === "publish" || action === "remove")) {
    await prisma.communityComment.update({ where: { id }, data: { status: action === "publish" ? "PUBLISHED" : "REMOVED" } });
  } else if (type === "report" && action === "resolve") {
    await prisma.communityReport.update({ where: { id }, data: { status: "RESOLVED" } });
  } else if (type === "member" && (action === "suspend" || action === "restore")) {
    await prisma.communityMember.upsert({ where: { userId: id },
      create: { userId: id, status: action === "suspend" ? "SUSPENDED" : "INVITED" },
      update: { status: action === "suspend" ? "SUSPENDED" : "INVITED" },
    });
  } else throw new Error("Invalid moderation action");
  revalidatePath("/admin/community");
  revalidatePath("/community");
  redirect("/admin/community?updated=1");
}

export async function withdrawOwnCommunityContent(form: FormData) {
  const userId = await memberId();
  const type = textField(form, "type", 20);
  const id = textField(form, "id", 100);
  if (type === "post") {
    const post = await prisma.communityPost.findUnique({ where: { id }, select: { userId: true, room: true } });
    if (!post || post.userId !== userId) throw new Error("Not authorized");
    await prisma.communityPost.update({ where: { id }, data: { title: "[Withdrawn]", body: "[Withdrawn by author]", status: "REMOVED" } });
    revalidatePath("/community/" + post.room);
    redirect("/community/" + post.room);
  }
  if (type === "comment") {
    const comment = await prisma.communityComment.findUnique({ where: { id },
      select: { userId: true, postId: true, post: { select: { room: true } } } });
    if (!comment || comment.userId !== userId) throw new Error("Not authorized");
    await prisma.communityComment.update({ where: { id }, data: { body: "[Withdrawn by author]", status: "REMOVED" } });
    revalidatePath("/community/" + comment.post.room + "/" + comment.postId);
    redirect("/community/" + comment.post.room + "/" + comment.postId);
  }
  throw new Error("Invalid content type");
}
