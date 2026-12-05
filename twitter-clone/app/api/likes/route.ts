import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { visibleTweets } from "@/lib/visibility";
import { Tweet } from "@/models/Tweet";

// GET /api/likes  →  the ids of all tweets the logged-in user liked or disliked
export async function GET() {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const me = authUser.id; // likedBy / dislikedBy store user ids
  const [liked, disliked] = await Promise.all([
    Tweet.find({ likedBy: me, ...visibleTweets }).select("_id"),
    Tweet.find({ dislikedBy: me, ...visibleTweets }).select("_id"),
  ]);

  return Response.json({
    likedTweetIds: liked.map((tweet) => tweet._id.toString()),
    dislikedTweetIds: disliked.map((tweet) => tweet._id.toString()),
  });
}
