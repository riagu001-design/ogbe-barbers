import { getTeam } from "@/lib/team";
import BookingForm from "./BookingForm";

export const dynamic = "force-dynamic";

export default async function BookingPage() {
  const team = (await getTeam()).filter((m) => m.visible);
  return <BookingForm staff={team.map((m) => ({ id: m.id, name: m.name, role: m.role }))} />;
}
