import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { getTeam, removePhoto, savePhoto, saveTeam, storageReady } from "@/lib/team";
import type { Member } from "@/lib/team-types";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function guard() {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  if (!storageReady()) return fail("Saving is not switched on yet: photo storage still needs to be connected.", 503);
}

async function save(req: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const form = await req.formData();
  const text = (k: string, max = 80) => String(form.get(k) ?? "").trim().slice(0, max);
  const team = await getTeam();
  const old = team.find((m) => m.id === text("id"));
  if (text("id") && !old) return fail("That profile no longer exists. Refresh the page.", 404);
  if (!text("name")) return fail("Please add a name.");

  let photo = old?.photo ?? "";
  const file = form.get("photo");
  if (file instanceof File && file.size) {
    const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
    if (file.size > 4_000_000 || head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) return fail("That photo could not be used. Try another one.");
    photo = await savePhoto(file);
  }

  const member: Member = {
    id: old?.id ?? crypto.randomUUID(),
    name: text("name"),
    nickname: text("nickname"),
    label: text("label", 30),
    role: text("role") || "Barber",
    specialities: text("specialities", 200),
    bio: text("bio", 600),
    days: text("days"),
    hours: text("hours"),
    photo,
    visible: form.get("visible") === "true"
  };
  const next = old ? team.map((m) => (m.id === old.id ? member : m)) : [...team, member];
  await saveTeam(next);
  if (old && old.photo !== photo) await removePhoto(old.photo).catch(() => {});
  return NextResponse.json({ team: next });
}

async function remove(req: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const id = new URL(req.url).searchParams.get("id");
  const team = await getTeam();
  const gone = team.find((m) => m.id === id);
  const next = team.filter((m) => m.id !== id);
  await saveTeam(next);
  if (gone) await removePhoto(gone.photo).catch(() => {});
  return NextResponse.json({ team: next });
}

const safely = (run: (req: Request) => Promise<Response>) => (req: Request) =>
  run(req).catch((e) => {
    console.error(e);
    return fail("The photo storage did not respond. Check the Cloudflare settings and try again.", 502);
  });

export const POST = safely(save);
export const DELETE = safely(remove);
