import { signedIn } from "@/lib/auth";
import { getGallery } from "@/lib/gallery";
import GalleryEditor from "./GalleryEditor";

export default async function Page() {
  if (!(await signedIn())) return null;
  return <GalleryEditor initial={await getGallery()} />;
}
