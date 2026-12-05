// Shared logic for the like and dislike routes.
import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { clearFeedCache } from "@/lib/tweets";
import { visibleTweets } from "@/lib/visibility";
import { Tweet } from "@/models/Tweet";

export type ReactionKind = "like" | "dislike";

export async function reactToTweet(id: string, kind: ReactionKind) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  await makeSureDbIsReady();
  const me = authUser.id; // the user id from the token (stored as an ObjectId)
  const field = kind === "like" ? "likedBy" : "dislikedBy";
  const other = kind === "like" ? "dislikedBy" : "likedBy";

  // Is my username already in this array?
  const already = await Tweet.exists({ _id: id, [field]: me, ...visibleTweets });

  // Toggle: take it back if it is there. Otherwise add it ($addToSet adds
  // the name only once) and remove me from the opposite list.
  const update = already
    ? { $pull: { [field]: me } }
    : { $addToSet: { [field]: me }, $pull: { [other]: me } };

  const tweet = await Tweet.findOneAndUpdate({ _id: id, ...visibleTweets }, update, {
    returnDocument: "after",
    projection: { likedBy: 1, dislikedBy: 1 },
  });
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  await clearFeedCache(); // like counts in the cached feed are now outdated

  return Response.json({
    liked: tweet.likedBy.some((id) => id.toString() === me),
    disliked: tweet.dislikedBy.some((id) => id.toString() === me),
  });
}
