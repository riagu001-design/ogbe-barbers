import { NextResponse } from "next/server";
import { presign } from "@/lib/team";
import { getVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

export async function GET() {
  const video = await getVideo().catch(() => null);
  if (!video) return new Response("Not found", { status: 404 });
  return NextResponse.redirect(await presign("GET", video.key, 21600), { status: 302, headers: { "Cache-Control": "no-store" } });
}
