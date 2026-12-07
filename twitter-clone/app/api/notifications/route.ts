import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Notification } from "@/models/Notification";

// GET /api/notifications  →  my 50 newest notifications + how many are unread
// GET /api/notifications?count=1  →  only the unread count (for the menu badge)
export async function GET(request: Request) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const mine = { recipient: authUser.username };
  const unread = await Notification.countDocuments({ ...mine, read: false });

  if (new URL(request.url).searchParams.has("count")) {
    return Response.json({ unread });
  }

  const docs = await Notification.find(mine).sort({ updatedAt: -1 }).limit(50).lean();
  const notifications = docs.map((n) => ({
    _id: n._id.toString(),
    actor: n.actor,
    type: n.type,
    tweetId: n.tweetId.toString(),
    text: n.text ?? "",
    read: n.read,
    createdAt: n.updatedAt.toISOString(),
  }));
  return Response.json({ notifications, unread });
}
