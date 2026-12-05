// app/api/auth/me/route.ts
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { User } from "@/models/User";

// "Who am I?" The client asks this once when the app loads.
// Not logged in is a normal answer here, so it is 200 with user: null.
export async function GET() {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ user: null });
  }

  // Stretch goal: a valid token for a user that was deleted is not a login
  await makeSureDbIsReady();
  const stillExists = await User.exists({ _id: authUser.id });

  return Response.json({
    user: stillExists ? { username: authUser.username } : null,
  });
}
