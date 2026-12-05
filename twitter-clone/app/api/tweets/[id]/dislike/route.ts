import { reactToTweet } from "@/lib/reactions";

type RouteContext = { params: Promise<{ id: string }> };

// POST /api/tweets/<id>/dislike  →  dislike the tweet, or take the dislike back.
// Disliking also removes your like. Answers { liked, disliked }.
export async function POST(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  return reactToTweet(id, "dislike");
}
