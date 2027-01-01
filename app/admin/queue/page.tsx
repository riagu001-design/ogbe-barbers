import Link from "next/link";
import { ukNow } from "@/lib/booking-types";
import { getEntries } from "@/lib/staff";
import { getTeam } from "@/lib/team";
import QueuePanel from "../../components/QueuePanel";
import JobRecord from "./JobRecord";

export const dynamic = "force-dynamic";

export default async function AdminQueue() {
  const [members, entries] = await Promise.all([getTeam(), getEntries()]);
  const team = members.map((m) => ({ id: m.id, name: m.name, photo: m.photo }));
  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Walk-in check-in</h1><p>Check customers in, take payment and see each person&rsquo;s jobs and money. Customers see the queue at <a href="/queue">the live queue page</a>.</p></div>
        <div className="dash-actions"><Link href="/admin" className="btn">Bookings</Link><Link href="/admin/staff" className="btn">Staff and earnings</Link></div>
      </div>
      <QueuePanel team={team} />
      <JobRecord team={team} entries={entries} today={ukNow().date} />
    </div>
  );
}
