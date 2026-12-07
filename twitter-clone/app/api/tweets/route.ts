import { revalidateTag } from "next/cache";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { EXPLORE_TAG } from "@/lib/explore";
import { updateHashtagCounts } from "@/lib/hashtag-store";
import { extractHashtags } from "@/lib/hashtags";
import { clearFeedCache, readTweetsWithCacheStatus, toTweet } from "@/lib/tweets";
import { Tweet } from "@/models/Tweet";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB (the browser shrinks images before uploading)

// GET /api/tweets  →  public: all tweets, newest first (without image bytes).
// The X-Cache header shows whether the answer came from Redis (HIT) or MongoDB (MISS).
export async function GET() {
  try {
    const { tweets, cache } = await readTweetsWithCacheStatus();
    return Response.json(tweets, { headers: { "X-Cache": cache } });
  } catch {
    return Response.json({ error: "Error fetching tweets" }, { status: 500 });
  }
}

// A picture size has to be a sensible whole number, otherwise use a default
function size(value: FormDataEntryValue | null, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= 10000 ? n : fallback;
}

// POST /api/tweets  →  requires a login.
// Accepts JSON { content } or FormData (content, image, width, height).
export async function POST(request: Request) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let content: unknown;
  let file: File | null = null;
  let width = 1200;
  let height = 900;
  let hasFaces = true; // unknown → treat as "shows people" (hidden from everyone)

  try {
    if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const form = await request.formData();
      content = form.get("content") ?? "";
      const image = form.get("image");
      if (image instanceof File && image.size > 0) file = image;
      width = size(form.get("width"), width);
      height = size(form.get("height"), height);
      hasFaces = form.get("hasFaces") !== "false";
    } else {
      const body: { content?: unknown } = await request.json();
      content = body.content;
    }
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const text = typeof content === "string" ? content.trim() : "";
  if (!text && !file) {
    return Response.json({ error: "Write something or add an image" }, { status: 400 });
  }
  if (file && !IMAGE_TYPES.includes(file.type)) {
    return Response.json({ error: "Only JPEG, PNG, WebP or GIF images" }, { status: 400 });
  }
  if (file && file.size > MAX_IMAGE_BYTES) {
    return Response.json({ error: "The image is too big (max 3 MB)" }, { status: 413 });
  }

  const hashtags = extractHashtags(text);

  await makeSureDbIsReady();
  try {
    const tweet = await Tweet.create({
      content: text,
      hashtags,
      // The author comes from the verified token, NOT from the request body.
      author: authUser.username,
      image: file
        ? {
            data: Buffer.from(await file.arrayBuffer()),
            contentType: file.type,
            width,
            height,
            hasFaces,
          }
        : undefined,
    });
    await updateHashtagCounts([], hashtags);
    revalidateTag(EXPLORE_TAG, "max"); // the Explore page re-builds on its next visit
    await clearFeedCache(); // and Redis forgets the old feed
    return Response.json(toTweet(tweet), { status: 201 });
  } catch (error) {
    // e.g. content too long → Mongoose validation error
    const message = error instanceof Error ? error.message : "Error creating tweet";
    return Response.json({ error: message }, { status: 400 });
  }
}
