// Browser only.
// Make a picture smaller before uploading it: big screenshots are often 2-3 MB,
// after this they are usually 150-400 KB and still look sharp.

export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
  previewUrl: string; // a temporary URL to show the picture before it is posted
};

export async function prepareImage(file: File, maxSize = 1600): Promise<PreparedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  // Draw the picture smaller on an invisible canvas...
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not read the image");
  ctx.fillStyle = "#ffffff"; // transparent parts of a PNG become white, not black
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // ...and save it as a JPEG
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("Could not read the image");

  return { blob, width, height, previewUrl: URL.createObjectURL(blob) };
}
