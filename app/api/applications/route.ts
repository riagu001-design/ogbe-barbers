import { NextResponse } from "next/server";
import { emailOwner } from "@/lib/alert";
import { changeApplications } from "@/lib/applications";
import { CV_LIMIT, JOBS, type Application } from "@/lib/jobs";
import { caught, fail } from "@/lib/respond";
import { Refused } from "@/lib/staff";
import { r2, storageReady } from "@/lib/team";

export const dynamic = "force-dynamic";
// Slows down anyone sending lots of applications.
const tries = new Map<string, { n: number; until: number }>();

// The file's first bytes must match its ending, so only real PDF or Word files are kept.
const kinds: Record<string, number[]> = { pdf: [0x25, 0x50, 0x44, 0x46], docx: [0x50, 0x4b], doc: [0xd0, 0xcf, 0x11, 0xe0] };

export async function POST(req: Request) {
  if (!storageReady()) return fail("We cannot take applications right now. Please call 07501 774197.", 503);
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "?";
    const now = Date.now();
    const t = tries.get(ip);
    if (t && t.until > now && t.n >= 8) return fail("Too many tries. Please wait 10 minutes.", 429);
    if (tries.size > 1000) tries.clear();
    tries.set(ip, t && t.until > now ? { ...t, n: t.n + 1 } : { n: 1, until: now + 600_000 });

    const form = await req.formData().catch(() => null);
    if (!form) return fail("Please fill in the form again.");
    const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
    if (text("website", 10)) return fail("Request refused."); // hidden field only bots fill in
    const job = text("job", 80), name = text("name", 80), phone = text("phone", 20), email = text("email", 120), about = text("about", 2000), social = text("social", 200);
    if (!JOBS.some((j) => j.title === job)) return fail("Please choose a job.");
    if (name.length < 2) return fail("Please enter your name.");
    if (!/^\+?[0-9 ()-]{10,20}$/.test(phone)) return fail("Please enter a full telephone number.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("Please enter a valid email address.");
    if (about.length < 10) return fail("Please tell us a little about your experience.");

    const application: Application = { id: crypto.randomUUID(), created: new Date().toISOString(), job, name, phone, email, about, ...(social && { social }) };

    const file = form.get("cv");
    let bytes: Uint8Array<ArrayBuffer> | null = null;
    if (file instanceof File && file.size) {
      if (file.size > CV_LIMIT) return fail("Your CV is too big. The limit is 3 MB.");
      const ext = file.name.split(".").pop()!.toLowerCase();
      bytes = new Uint8Array(await file.arrayBuffer());
      if (!Object.hasOwn(kinds, ext) || !kinds[ext].every((b, i) => bytes![i] === b)) return fail("Please attach your CV as a PDF or Word file.");
      application.cv = { key: `careers/cv/${application.id}.${ext}`, name: `CV-${name.replace(/[^A-Za-z0-9]+/g, "-")}.${ext}` };
      await r2("PUT", application.cv.key, bytes, "application/octet-stream");
    }

    try {
      await changeApplications((list) => {
        if (list.length >= 200) throw new Refused("We cannot take more applications online. Please call 07501 774197.");
        return [application, ...list];
      });
    } catch (e) {
      if (application.cv) await r2("DELETE", application.cv.key).catch(() => {});
      throw e;
    }
    await emailOwner(
      `Job application: ${job} from ${name}`,
      `${name} applied for ${job}.\nPhone: ${phone}\nEmail: ${email}\n${social ? `Social media: ${social}\n` : ""}\n${about}\n\n${application.cv ? "A CV was attached. " : ""}See it here: https://ogbebarber.co.uk/admin/applications`
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
