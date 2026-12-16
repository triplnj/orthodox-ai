import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/email";

// Vercel Cron: daily at 14:00 UTC. Requires CRON_SECRET in production.
// Zero sends occur when the secret or mail sender is missing.
export async function GET(request:Request) {
  const secret=process.env.CRON_SECRET;
  if(!secret || request.headers.get("authorization")!==`Bearer ${secret}`) return new NextResponse(null,{status:401});
  if(!resend || !process.env.EMAIL_FROM) return NextResponse.json({error:"Email sending not configured"},{status:503});
  const now=new Date();
  const day=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
  const recipients=await prisma.dailyReminderPreference.findMany({
    where:{enabled:true,consentedAt:{not:null},user:{emailVerified:{not:null}}},
    select:{userId:true,unsubscribeToken:true,user:{select:{email:true}}},
    take:100,
  });
  let sent=0,failed=0;
  for(const item of recipients){
    // Claim the user/day first. Unique constraint prevents repeated sends if cron retries.
    let delivery;
    try{
      delivery=await prisma.dailyReminderDelivery.create({data:{userId:item.userId,day,status:"PENDING"}});
    }catch{continue}
    const unsubscribe="https://www.orthodoxai.app/reminders/unsubscribe?token="+item.unsubscribeToken;
    try{
      // Respect unsubscribe changes made while preparing the job.
      const current=await prisma.dailyReminderPreference.findUnique({where:{userId:item.userId},select:{enabled:true}});
      if(!current?.enabled) {await prisma.dailyReminderDelivery.update({where:{id:delivery.id},data:{status:"SKIPPED"}});continue}
      const {error}=await resend.emails.send({
        from:process.env.EMAIL_FROM,to:[item.user.email],
        subject:"Today's prayer and reflection — OrthodoxAI",
        html:`<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;line-height:1.7;color:#111827">
          <h1 style="font-size:24px">Your OrthodoxAI Today reminder</h1>
          <p>A new day offers a chance to read Scripture, pray and reflect. Today's readings and reflection are available on OrthodoxAI.</p>
          <p><a href="https://www.orthodoxai.app/today" style="padding:12px 20px;background:#111827;color:white;text-decoration:none;border-radius:6px">Open OrthodoxAI Today</a></p>
          <p style="font-size:12px;color:#555">You requested these daily messages in OrthodoxAI settings. You can <a href="${unsubscribe}">unsubscribe here</a> at any time.</p>
        </div>`,
        headers:{"List-Unsubscribe":"<"+unsubscribe+">"},
      });
      if(error) throw new Error("Provider rejected message");
      await prisma.dailyReminderDelivery.update({where:{id:delivery.id},data:{status:"SENT",sentAt:new Date()}});
      sent++;
    }catch{
      await prisma.dailyReminderDelivery.update({where:{id:delivery.id},data:{status:"FAILED"}}).catch(()=>{});
      failed++;
    }
  }
  return NextResponse.json({processed:recipients.length,sent,failed});
}
