import { getBookings } from "@/lib/bookings";
import { currentCustomer } from "@/lib/customers";
import { getTeam } from "@/lib/team";
import { paymentsOn, testMode } from "@/lib/stripe";
import BookingForm from "./BookingForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Book online | OGBE Barbers & Salon", description: "Choose a service, barber and time. A £5 deposit confirms your booking.", alternates: { canonical: "/book" } };

export default async function BookingPage() {
  const team = (await getTeam()).filter((m) => m.visible);
  const me = await currentCustomer().catch(() => null);
  const online = await paymentsOn();
  // Most-booked services are listed first, using real bookings only.
  const booked: Record<string, number> = {};
  for (const b of await getBookings().catch(() => [])) for (const name of b.services) booked[name] = (booked[name] ?? 0) + 1;
  return <BookingForm booked={booked} online={online} test={online && testMode()} me={me ? { name: me.name, phone: me.phone, email: me.email } : null} staff={team.map((m) => ({ id: m.id, name: m.name, role: m.role, photo: m.photo }))} />;
}
