import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic="force-dynamic";
export const metadata={title:"Unsubscribe from OrthodoxAI reminders",robots:{index:false,follow:false}};

async function unsubscribe(formData:FormData){
  "use server";
  const token=formData.get("token");
  if(typeof token!=="string" || !/^[a-f0-9]{64}$/.test(token)) redirect("/reminders/unsubscribe?status=invalid");
  await prisma.dailyReminderPreference.updateMany({where:{unsubscribeToken:token},data:{enabled:false}});
  redirect("/reminders/unsubscribe?status=done");
}

export default async function UnsubscribePage({searchParams}:{searchParams:Promise<{token?:string,status?:string}>}){
  const {token,status}=await searchParams;
  return <main className="mx-auto max-w-xl px-6 py-14">
    <section className="rounded-2xl border border-gray-200 bg-white p-8">
      <h1 className="text-2xl font-bold">Daily email reminders</h1>
      {status==="done"?<p className="mt-4 text-sm leading-7">You are unsubscribed. No more daily OrthodoxAI Today emails will be sent to this subscription.</p>:
      status==="invalid" || !token || !/^[a-f0-9]{64}$/.test(token)?
        <p className="mt-4 text-sm">This unsubscribe link is invalid. You can also change your email preference in Settings.</p>:
        <>
          <p className="mt-4 text-sm leading-7">Stop receiving the optional daily OrthodoxAI Today email? Your account, subscription and other emails will not be affected.</p>
          <form action={unsubscribe} className="mt-6">
            <input type="hidden" name="token" value={token}/>
            <button className="rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white">Unsubscribe from daily reminders</button>
          </form>
        </>}
      <Link href="/settings" className="mt-6 inline-block text-sm underline">Account settings</Link>
    </section>
  </main>;
}
