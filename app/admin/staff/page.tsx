import { ukNow } from "@/lib/booking-types";
import { getEntries, getHours, getLoginIds, getSettings } from "@/lib/staff";
import { getTeam } from "@/lib/team";
import StaffAdmin from "./StaffAdmin";

export default async function Page() {
  const [team, ids, settings, entries, hours] = await Promise.all([getTeam(), getLoginIds(), getSettings(), getEntries(), getHours()]);
  return <StaffAdmin team={team.map((m) => ({ id: m.id, name: m.name, hasPassword: ids.includes(m.id) }))} settings={settings} entries={entries} hours={hours} today={ukNow().date} />;
}
