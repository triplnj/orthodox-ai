import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { getSessionUser } from "@/lib/session";
import { isProUser } from "@/lib/subscription";
import { prisma } from "@/lib/prisma";

export const COMMUNITY_ROOMS = {
  fellowship: { title: "The Fellowship", subtitle: "Everyday Orthodox life, thoughtful questions and encouragement." },
  scripture: { title: "Scripture & the Church Fathers", subtitle: "Explore Scripture and verified patristic sources together." },
} as const;
export type CommunityRoom = keyof typeof COMMUNITY_ROOMS;
export const isRoom = (room: string): room is CommunityRoom => Object.hasOwn(COMMUNITY_ROOMS, room);
export function aliasFor(id: string) { return "Member " + id.slice(-6).toUpperCase(); }

export async function communityAccess() {
  const session = await getSessionUser();
  if (!session?.emailVerified) return { user: null, allowed: false, paidEligible: false, isAdmin: false, reason: "verification" } as const;
  const user = await getCurrentUser();
  if (!user) return { user: null, allowed: false, paidEligible: false, isAdmin: false, reason: "signin" } as const;
  const membership = await prisma.communityMember.findUnique({ where: { userId: session.id } });
  const isAdmin = user.adminAccess === true;
  const suspended = membership?.status === "SUSPENDED";
  const acceptedPilotInvitation = membership?.status === "ACTIVE" &&
    Boolean(await prisma.communityInvitation.findFirst({
      where: { userId: session.id, status: "ACCEPTED" }, select: { id: true },
    }));
  const paidEligible = !suspended && isProUser(user);
  const allowed = !suspended && (isAdmin || (membership?.status === "ACTIVE" &&
    (paidEligible || acceptedPilotInvitation)));
  return { user, allowed, paidEligible, isAdmin, reason: suspended ? "suspended" : "invitation" } as const;
}

export const COMMUNITY_RULES = [
  "Be courteous. No insults, harassment, spam, or pressure on other members.",
  "Never share another person's confession, private messages, or identifiable personal information.",
  "This is a learning community, not pastoral or medical advice; speak to your priest or a qualified professional when appropriate.",
  "Cite Scripture or the Church Fathers carefully. Do not present an unverified claim as an authentic quotation.",
  "New posts and comments are reviewed before appearing. Moderators may remove content or suspend accounts.",
] as const;
