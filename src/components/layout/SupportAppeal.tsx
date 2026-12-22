import { getCurrentUser } from "@/lib/auth";
import { isProUser } from "@/lib/subscription";
import { SupportAppealBanner } from "./SupportAppealBanner";

export async function SupportAppeal() {
  const user = await getCurrentUser();
  // Do not ask already-paying supporters or administrators to subscribe.
  if (user && isProUser(user)) return null;
  return <SupportAppealBanner />;
}
