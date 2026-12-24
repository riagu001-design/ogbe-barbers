import "server-only";
import { AwsClient } from "aws4fetch";
import type { Member } from "./team-types";

const DATA = "team/team.json";

export const storageReady = () => Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY);

const s3 = () => new AwsClient({ accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(), secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim(), service: "s3", region: "auto" });
const address = (key: string) => `${process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID!.trim()}.r2.cloudflarestorage.com`}/${(process.env.R2_BUCKET || "ogbe-team").trim()}/${key}`;

// A temporary direct link, so large files skip the website's upload size limit.
export async function presign(method: "GET" | "PUT", key: string, seconds: number, type?: string) {
  const url = `${address(key)}?X-Amz-Expires=${seconds}`;
  const signed = await s3().sign(url, { method, headers: type ? { "Content-Type": type } : undefined, aws: { signQuery: true, allHeaders: true } });
  return signed.url;
}

// Private Cloudflare R2 bucket, reached through its S3-compatible address.
export async function r2(method: "GET" | "PUT" | "DELETE", key: string, body?: BodyInit, type?: string, extra?: Record<string, string>) {
  const client = s3();
  const url = address(key);
  const signed = await client.sign(url, { method, body, headers: { ...(type ? { "Content-Type": type } : {}), ...extra } });
  // Send the original body, not the signed Request: that one goes out as a stream with no length, which R2 rejects (411).
  // The signal stops Next.js reusing an earlier read while a page is rendering, which would break saving twice.
  const res = await fetch(signed.url, { method, body, cache: "no-store", headers: signed.headers, signal: AbortSignal.timeout(15_000) });
  if (method === "GET" && res.status === 404) {
    // A missing bucket is a setup mistake, not an empty team.
    if (!(await res.clone().text()).includes("NoSuchBucket")) return null;
  }
  if (!res.ok) throw new Error(`Storage ${method} failed (${res.status})`);
  return res;
}

// Shown until the owner saves a first change in the editor.
const starter: Member[] = [
  {
    "id": "lead-master-barber",
    "name": "Kwame",
    "nickname": "The Precision Architect",
    "label": "LEAD",
    "role": "Founder & Lead Master Barber",
    "specialities": "Skin Fades & Tapers, Signature Beard Sculpting, Hot Towel Razor Shaves, Hair Relaxing & Colour Tinting",
    "bio": "With over 12 years of master craftsmanship across London and the West Midlands, Kwame established OGBE Barbers & Salon on Bridge Street to fuse African cultural excellence with modern luxury grooming.",
    "days": "Monday – Saturday",
    "hours": "9:00 AM – 8:30 PM",
    "photo": "",
    "visible": true
  },
  {
    "id": "senior-barber-fade",
    "name": "Marcus",
    "nickname": "Fade Specialist",
    "label": "BARBER",
    "role": "Senior Barber & Grooming Specialist",
    "specialities": "Drop & Low Skin Fades, Precision Shape-Ups, Beard Styling & Maintenance, Youth & Senior Citizen Cuts",
    "bio": "Marcus brings surgical accuracy to clippers, specializing in modern geometric shape-ups, classic afro tapers, and tailored youth styling.",
    "days": "Tuesday – Sunday",
    "hours": "Tuesday–Sat: 9:00 AM – 8:30 PM | Sun: 10:00 AM – 6:30 PM",
    "photo": "",
    "visible": true
  },
  {
    "id": "lead-braid-loc-stylist",
    "name": "Amara",
    "nickname": "Loc & Braid Queen",
    "label": "STYLIST",
    "role": "Lead Braider & Loc Specialist",
    "specialities": "Knotless & Box Braids, Boho & Two-Step Boho Braids, Ghana Weaving & Didi, Dread Loc Retwisting & Repair",
    "bio": "Amara is a master of natural hair textures and protective styling, creating tension-free, long-lasting braids and healthy loc maintenance.",
    "days": "Monday – Saturday",
    "hours": "9:00 AM – 8:00 PM",
    "photo": "",
    "visible": true
  },
  {
    "id": "protective-hairstylist",
    "name": "Zara",
    "nickname": "Natural Hair Artisan",
    "label": "STYLIST",
    "role": "Creative Hair Stylist & Colorist",
    "specialities": "Fulani & Feed-in Braids, Twists & Crochet Styling, Children’s Braids with Beads, Deep Conditioning Wash & Blowdry",
    "bio": "Specializing in gentle styling for women and children, Zara combines modern beauty aesthetics with authentic African hair weaving techniques.",
    "days": "Wednesday – Sunday",
    "hours": "Wed–Sat: 9:30 AM – 7:30 PM | Sun: 10:00 AM – 6:00 PM",
    "photo": "",
    "visible": true
  }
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
