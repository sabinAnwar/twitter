// GET /api/tweets/<id>/image  →  the picture of a tweet (public)
import { isValidObjectId } from "mongoose";
import { makeSureDbIsReady } from "@/lib/db";
import { visibleTweets } from "@/lib/visibility";
import { Tweet } from "@/models/Tweet";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  await makeSureDbIsReady();
  const tweet = await Tweet.findOne({ _id: id, ...visibleTweets }).select("image");
  if (!tweet?.image?.data) {
    return Response.json({ error: "Image not found" }, { status: 404 });
  }

  return new Response(new Uint8Array(tweet.image.data), {
    headers: {
      "Content-Type": tweet.image.contentType,
      // A tweet's image never changes, so the browser may keep it for a long time
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
