import { emailOn } from "@/lib/mail";
import { paymentsOn, testMode } from "@/lib/stripe";
import BalanceCheck from "./BalanceCheck";
import GiftForm from "./GiftForm";

export const dynamic = "force-dynamic";

export default async function GiftCardsPage() {
  const online = await paymentsOn();
  return (
    <>
      <GiftForm online={online} byEmail={emailOn()} test={online && testMode()} />
      <BalanceCheck />
    </>
  );
}
