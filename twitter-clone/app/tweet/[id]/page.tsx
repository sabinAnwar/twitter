// app/tweet/[id]/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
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
      <p className="pt-3 text-sm text-neutral-500">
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
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <Link href="/" className="text-sm text-neutral-500 hover:underline">
        ← Back to feed
      </Link>
      <Suspense fallback={<p className="py-8 text-neutral-500">Loading tweet…</p>}>
        <TweetContent params={params} />
      </Suspense>
    </main>
  );
}
