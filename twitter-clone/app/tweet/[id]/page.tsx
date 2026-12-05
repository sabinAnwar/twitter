// app/tweet/[id]/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PageTitle from "@/app/components/PageTitle";
import TweetCard from "@/app/components/TweetCard";
import { readTweet } from "@/lib/tweets";

interface TweetDetailProps {
  params: Promise<{ id: string }>;
}

// A Server Component: it reads the tweet straight from the database
async function TweetContent({ params }: TweetDetailProps) {
  await connection();
  const { id } = await params;
  const tweet = await readTweet(id);

  if (!tweet) {
    notFound();
  }

  return (
    <>
      <TweetCard tweet={tweet} large />
      <p className="border-b border-line px-4 py-3 text-sm text-gray-500">
        Posted on{" "}
        {new Date(tweet.createdAt).toLocaleString("en-US", {
          dateStyle: "long",
          timeStyle: "short",
        })}
      </p>
    </>
  );
}

export default function TweetDetail({ params }: TweetDetailProps) {
  return (
    <main>
      <PageTitle title="Tweet" backHref="/" />
      <Suspense fallback={<p className="px-4 py-10 text-center text-gray-500">Loading tweet…</p>}>
        <TweetContent params={params} />
      </Suspense>
    </main>
  );
}
