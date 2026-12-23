import { getBookings } from "@/lib/bookings";
import { ukNow } from "@/lib/booking-types";
import { getEntries, getHours, getLoginIds, staffMember } from "@/lib/staff";
import { blankHours } from "@/lib/staff-types";
import { getTeam } from "@/lib/team";
import Dashboard from "./Dashboard";
import StaffLogin from "./StaffLogin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team sign in | OGBE Barbers & Salon", robots: { index: false } };

export default async function StaffPage() {
  const me = await staffMember();
  if (!me) {
    const ids = await getLoginIds();
    return <StaffLogin people={(await getTeam()).filter((m) => ids.includes(m.id)).map((m) => ({ id: m.id, name: m.name }))} />;
  }
  const [bookings, entries, hours] = await Promise.all([getBookings(), getEntries(), getHours()]);
  const today = ukNow().date;
  // No customer details here: these bookings are not this person's yet.
  const open = bookings.filter((b) => b.staffId === "any" && b.date >= today && (b.status === "new" || b.status === "confirmed"))
    .map(({ id, date, time, services, minutes }) => ({ id, date, time, services, minutes }));
  return <Dashboard team={(await getTeam()).map((m) => ({ id: m.id, name: m.name, photo: m.photo }))} meId={me.id} name={me.name} today={today} open={open}
    bookings={bookings.filter((b) => b.staffId === me.id && (b.status === "new" || b.status === "confirmed"))}
    entries={entries.filter((e) => e.staffId === me.id).map((e) => ({ ...e, shopPence: 0 }))} hours={hours[me.id] ?? blankHours()} hoursSet={Boolean(hours[me.id])} />;
}
