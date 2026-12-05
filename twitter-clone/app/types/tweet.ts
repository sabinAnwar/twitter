export interface Tweet {
  _id: string;
  content: string;
  author: string;
  upvotes: number;
  downvotes: number;
  likedBy: string[];
  createdAt: string;
}

