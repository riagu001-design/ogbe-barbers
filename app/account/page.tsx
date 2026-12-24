import { getBookings } from "@/lib/bookings";
import { ukNow } from "@/lib/booking-types";
import { currentCustomer, getPackages } from "@/lib/customers";
import Account from "./Account";
import { paymentsOn } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const metadata = { title: "My account | OGBE Barbers & Salon", robots: { index: false } };

export default async function AccountPage() {
  const me = await currentCustomer();
  if (!me) return <Account me={null} packages={[]} bookings={[]} today={ukNow().date} />;
  const [packages, bookings] = await Promise.all([getPackages(), getBookings()]);
  return <Account online={await paymentsOn()} me={me} today={ukNow().date} packages={packages.filter((p) => p.visible).sort((a, b) => b.pricePence - a.pricePence)}
    bookings={bookings.filter((b) => b.customerId === me.id && b.date >= ukNow().date && (b.status === "new" || b.status === "confirmed")).map((b) => ({ id: b.id, date: b.date, time: b.time, services: b.services, staffName: b.staffName, status: b.status }))} />;
}
