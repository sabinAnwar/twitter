// A reply to a tweet. Each comment points to its tweet with tweetId.
import { Schema, model, models, deleteModel, Model, Types } from "mongoose";

export interface IComment {
  tweetId: Types.ObjectId;
  author: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    tweetId: {
      type: Schema.Types.ObjectId,
      ref: "Tweet",
      required: true,
      index: true, // we often look up "all comments of this tweet"
    },
    author: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: [280, "A comment cannot be longer than 280 characters"],
    },
  },
  { timestamps: true },
);

// Rebuilt on hot reload in development, so schema changes apply (see models/Tweet.ts)
if (process.env.NODE_ENV !== "production" && models.Comment) deleteModel("Comment");
export const Comment: Model<IComment> =
  (models.Comment as Model<IComment>) ?? model<IComment>("Comment", CommentSchema);
