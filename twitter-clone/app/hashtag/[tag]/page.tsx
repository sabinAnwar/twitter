import { Suspense } from "react";
import { connection } from "next/server";
import FeedSkeleton from "@/app/components/FeedSkeleton";
import PageTitle from "@/app/components/PageTitle";
import TweetCard from "@/app/components/TweetCard";
import { readTweetsByHashtag } from "@/lib/tweets";

interface HashtagPageProps {
  params: Promise<{ tag: string }>;
}

// A Server Component: reads the tweets with this hashtag straight from the database
async function HashtagTweets({ params }: HashtagPageProps) {
  await connection();
  const tag = decodeURIComponent((await params).tag).toLowerCase();
  const tweets = await readTweetsByHashtag(tag);

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {tweets.length === 1 ? "1 tweet" : `${tweets.length} tweets`} with{" "}
        <strong className="text-accent">#{tag}</strong>
      </p>
      {tweets.length === 0 ? (
        <div className="card px-6 py-10 text-center text-muted">
          No tweets with #{tag} yet. Write one!
        </div>
      ) : (
        <div className="card divide-y divide-line overflow-hidden">
          {tweets.map((tweet) => (
            <TweetCard key={tweet._id} tweet={tweet} />
          ))}
        </div>
      )}
    </>
  );
}

export default function HashtagPage({ params }: HashtagPageProps) {
  return (
    <main className="mx-auto max-w-2xl">
      <PageTitle title="Hashtag" backHref="/explore" />
      <Suspense fallback={<FeedSkeleton />}>
        <HashtagTweets params={params} />
      </Suspense>
    </main>
  );
}
