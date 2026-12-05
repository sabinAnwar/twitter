import { revalidateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { EXPLORE_TAG } from "@/lib/explore";
import { makeSureDbIsReady } from "@/lib/db";
import { clearFeedCache } from "@/lib/tweets";
import { visibleTweets } from "@/lib/visibility";
import { Comment } from "@/models/Comment";
import { Tweet } from "@/models/Tweet";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/tweets/<id>  →  public
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  await makeSureDbIsReady();
  // Without the image bytes: the picture has its own route (/api/tweets/<id>/image)
  const tweet = await Tweet.findOne({ _id: id, ...visibleTweets }).select("-image.data");
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  return Response.json(tweet);
}

// PATCH /api/tweets/<id>  with body { "type": "up" } or { "type": "down" }
// Stretch goal: voting now needs a login too.
export async function PATCH(request: Request, { params }: RouteContext) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  const { type }: { type?: unknown } = await request.json();
  const field =
    type === "up" ? "upvotes" : type === "down" ? "downvotes" : null;

  if (!field) {
    return Response.json(
      { error: 'type must be "up" or "down"' },
      { status: 400 },
    );
  }

  await makeSureDbIsReady();
  const tweet = await Tweet.findOneAndUpdate(
    { _id: id, ...visibleTweets },
    { $inc: { [field]: 1 } }, // "increase this field by 1", inside the DB
    { returnDocument: "after", projection: { "image.data": 0 } }, // the tweet AFTER the update
  );

  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  return Response.json(tweet);
}

// DELETE /api/tweets/<id>  →  logged in AND only your own tweets
export async function DELETE(_request: Request, { params }: RouteContext) {
  // 1. Who are you?
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  await makeSureDbIsReady();

  // 2. Does it exist?
  const tweet = await Tweet.findById(id);
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  // 3. Is it yours?
  if (tweet.author !== authUser.username) {
    return Response.json(
      { error: "You can only delete your own tweets" },
      { status: 403 },
    );
  }

  await tweet.deleteOne();
  await Comment.deleteMany({ tweetId: tweet._id }); // its comments go too
  revalidateTag(EXPLORE_TAG, "max");
  await clearFeedCache();
  return Response.json({ message: "Tweet deleted successfully" });
}
