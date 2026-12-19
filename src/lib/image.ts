/**
 * Shrink a chosen photo to a small JPEG so avatars stay light in IndexedDB.
 * Honors the photo's EXIF orientation.
 */
export async function resizeImage(file: File, maxSize = 512): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("That file is not an image.");

  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process that image.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not process that image."))),
      "image/jpeg",
      0.85,
    );
  });
}
