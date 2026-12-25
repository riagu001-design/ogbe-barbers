import { NextResponse } from "next/server";
import { getGallery } from "@/lib/gallery";

export const dynamic = "force-dynamic";

// The gallery list, used by the home page.
export async function GET() {
  const list = await getGallery().catch(() => null);
  return NextResponse.json(list, { headers: { "Cache-Control": "no-store" } });
}
