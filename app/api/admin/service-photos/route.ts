import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { barberingServices, salonServices } from "@/lib/menu";
import { caught, fail } from "@/lib/respond";
import { setServicePhoto } from "@/lib/service-photos";
import { removePhoto, savePhoto } from "@/lib/team";

const known = (name: string) => [...barberingServices, ...salonServices].some((s) => s.name === name);

export async function POST(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  try {
    const form = await req.formData();
    const name = String(form.get("name") ?? "");
    if (!known(name)) return fail("That service is not on the menu.");
    const file = form.get("photo");
    let url = "";
    if (file instanceof File && file.size) {
      const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
      if (file.size > 4_000_000 || head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) return fail("That photo could not be used. Try another one.");
      url = await savePhoto(file);
    }
    const old = await setServicePhoto(name, url);
    if (old) await removePhoto(old).catch(() => {});
    return NextResponse.json({ url });
  } catch (e) {
    return caught(e);
  }
}
