import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { removeCommentNotification } from "@/lib/notifications";
import { clearFeedCache } from "@/lib/tweets";
import { Comment } from "@/models/Comment";

type RouteContext = { params: Promise<{ id: string }> };

// DELETE /api/comments/<id>  →  logged in AND only your own comments
export async function DELETE(_request: Request, { params }: RouteContext) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid comment id" }, { status: 400 });
  }

  await makeSureDbIsReady();
  const comment = await Comment.findById(id);
  if (!comment) {
    return Response.json({ error: "Comment not found" }, { status: 404 });
  }
  if (comment.author !== authUser.username) {
    return Response.json({ error: "You can only delete your own comments" }, { status: 403 });
  }

  await comment.deleteOne();
  await removeCommentNotification(comment._id);
  await clearFeedCache();
  return Response.json({ message: "Comment deleted" });
}
