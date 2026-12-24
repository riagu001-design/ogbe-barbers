import { paymentsOn, testMode } from "@/lib/stripe";
import GiftForm from "./GiftForm";

export const dynamic = "force-dynamic";

export default async function GiftCardsPage() {
  const online = await paymentsOn();
  return <GiftForm online={online} test={online && testMode()} />;
}
