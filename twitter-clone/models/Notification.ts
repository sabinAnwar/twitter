// "Someone liked / commented on your tweet." One document per event.
import { Schema, model, models, deleteModel, Model, Types } from "mongoose";

export type NotificationType = "like" | "comment";

export interface INotification {
  recipient: string; 
  actor: string; 
  type: NotificationType;
  tweetId: Types.ObjectId;
  commentId?: Types.ObjectId; // only for "comment"
  text?: string; 
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: { type: String, required: true },
    actor: { type: String, required: true },
    type: { type: String, enum: ["like", "comment"], required: true },
    tweetId: { type: Schema.Types.ObjectId, ref: "Tweet", required: true, index: true },
    commentId: { type: Schema.Types.ObjectId, ref: "Comment" },
    text: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);


NotificationSchema.index({ recipient: 1, updatedAt: -1 });

// Rebuilt on hot reload in development, so schema changes apply (see models/Tweet.ts)
if (process.env.NODE_ENV !== "production" && models.Notification) deleteModel("Notification");
export const Notification: Model<INotification> =
  (models.Notification as Model<INotification>) ??
  model<INotification>("Notification", NotificationSchema);
