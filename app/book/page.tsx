import { currentCustomer } from "@/lib/customers";
import { getTeam } from "@/lib/team";
import { paymentsOn, testMode } from "@/lib/stripe";
import BookingForm from "./BookingForm";

export const dynamic = "force-dynamic";

export default async function BookingPage() {
  const team = (await getTeam()).filter((m) => m.visible);
  const me = await currentCustomer().catch(() => null);
  const online = await paymentsOn();
  return <BookingForm online={online} test={online && testMode()} me={me ? { name: me.name, phone: me.phone, email: me.email } : null} staff={team.map((m) => ({ id: m.id, name: m.name, role: m.role, photo: m.photo }))} />;
}
