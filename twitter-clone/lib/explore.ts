// Bonus toolbox, chapter 2: the ISR idea with cacheComponents.
// The result is cached on the server and re-built in the background at most
// every 30 seconds (stale-while-revalidate), like `export const revalidate = 30`.
// With cacheComponents enabled, "use cache" + cacheLife replaces `revalidate`.
import { cacheLife, cacheTag } from "next/cache";
import { readTrendingHashtags } from "@/lib/hashtag-store";
import { readTweets } from "@/lib/tweets";
import type { Tweet } from "@/app/types/tweet";

export const EXPLORE_TAG = "explore";

export async function readExploreTweets(): Promise<{
  tweets: Tweet[];
  trending: { tag: string; count: number }[];
  generatedAt: string;
}> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: 60 * 60 });
  cacheTag(EXPLORE_TAG); // POST/DELETE /api/tweets call revalidateTag(EXPLORE_TAG)

  const [tweets, trending] = await Promise.all([readTweets(), readTrendingHashtags(10)]);
  const mostLiked = [...tweets]
    .sort((a, b) => b.likedBy.length - a.likedBy.length || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);

  return { tweets: mostLiked, trending, generatedAt: new Date().toISOString() };
}
