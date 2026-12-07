import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { notifyComment } from "@/lib/notifications";
import { visibleTweets } from "@/lib/visibility";
import { clearFeedCache, readComments, toComment } from "@/lib/tweets";
import { Comment } from "@/models/Comment";
import { Tweet } from "@/models/Tweet";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/tweets/<id>/comments  →  public: the comments of a tweet, oldest first
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }
  return Response.json(await readComments(id));
}

// POST /api/tweets/<id>/comments  with { content }  →  requires a login
export async function POST(request: Request, { params }: RouteContext) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  const body: { content?: unknown } = await request.json().catch(() => ({}));
  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) {
    return Response.json({ error: "A comment cannot be empty" }, { status: 400 });
  }

  await makeSureDbIsReady();
  const tweet = await Tweet.findOne({ _id: id, ...visibleTweets }).select("author");
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  try {
    const comment = await Comment.create({
      tweetId: id,
      author: authUser.username, // from the token, never from the body
      content,
    });
    await clearFeedCache(); // the comment count changed
    await notifyComment(tweet.author, authUser.username, tweet._id, comment._id, content);
    return Response.json(toComment(comment), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error creating comment";
    return Response.json({ error: message }, { status: 400 });
  }
}
