import "server-only";
import { change } from "./staff";
import { r2 } from "./team";
import type { Application } from "./jobs";

const DATA = "careers/applications.json";
const KEEP_MS = 183 * 864e5; // applicants' details are kept for six months

export async function getApplications(): Promise<Application[]> {
  const res = await r2("GET", DATA);
  return res ? res.json() : [];
}

export async function changeApplications(edit: (list: Application[]) => Application[]) {
  let old: Application[] = [];
  await change<Application[]>(DATA, [], (list) => {
    old = list.filter((a) => Date.parse(a.created) < Date.now() - KEEP_MS);
    return edit(list.filter((a) => !old.includes(a)));
  });
  for (const a of old) if (a.cv) await r2("DELETE", a.cv.key).catch(() => {});
}
