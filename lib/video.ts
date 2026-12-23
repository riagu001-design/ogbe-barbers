import "server-only";
import { r2, storageReady } from "./team";

export type Video = { key: string; title: string };
const DATA = "video/current.json";

export async function getVideo(): Promise<Video | null> {
  if (!storageReady()) return null;
  const res = await r2("GET", DATA);
  return res ? res.json() : null;
}

export async function setVideo(video: Video | null) {
  if (video) await r2("PUT", DATA, JSON.stringify(video), "application/json");
  else await r2("DELETE", DATA);
}
