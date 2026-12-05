// app/api/tweets/route.ts
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";

// GET /api/tweets  →  public: all tweets, newest first
export async function GET() {
  await makeSureDbIsReady();
  try {
    const tweets = await Tweet.find({}).sort({ createdAt: -1 });
    return Response.json(tweets);
  } catch {
    return Response.json({ error: "Error fetching tweets" }, { status: 500 });
  }
}

// POST /api/tweets  →  requires a login
export async function POST(request: Request) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const body: { content?: unknown } = await request.json();

  try {
    const tweet = await Tweet.create({
      content: typeof body.content === "string" ? body.content : undefined,
      // The author comes from the verified token, NOT from the request body.
      author: authUser.username,
    });
    return Response.json(tweet, { status: 201 });
  } catch (error) {
    // e.g. content missing or too long → Mongoose validation error
    const message =
      error instanceof Error ? error.message : "Error creating tweet";
    return Response.json({ error: message }, { status: 400 });
  }
}
