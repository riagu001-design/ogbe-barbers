import { NextResponse } from "next/server";
import { getVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

export async function GET() {
  const video = await getVideo().catch(() => null);
  return NextResponse.json(video && { title: video.title, url: `/api/video/file?v=${encodeURIComponent(video.key)}#t=0.1` });
}
