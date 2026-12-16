import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSessionUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({error:"Sign in required"},{status:401});
  const preference = await prisma.dailyReminderPreference.findUnique({where:{userId:user.id},select:{enabled:true,consentedAt:true}});
  return NextResponse.json({enabled:preference?.enabled===true, verified:Boolean(user.emailVerified)});
}

export async function POST(request:Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({error:"Sign in required"},{status:401});
  if(request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({error:"Invalid origin"},{status:403});
  if(!(request.headers.get("content-type")||"").startsWith("application/json")) return NextResponse.json({error:"JSON required"},{status:415});
  let payload:unknown;
  try {if(Number(request.headers.get("content-length")||0)>256) throw new Error();payload=await request.json()} catch {return NextResponse.json({error:"Invalid input"},{status:400})}
  if(!payload || typeof payload!=="object" || Array.isArray(payload) || Object.keys(payload).length!==1 || typeof (payload as {enabled?:unknown}).enabled!=="boolean") return NextResponse.json({error:"Invalid preference"},{status:400});
  const enabled=(payload as {enabled:boolean}).enabled;
  if(enabled && !user.emailVerified) return NextResponse.json({error:"Verify your email first"},{status:403});
  await prisma.dailyReminderPreference.upsert({
    where:{userId:user.id},
    create:{userId:user.id,enabled,consentedAt:enabled?new Date():null,unsubscribeToken:crypto.randomBytes(32).toString("hex")},
    update:enabled?{enabled:true,consentedAt:new Date()}:{enabled:false},
  });
  return NextResponse.json({enabled});
}
