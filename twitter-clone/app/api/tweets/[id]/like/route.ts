import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";

type RouteContext = { params: Promise<{ id: string }> };

// POST /api/tweets/<id>/like  →  like the tweet, or unlike it if you already did
export async function POST(_request: Request, { params }: RouteContext) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  await makeSureDbIsReady();

  // Is my username already in the likedBy array?
  const alreadyLiked = await Tweet.exists({
    _id: id,
    likedBy: authUser.username,
  });

  // $addToSet adds the name only if it is not there yet, $pull removes it.
  // Milestone 3
  const update = alreadyLiked
    ? { $pull: { likedBy: authUser.username } }
    : { $addToSet: { likedBy: authUser.username } };

  const tweet = await Tweet.findByIdAndUpdate(id, update, {
    returnDocument: "after",
  });
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  return Response.json({ liked: !alreadyLiked });
}
