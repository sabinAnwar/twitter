// app/api/likes/route.ts
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";

// GET /api/likes  →  the ids of all tweets the logged-in user liked
export async function GET() {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const tweets = await Tweet.find({ likedBy: authUser.username }).select("_id");

  return Response.json({
    likedTweetIds: tweets.map((tweet) => tweet._id.toString()),
  });
}
