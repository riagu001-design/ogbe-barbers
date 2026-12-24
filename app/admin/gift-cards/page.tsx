import { getCards } from "@/lib/payments";
import { hasStripe, testMode } from "@/lib/stripe";
import GiftCards from "./GiftCards";

export const dynamic = "force-dynamic";

export default async function Page() {
  const status = !hasStripe() ? "Online payments are off: no Stripe key has been added yet." : testMode() ? "Stripe is in test mode. Only you see the payment buttons, and no real money moves." : "Online payments are live.";
  return <GiftCards cards={[...(await getCards())].reverse()} status={status} />;
}
