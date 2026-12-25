import { getApplications } from "@/lib/applications";
import { signedIn } from "@/lib/auth";
import List from "./List";

export default async function Page() {
  // The layout shows the sign-in form; this stops applications being sent to anyone else.
  if (!(await signedIn())) return null;
  return <List initial={await getApplications()} />;
}
