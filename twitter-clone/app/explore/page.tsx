// Bonus toolbox, chapter 2: a public page that looks the same for everybody,
// so it can be cached and refreshed in the background (the ISR idea).
// connection() keeps the database away from `npm run build` (Milestone 5 edge case);
// the cached data itself lives in lib/explore.ts.
import { Suspense } from "react";
import { connection } from "next/server";
import FeedSkeleton from "@/app/components/FeedSkeleton";
import PageTitle from "@/app/components/PageTitle";
import TweetCard from "@/app/components/TweetCard";
import { readExploreTweets } from "@/lib/explore";

async function ExploreContent() {
  await connection();
  const { tweets, generatedAt } = await readExploreTweets();
  const time = new Date(generatedAt).toLocaleTimeString("en-GB", { timeZone: "Europe/Berlin" });

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        List built at <strong className="text-navy">{time}</strong> (Berlin time). It is cached and
        rebuilt in the background at most every 30 seconds, or right after a new tweet.
      </p>
      {tweets.length === 0 ? (
        <div className="card px-6 py-10 text-center text-muted">Nothing here yet.</div>
      ) : (
        <ol className="card divide-y divide-line overflow-hidden">
          {tweets.map((tweet) => (
            <li key={tweet._id}>
              <TweetCard tweet={tweet} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

export default function ExplorePage() {
  return (
    <main className="mx-auto max-w-2xl">
      <PageTitle title="🔥 Most liked tweets" />
      <Suspense fallback={<FeedSkeleton />}>
        <ExploreContent />
      </Suspense>
    </main>
  );
}
