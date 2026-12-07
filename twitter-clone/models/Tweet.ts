import { Schema, model, models, deleteModel, Model, Types } from "mongoose";

// GET /api/tweets/<id>/image, so lists of tweets never carry the heavy data.
export interface ITweetImage {
  data: Buffer;
  contentType: string;
  width: number;
  height: number;
  hasFaces?: boolean; // true → hidden from everyone (lib/visibility.ts)
}

// 1. The INTERFACE: what a tweet looks like, for TypeScript
export interface ITweet {
  content: string;
  author: string;
  upvotes: number;
  downvotes: number;
  likedBy: Types.ObjectId[]; // ids of the users who liked it
  dislikedBy: Types.ObjectId[];
  hashtags: string[]; // lowercase tags from the text, without "#"
  image?: ITweetImage;
  createdAt: Date;
  updatedAt: Date;
}

const TweetImageSchema = new Schema<ITweetImage>(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    hasFaces: { type: Boolean, default: false },
  },
  { _id: false },
);

// 2. The SCHEMA: the blueprint that Mongoose enforces at runtime
const TweetSchema = new Schema<ITweet>(
  {
   
    // The POST route checks that there is text OR an image.
    content: {
      type: String,
      default: "",
      maxlength: [280, "A tweet cannot be longer than 280 characters"],
    },
    author: {
      type: String,
      default: "anonymous",
    },
    // Milestone 3 counters (still in the API: PATCH /api/tweets/<id>)
    upvotes: {
      type: Number,
      default: 0,
    },
    downvotes: {
      type: Number,
      default: 0,
    },
    // Milestone 4: one like per user, and you can take it back.
    // We store the user's id (not the name): ids never change and point to
    // the User document (ref), so .populate("likedBy") could load the users.
    likedBy: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    // Same idea for dislikes. A user is in likedBy OR dislikedBy, never both.
    dislikedBy: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    // Saved from the text on create/edit (lib/hashtags.ts), so "all tweets
    // with #nextjs" is a quick indexed lookup instead of searching every text.
    hashtags: {
      type: [String],
      default: [],
      index: true,
    },
    image: {
      type: TweetImageSchema,
      default: undefined,
    },
  },
  { timestamps: true },
);

// 3. The MODEL
// In development, hot reloading runs this file again but Mongoose still has
// the OLD model in memory. Reusing it (`models.Tweet ?? ...`) would silently
// keep an old schema after you change it (e.g. likedBy: names -> ids), so we
// drop it in development and build it again with the current schema.
// In production the model is created once and then reused (`models.Tweet ??`),
// because Next.js may load this file more than once during the build.
if (process.env.NODE_ENV !== "production" && models.Tweet) deleteModel("Tweet");
export const Tweet: Model<ITweet> =
  (models.Tweet as Model<ITweet>) ?? model<ITweet>("Tweet", TweetSchema);
