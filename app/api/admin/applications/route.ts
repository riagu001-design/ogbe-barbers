import { NextResponse } from "next/server";
import { changeApplications, getApplications } from "@/lib/applications";
import { signedIn } from "@/lib/auth";
import { caught, fail } from "@/lib/respond";
import { r2 } from "@/lib/team";

export const dynamic = "force-dynamic";

// CVs are private: they are only handed out to the signed-in owner.
export async function GET(req: Request) {
  if (!(await signedIn())) return fail("Please sign in.", 401);
  try {
    const id = new URL(req.url).searchParams.get("cv");
    const cv = (await getApplications()).find((a) => a.id === id)?.cv;
    const res = cv && (await r2("GET", cv.key));
    if (!cv || !res) return fail("CV not found.", 404);
    return new Response(res.body, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${cv.name}"`, "Cache-Control": "no-store" } });
  } catch (e) {
    return caught(e);
  }
}

export async function DELETE(req: Request) {
  if (!(await signedIn())) return fail("Please sign in.", 401);
  try {
    const id = new URL(req.url).searchParams.get("id");
    let key = "";
    await changeApplications((list) => {
      key = list.find((a) => a.id === id)?.cv?.key ?? "";
      return list.filter((a) => a.id !== id);
    });
    if (key) await r2("DELETE", key);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
