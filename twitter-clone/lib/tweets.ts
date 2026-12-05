// Read tweets and comments straight from the database. Used by Server Components
// (they run on the server, so they don't need to call our own API) and by API routes.
import { isValidObjectId } from "mongoose";
import { makeSureDbIsReady } from "@/lib/db";
import { visibleTweets } from "@/lib/visibility";
import { Comment as CommentModel } from "@/models/Comment";
import { Tweet as TweetModel } from "@/models/Tweet";
import type { Comment, Tweet } from "@/app/types/tweet";

// The fields we need from a tweet document (works for .lean() results and documents)
type TweetDoc = {
  _id: { toString(): string };
  content?: string;
  author: string;
  likedBy?: string[];
  dislikedBy?: string[];
  image?: { width?: number; height?: number } | null;
  createdAt: Date;
};

type CommentDoc = {
  _id: { toString(): string };
  tweetId: { toString(): string };
  author: string;
  content: string;
  createdAt: Date;
};

// A Mongoose document has ObjectIds, Dates and Buffers. Client Components can only
// receive plain JSON, so we turn it into our simple Tweet type.
export function toTweet(doc: TweetDoc, commentCount = 0): Tweet {
  return {
    _id: doc._id.toString(),
    content: doc.content ?? "",
    author: doc.author,
    likedBy: doc.likedBy ?? [],
    dislikedBy: doc.dislikedBy ?? [],
    image:
      doc.image?.width && doc.image?.height
        ? { width: doc.image.width, height: doc.image.height }
        : null,
    commentCount,
    createdAt: doc.createdAt.toISOString(),
  };
}

export function toComment(doc: CommentDoc): Comment {
  return {
    _id: doc._id.toString(),
    tweetId: doc.tweetId.toString(),
    author: doc.author,
    content: doc.content,
    createdAt: doc.createdAt.toISOString(),
  };
}

// How many comments each tweet has: { "<tweetId>": 3, ... }
async function commentCounts(): Promise<Map<string, number>> {
  const groups: { _id: { toString(): string }; count: number }[] =
    await CommentModel.aggregate([{ $group: { _id: "$tweetId", count: { $sum: 1 } } }]);
  return new Map(groups.map((g) => [g._id.toString(), g.count]));
}

// All tweets, newest first (server-side rendering of the home feed).
// "-image.data" = leave out the image bytes, the list only needs the size.
export async function readTweets(): Promise<Tweet[]> {
  await makeSureDbIsReady();
  const [docs, counts] = await Promise.all([
    TweetModel.find(visibleTweets).select("-image.data").sort({ createdAt: -1 }).lean(),
    commentCounts(),
  ]);
  return docs.map((doc) => toTweet(doc, counts.get(doc._id.toString()) ?? 0));
}

// Find one tweet by its MongoDB _id, or null if it doesn't exist
export async function readTweet(id: string): Promise<Tweet | null> {
  // A malformed id would make Mongoose throw, so treat it as "not found"
  if (!isValidObjectId(id)) {
    return null;
  }

  await makeSureDbIsReady();
  const [doc, count] = await Promise.all([
    TweetModel.findOne({ _id: id, ...visibleTweets }).select("-image.data").lean(),
    CommentModel.countDocuments({ tweetId: id }),
  ]);
  return doc ? toTweet(doc, count) : null;
}

// The comments of one tweet, oldest first (like a conversation)
export async function readComments(tweetId: string): Promise<Comment[]> {
  if (!isValidObjectId(tweetId)) {
    return [];
  }
  await makeSureDbIsReady();
  const docs = await CommentModel.find({ tweetId }).sort({ createdAt: 1 }).lean();
  return docs.map(toComment);
}
