// Creating and removing notifications. Called from the like and comment routes.
import type { Types } from "mongoose";
import { Notification } from "@/models/Notification";

type Id = string | Types.ObjectId;

const PREVIEW_LENGTH = 80;

function preview(text: string): string {
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text;
}

// Liking your own tweet or commenting on it doesn't notify you.
export async function notifyLike(recipient: string, actor: string, tweetId: Id, tweetText: string) {
  if (recipient === actor) return;
  try {
    // One like notification per person per tweet: unlike + like again just
    // refreshes it (updatedAt moves to now), so clicking many times doesn't spam the author.
    await Notification.updateOne(
      { recipient, actor, type: "like", tweetId },
      { text: preview(tweetText), read: false },
      { upsert: true },
    );
  } catch (error) {
    console.error("notifyLike failed:", error);
  }
}

// Taking the like back removes its notification again.
export async function removeLikeNotification(actor: string, tweetId: Id) {
  try {
    await Notification.deleteOne({ actor, type: "like", tweetId });
  } catch (error) {
    console.error("removeLikeNotification failed:", error);
  }
}

export async function notifyComment(
  recipient: string,
  actor: string,
  tweetId: Id,
  commentId: Id,
  commentText: string,
) {
  if (recipient === actor) return;
  try {
    await Notification.create({
      recipient,
      actor,
      type: "comment",
      tweetId,
      commentId,
      text: preview(commentText),
    });
  } catch (error) {
    console.error("notifyComment failed:", error);
  }
}

export async function removeCommentNotification(commentId: Id) {
  try {
    await Notification.deleteOne({ commentId });
  } catch (error) {
    console.error("removeCommentNotification failed:", error);
  }
}

// The tweet is gone, so links to it would be broken.
export async function removeTweetNotifications(tweetId: Id) {
  try {
    await Notification.deleteMany({ tweetId });
  } catch (error) {
    console.error("removeTweetNotifications failed:", error);
  }
}
