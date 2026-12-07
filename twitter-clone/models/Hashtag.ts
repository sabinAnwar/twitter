// The hashtags "table": one document per tag with how many tweets use it.
// The tweets themselves also store their tags (Tweet.hashtags) for searching.
import { Schema, model, models, deleteModel, Model } from "mongoose";

export interface IHashtag {
  tag: string; // lowercase, without the "#"
  count: number; // how many tweets use it right now
  createdAt: Date;
  updatedAt: Date; // last time a tweet with this tag was posted or edited
}

const HashtagSchema = new Schema<IHashtag>(
  {
    tag: { type: String, required: true, unique: true, lowercase: true, trim: true },
    count: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

// "Trending" = most used first
HashtagSchema.index({ count: -1, updatedAt: -1 });

// Rebuilt on hot reload in development, so schema changes apply (see models/Tweet.ts)
if (process.env.NODE_ENV !== "production" && models.Hashtag) deleteModel("Hashtag");
export const Hashtag: Model<IHashtag> =
  (models.Hashtag as Model<IHashtag>) ?? model<IHashtag>("Hashtag", HashtagSchema);
