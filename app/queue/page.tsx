import { getTeam } from "@/lib/team";
import LiveQueue from "./LiveQueue";

export const dynamic = "force-dynamic";
export const metadata = { title: "Live queue | OGBE Barbers & Salon", description: "See the walk-in queue at OGBE and join it from your phone." };

export default async function QueuePage() {
  const team = (await getTeam().catch(() => [])).filter((m) => m.visible).map((m) => ({ id: m.id, name: m.name, photo: m.photo }));
  return <LiveQueue team={team} />;
}
