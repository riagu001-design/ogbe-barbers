import { readPhoto } from "@/lib/team";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9-]{36}\.jpg$/.test(name)) return new Response("Not found", { status: 404 });
  const res = await readPhoto(name);
  if (!res) return new Response("Not found", { status: 404 });
  return new Response(res.body, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
}
