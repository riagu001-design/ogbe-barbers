import { emailOn } from "@/lib/mail";
import { paymentsOn, testMode } from "@/lib/stripe";
import BalanceCheck from "./BalanceCheck";
import GiftForm from "./GiftForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Gift cards | OGBE Barbers & Salon", description: "Buy an OGBE e-gift card from £10, delivered by email, or check your balance.", alternates: { canonical: "/gift-cards" } };

export default async function GiftCardsPage() {
  const online = await paymentsOn();
  return (
    <>
      <GiftForm online={online} byEmail={emailOn()} test={online && testMode()} />
      <BalanceCheck />
    </>
  );
}
