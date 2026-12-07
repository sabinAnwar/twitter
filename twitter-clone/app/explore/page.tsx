import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import FeedSkeleton from "@/app/components/FeedSkeleton";
import PageTitle from "@/app/components/PageTitle";
import TweetCard from "@/app/components/TweetCard";
import { readExploreTweets } from "@/lib/explore";

async function ExploreContent() {
  await connection();
  const { tweets, trending, generatedAt } = await readExploreTweets();
  const time = new Date(generatedAt).toLocaleTimeString("en-GB", { timeZone: "Europe/Berlin" });

  return (
    <>
      {trending.length > 0 && (
        <section className="card mb-6 px-6 py-5">
          <h2 className="mb-3 text-lg font-semibold text-navy">Trending hashtags</h2>
          <ul className="flex flex-wrap gap-2">
            {trending.map(({ tag, count }) => (
              <li key={tag}>
                <Link
                  href={`/hashtag/${encodeURIComponent(tag)}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-sm font-medium text-accent transition hover:bg-accent hover:text-white"
                >
                  #{tag}
                  <span className="text-xs opacity-70">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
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
