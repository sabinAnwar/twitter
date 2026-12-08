import { reactToTweet } from "@/lib/reactions";

type RouteContext = { params: Promise<{ id: string }> };

// Liking also removes your dislike. Answers { liked, disliked }.
export async function POST(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  return reactToTweet(id, "like");
}
