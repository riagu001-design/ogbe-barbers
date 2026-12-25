// Shrinks phone photos before upload.
export async function shrink(file: File, max = 1000): Promise<Blob> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", 0.85));
}

