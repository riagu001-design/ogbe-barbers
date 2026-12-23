import { getBookings } from "@/lib/bookings";
import { ukNow } from "@/lib/booking-types";
import { getTeam, storageReady } from "@/lib/team";
import Bookings from "./Bookings";

export default async function AdminPage() {
  return <Bookings team={(await getTeam()).map((m) => ({ id: m.id, name: m.name }))} initial={storageReady() ? await getBookings() : []} today={ukNow().date} />;
}
