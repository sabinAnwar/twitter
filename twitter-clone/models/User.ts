// models/User.ts
import { Schema, model, models, Model } from "mongoose";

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

export const User: Model<IUser> =
  (models.User as Model<IUser>) ?? model<IUser>("User", UserSchema);
