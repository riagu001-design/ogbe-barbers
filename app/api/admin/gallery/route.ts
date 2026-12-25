import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { changeGallery } from "@/lib/gallery";
import { caught, fail } from "@/lib/respond";
import { Refused } from "@/lib/staff";
import { removePhoto, savePhoto } from "@/lib/team";

const LIMIT = 60;
const title = (v: unknown) => String(v ?? "").trim().slice(0, 80);

export async function POST(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  try {
    const file = (await req.formData()).get("photo");
    if (!(file instanceof File) || !file.size) return fail("Please choose a photo.");
    const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
    if (file.size > 4_000_000 || head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) return fail("That photo could not be used. Try another one.");
    const src = await savePhoto(file);
    try {
      const list = await changeGallery((l) => {
        if (l.length >= LIMIT) throw new Refused(`The gallery holds ${LIMIT} photos. Remove one first.`);
        return [{ src, title: "" }, ...l];
      });
      return NextResponse.json({ list });
    } catch (e) {
      await removePhoto(src).catch(() => {});
      throw e;
    }
  } catch (e) {
    return caught(e);
  }
}

export async function PATCH(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  try {
    const body = await req.json().catch(() => ({}));
    const list = await changeGallery((l) => l.map((p) => (p.src === body.src ? { ...p, title: title(body.title) } : p)));
    return NextResponse.json({ list });
  } catch (e) {
    return caught(e);
  }
}

export async function DELETE(req: Request) {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  try {
    const src = new URL(req.url).searchParams.get("src") ?? "";
    let found = false;
    const list = await changeGallery((l) => {
      found = l.some((p) => p.src === src);
      return l.filter((p) => p.src !== src);
    });
    if (found) await removePhoto(src).catch(() => {});
    return NextResponse.json({ list });
  } catch (e) {
    return caught(e);
  }
}
