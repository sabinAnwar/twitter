import { Schema, model, models, deleteModel, Model } from "mongoose";

export interface IUser {
  username: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true, // MongoDB refuses a second user with the same name
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [20, "Username cannot be more than 20 characters"],
    },
    // We never store the password itself, only its bcrypt hash
    passwordHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

// Rebuilt on hot reload in development, so schema changes apply (see models/Tweet.ts)
if (process.env.NODE_ENV !== "production" && models.User) deleteModel("User");
export const User: Model<IUser> =
  (models.User as Model<IUser>) ?? model<IUser>("User", UserSchema);
