import { NextResponse } from "next/server";
import { getTeam } from "@/lib/team";

export const dynamic = "force-dynamic";

// The visible team, for the home page.
export async function GET() {
  const team = await getTeam().catch(() => []);
  return NextResponse.json(team.filter((m) => m.visible).map(({ id, name, role, photo }) => ({ id, name, role, photo })), { headers: { "Cache-Control": "no-store" } });
}
