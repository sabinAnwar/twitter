// Shared logic for the like and dislike routes.
import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { notifyLike, removeLikeNotification } from "@/lib/notifications";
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
  // Who clicked? Their id comes from the login token, never from the browser.
  const clickerId = authUser.id;
  const clickedList = kind === "like" ? "likedBy" : "dislikedBy";
  const oppositeList = kind === "like" ? "dislikedBy" : "likedBy";
  const alreadyClicked = await Tweet.exists({ _id: id, [clickedList]: clickerId, ...visibleTweets });

  // Add my id to the list and remove me from the opposite list.
  const update = alreadyClicked? { $pull: { [clickedList]: clickerId }}: { $addToSet: { [clickedList]: clickerId }, $pull: { [oppositeList]: clickerId } };
  const tweet = await Tweet.findOneAndUpdate(
    { _id: id, ...visibleTweets },
    update,
    {
      returnDocument: "after",
      projection: { likedBy: 1, dislikedBy: 1, author: 1, content: 1 },
    },
  );
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  await clearFeedCache(); // like counts in the cached feed are now outdated

  const liked = tweet.likedBy.some((id) => id.toString() === clickerId);
  const disliked = tweet.dislikedBy.some((id) => id.toString() === clickerId);

  // Tell the author about a new like. Dislikes don't notify anyone (that would just be mean).
  if (kind === "like" && liked) {
    await notifyLike(tweet.author, authUser.username, tweet._id, tweet.content);
  } else if (!liked) {
    // Unliked, or switched to a dislike: the like notification goes away
    await removeLikeNotification(authUser.username, tweet._id);
  }

  return Response.json({ liked, disliked });
}
