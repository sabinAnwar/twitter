// What a tweet looks like in the browser (plain JSON, no Mongoose objects)
export interface Tweet {
  _id: string;
  content: string;
  author: string;
  likedBy: string[]; // user ids
  dislikedBy: string[]; // user ids
  // Only the size: the picture itself is loaded from /api/tweets/<id>/image
  image: { width: number; height: number } | null;
  commentCount: number;
  createdAt: string;
}

export interface Comment {
  _id: string;
  tweetId: string;
  author: string;
  content: string;
  createdAt: string;
}
