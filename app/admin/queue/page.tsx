import Link from "next/link";
import { getTeam } from "@/lib/team";
import QueuePanel from "../../components/QueuePanel";

export const dynamic = "force-dynamic";

export default async function AdminQueue() {
  const team = (await getTeam()).map((m) => ({ id: m.id, name: m.name, photo: m.photo }));
  return (
    <div className="dash-container">
      <div className="dash-header">
        <div><h1>Queue</h1><p>Customers see it at <a href="/queue">the live queue page</a>.</p></div>
        <div className="dash-actions"><Link href="/admin" className="btn">Bookings</Link></div>
      </div>
      <QueuePanel team={team} />
    </div>
  );
}
