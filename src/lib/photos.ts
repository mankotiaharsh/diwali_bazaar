/**
 * Shrink a photo in the browser before uploading: much faster on mobile data, and the server
 * re-checks and re-encodes it anyway. Rotation from the camera is applied so photos stay upright.
 */
const MAX_SIDE = 1600;

export class PhotoError extends Error {}

export async function shrinkForUpload(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name)) {
    throw new PhotoError(`"${file.name}" isn't a photo.`);
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PhotoError(`Couldn't read "${file.name}". Try a JPEG or PNG photo.`);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PhotoError("Your browser can't prepare photos for upload.");
  ctx.fillStyle = "#fff"; // transparent PNGs get a white background, like on the server
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
  if (!blob) throw new PhotoError(`Couldn't prepare "${file.name}". Please try another photo.`);
  return blob;
}
