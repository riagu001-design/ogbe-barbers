import { NextResponse } from "next/server";
import { signedIn } from "@/lib/auth";
import { currentCustomer, readCustomerPhoto, saveCustomerPhoto } from "@/lib/customers";
import { caught, fail } from "@/lib/respond";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f]{18}$/.test(id) || !((await signedIn()) || (await currentCustomer())?.id === id)) return fail("Not found.", 404);
  const photo = await readCustomerPhoto(id);
  if (!photo) return fail("Not found.", 404);
  return new NextResponse(await photo.arrayBuffer(), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}

export async function POST(req: Request) {
  try {
    const me = await currentCustomer();
    if (!me) return fail("Please sign in again.", 401);
    const file = (await req.formData()).get("photo");
    if (!(file instanceof File) || !file.size || file.size > 2_000_000) return fail("That photo could not be used. Try another one.");
    const bytes = await file.arrayBuffer();
    const head = new Uint8Array(bytes.slice(0, 3));
    if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) return fail("That photo could not be used. Try another one.");
    await saveCustomerPhoto(me.id, bytes);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return caught(e);
  }
}
