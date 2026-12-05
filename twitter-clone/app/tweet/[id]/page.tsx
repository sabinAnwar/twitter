import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import FeedSkeleton from "@/app/components/FeedSkeleton";
import PageTitle from "@/app/components/PageTitle";
import TweetCard from "@/app/components/TweetCard";
import Comments from "@/app/components/Comments";
import { readComments, readTweet } from "@/lib/tweets";

interface TweetDetailProps {
  params: Promise<{ id: string }>;
}

// A Server Component: it reads the tweet straight from the database
async function TweetContent({ params }: TweetDetailProps) {
  await connection();
  const { id } = await params;
  const [tweet, comments] = await Promise.all([readTweet(id), readComments(id)]);

  if (!tweet) {
    notFound();
  }

  return (
    <>
      <article className="card overflow-hidden">
        <TweetCard tweet={tweet} large />
        <p className="border-t border-line bg-[#f8fbff] px-6 py-3 text-sm text-muted">
          Posted on{" "}
          {new Date(tweet.createdAt).toLocaleString("en-US", {
            dateStyle: "long",
            timeStyle: "short",
          })}
        </p>
      </article>
      <Comments tweetId={tweet._id} initialComments={comments} />
    </>
  );
}

export default function TweetDetail({ params }: TweetDetailProps) {
  return (
    <main className="mx-auto max-w-2xl">
      <PageTitle title="Tweet" backHref="/" />
      <Suspense fallback={<FeedSkeleton />}>
        <TweetContent params={params} />
      </Suspense>
    </main>
  );
}
