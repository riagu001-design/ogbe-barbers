import { getBookings } from "@/lib/bookings";
import { ukNow } from "@/lib/booking-types";
import { storageReady } from "@/lib/team";
import Bookings from "./Bookings";

export default async function AdminPage() {
  return <Bookings initial={storageReady() ? await getBookings() : []} today={ukNow().date} />;
}
