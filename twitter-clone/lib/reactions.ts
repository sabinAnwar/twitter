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
      projection: { likedBy: 1, dislikedBy: 1 },
    },
  );
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }
  await clearFeedCache(); // like counts in the cached feed are now outdated
  console.log("likedBy:", tweet.likedBy, "clickerId:", clickerId, "dislikedBy:", tweet.dislikedBy);

  return Response.json({
    liked: tweet.likedBy.some((id) => id.toString() === clickerId),
    disliked: tweet.dislikedBy.some((id) => id.toString() === clickerId),
  });
}
