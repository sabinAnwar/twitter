// What a tweet looks like in the browser (plain JSON, no Mongoose objects)
export interface Tweet {
  _id: string;
  content: string;
  author: string;
  likedBy: string[]; 
  dislikedBy: string[]; 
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

export interface AppNotification {
  _id: string;
  actor: string;
  type: "like" | "comment";
  tweetId: string;
  text: string; // the comment, or the start of the liked tweet
  read: boolean;
  createdAt: string;
}
