import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Notification } from "@/models/Notification";

// POST /api/notifications/read  →  mark all my notifications as read
export async function POST() {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await makeSureDbIsReady();
  await Notification.updateMany(
    { recipient: authUser.username, read: false },
    { read: true },
    { timestamps: false }, // reading doesn't change the order of the list
  );
  return Response.json({ unread: 0 });
}
