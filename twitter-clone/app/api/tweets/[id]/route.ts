import { revalidateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { EXPLORE_TAG } from "@/lib/explore";
import { makeSureDbIsReady } from "@/lib/db";
import { updateHashtagCounts } from "@/lib/hashtag-store";
import { extractHashtags } from "@/lib/hashtags";
import { removeTweetNotifications } from "@/lib/notifications";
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

// PUT /api/tweets/<id>  with body { "content": "new text" }
// Edit the text → logged in AND only your own tweets (same checks as DELETE)
export async function PUT(request: Request, { params }: RouteContext) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  let content: unknown;
  try {
    ({ content } = await request.json());
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (typeof content !== "string") {
    return Response.json({ error: "content must be a string" }, { status: 400 });
  }
  const text = content.trim();

  await makeSureDbIsReady();
  const tweet = await Tweet.findById(id).select("-image.data");
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  if (tweet.author !== authUser.username) {
    return Response.json(
      { error: "You can only edit your own tweets" },
      { status: 403 },
    );
  }
  const hashtags = extractHashtags(text);

  // Same rule as creating: text OR an image
  if (!text && !tweet.image) {
    return Response.json({ error: "Write something or add an image" }, { status: 400 });
  }

  try {
    // runValidators: the schema check (max 280 characters) runs on updates too
    await Tweet.updateOne({ _id: id }, { content: text, hashtags }, { runValidators: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error editing tweet";
    return Response.json({ error: message }, { status: 400 });
  }

  await updateHashtagCounts(extractHashtags(tweet.content), hashtags); // tags of the old text → new text
  revalidateTag(EXPLORE_TAG, "max");
  await clearFeedCache();
  return Response.json({ content: text });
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
  await removeTweetNotifications(tweet._id); // and the notifications about it
  await updateHashtagCounts(extractHashtags(tweet.content), []); // its hashtags lose one tweet
  revalidateTag(EXPLORE_TAG, "max");
  await clearFeedCache();
  return Response.json({ message: "Tweet deleted successfully" });
}
