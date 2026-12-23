import { getServicePhotos } from "@/lib/service-photos";
import ServicePhotos from "./ServicePhotos";

export default async function Page() {
  return <ServicePhotos initial={await getServicePhotos()} />;
}
