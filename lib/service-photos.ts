import "server-only";
import { change, read } from "./staff";

const DATA = "services/photos.json";
export const getServicePhotos = async () => (await read<Record<string, string>>(DATA, {})).data;

// Saves the new address (or removes it) and returns the one it replaced.
export async function setServicePhoto(name: string, url: string) {
  let old = "";
  await change<Record<string, string>>(DATA, {}, (all) => {
    old = all[name] ?? "";
    const next = { ...all };
    if (url) next[name] = url;
    else delete next[name];
    return next;
  });
  return old;
}
