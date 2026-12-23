import { getTeam, storageReady } from "@/lib/team";
import TeamEditor from "./TeamEditor";

export default async function EditTeamPage() {
  return <TeamEditor initial={await getTeam()} ready={storageReady()} />;
}
