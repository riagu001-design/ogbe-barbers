import { getTeam } from "@/lib/team";
import LiveQueue from "../queue/LiveQueue";

export const dynamic = "force-dynamic";
export const metadata = { title: "Walk-in check-in | OGBE Barbers & Salon", robots: { index: false } };

export default async function CheckIn() {
  const team = (await getTeam().catch(() => [])).filter((m) => m.visible).map((m) => ({ id: m.id, name: m.name, photo: m.photo }));
  return <LiveQueue team={team} checkIn />;
}
