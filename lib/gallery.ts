import "server-only";
import { starterPhotos, type Photo } from "./gallery-types";
import { change, read } from "./staff";
import { storageReady } from "./team";

const DATA = "gallery/photos.json";
export const getGallery = async () => (storageReady() ? (await read<Photo[]>(DATA, starterPhotos)).data : starterPhotos);
export const changeGallery = (edit: (list: Photo[]) => Photo[]) => change<Photo[]>(DATA, starterPhotos, edit);
