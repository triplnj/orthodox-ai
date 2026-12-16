import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.emailVerified) return NextResponse.json({error:"Verified account required"},{status:401});
  const pref=await prisma.emailReminderPreference.findUnique({where:{userId:user.id},select:{enabled:true}});
  return NextResponse.json({enabled:pref?.enabled===true},{headers:{"Cache-Control":"private, no-store"}});
}
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user?.emailVerified) return NextResponse.json({error:"Verified account required"},{status:401});
  let valid=false;
  try{
    const origin=request.headers.get("origin");
    const host=request.headers.get("host");
    valid=Boolean(origin && host && new URL(origin).host===host && request.headers.get("sec-fetch-site")!=="cross-site");
  } catch {valid=false;}
  if(!valid) return NextResponse.json({error:"Invalid origin"},{status:403});
  if(!(request.headers.get("content-type")??"").startsWith("application/json"))return NextResponse.json({error:"Invalid content type"},{status:415});
  if(Number(request.headers.get("content-length")??0)>128)return NextResponse.json({error:"Invalid request"},{status:413});
  let data:unknown;
  try{data=await request.json();}catch{return NextResponse.json({error:"Invalid JSON"},{status:400});}
  if(!data||typeof data!=="object"||Array.isArray(data)||Object.keys(data).length!==1||typeof (data as {enabled?:unknown}).enabled!=="boolean")return NextResponse.json({error:"Invalid preference"},{status:400});
  const enabled=(data as {enabled:boolean}).enabled;
  await prisma.emailReminderPreference.upsert({where:{userId:user.id},create:{userId:user.id,enabled},update:{enabled}});
  return NextResponse.json({enabled});
}
