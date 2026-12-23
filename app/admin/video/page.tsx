import { getVideo } from "@/lib/video";
import VideoEditor from "./VideoEditor";

export default async function EditVideoPage() {
  return <VideoEditor initial={await getVideo()} />;
}
