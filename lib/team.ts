import "server-only";
import { AwsClient } from "aws4fetch";
import type { Member } from "./team-types";

const DATA = "team/team.json";

export const storageReady = () => Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY);

// Private Cloudflare R2 bucket, reached through its S3-compatible address.
async function r2(method: "GET" | "PUT" | "DELETE", key: string, body?: BodyInit, type?: string) {
  const client = new AwsClient({ accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(), secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim(), service: "s3", region: "auto" });
  const base = process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID!.trim()}.r2.cloudflarestorage.com`;
  const res = await client.fetch(`${base}/${(process.env.R2_BUCKET || "ogbe-team").trim()}/${key}`, { method, body, cache: "no-store", headers: type ? { "Content-Type": type } : undefined });
  if (method === "GET" && res.status === 404) {
    // A missing bucket is a setup mistake, not an empty team.
    if (!(await res.clone().text()).includes("NoSuchBucket")) return null;
  }
  if (!res.ok) throw new Error(`Storage ${method} failed (${res.status})`);
  return res;
}

// Shown until the owner saves a first change in the editor.
const starter: Member[] = [
  { id: "french-man", name: "French Man", role: "Master Barber", specialities: "Skin Fade, Beard Trim", bio: "12+ years sculpting fades and signature cuts. Specialist in skin fades.", days: "", hours: "", photo: "/team/french-man.jpg", visible: true },
  { id: "mj", name: "MJ", role: "Barber", specialities: "", bio: "", days: "", hours: "", photo: "/team/mj.jpg", visible: true }
];

export async function getTeam(): Promise<Member[]> {
  if (!storageReady()) return starter;
  // A failed read must throw: falling back here could overwrite the saved team on the next save.
  const res = await r2("GET", DATA);
  return res ? res.json() : starter;
}

export async function saveTeam(team: Member[]) {
  await r2("PUT", DATA, JSON.stringify(team), "application/json");
}

export async function savePhoto(file: File) {
  const name = `${crypto.randomUUID()}.jpg`;
  await r2("PUT", `team/photos/${name}`, await file.arrayBuffer(), "image/jpeg");
  return `/api/team-photo/${name}`;
}

export async function readPhoto(name: string) {
  return storageReady() ? r2("GET", `team/photos/${name}`) : null;
}

export async function removePhoto(url: string) {
  if (url.startsWith("/api/team-photo/")) await r2("DELETE", `team/photos/${url.split("/").pop()}`);
}
