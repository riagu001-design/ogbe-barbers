import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { presign, r2, storageReady } from "@/lib/team";
import { getVideo, setVideo } from "@/lib/video";

const TYPES: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
const LIMIT = 200_000_000;
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function guard() {
  if (!(await signedIn())) return fail("Please sign in again.", 401);
  if (!storageReady()) return fail("Video storage is not connected.", 503);
}

async function post(req: Request) {
  const blocked = await guard();
  if (blocked) return blocked;
  const body = await req.json();

  // Step 1: hand the browser a one-off upload link.
  if (body.action === "start") {
    const ext = TYPES[body.type];
    if (!ext) return fail("Please choose an MP4, MOV or WebM video.");
    if (!(body.size > 0 && body.size <= LIMIT)) return fail("That video is too big. The limit is 200 MB.");
    const key = `video/${crypto.randomUUID()}.${ext}`;
    return NextResponse.json({ key, upload: await presign("PUT", key, 3600, body.type) });
  }

  // Step 2: publish it, or just change the heading.
  const old = await getVideo();
  const key = String(body.key || old?.key || "");
  if (!/^video\/[0-9a-f-]{36}\.(mp4|mov|webm)$/.test(key)) return fail("Please choose a video first.");
  if (key !== old?.key) {
    const check = await fetch(await presign("GET", key, 60), { headers: { Range: "bytes=0-0" }, cache: "no-store" });
    if (!check.ok) return fail("The video did not finish uploading. Please try again.");
  }
  const video = { key, title: String(body.title ?? "").trim().slice(0, 80) };
  await setVideo(video);
  if (old && old.key !== key) await r2("DELETE", old.key).catch(() => {});
  return NextResponse.json({ video });
}

async function remove() {
  const blocked = await guard();
  if (blocked) return blocked;
  const old = await getVideo();
  await setVideo(null);
  if (old) await r2("DELETE", old.key).catch(() => {});
  return NextResponse.json({ video: null });
}

const safely = (run: (req: Request) => Promise<Response>) => (req: Request) =>
  run(req).catch((e) => {
    console.error(e);
    return fail("The video storage did not respond. Please try again.", 502);
  });

export const POST = safely(post);
export const DELETE = safely(remove);
