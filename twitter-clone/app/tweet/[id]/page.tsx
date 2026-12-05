// app/tweet/[id]/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import TweetCard, { TweetCardSkeleton } from "@/app/components/TweetCard";
import { ArrowLeftIcon } from "@/app/components/Icons";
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
      <p className="border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
        Posted {new Date(tweet.createdAt).toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </p>
    </>
  );
}

export default function TweetDetail({ params }: TweetDetailProps) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-slate-100 px-3 py-3">
          <Link
            href="/"
            title="Back to feed"
            className="rounded-full p-2 text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
          <h1 className="text-xl font-bold">Tweet</h1>
        </div>
        <Suspense fallback={<TweetCardSkeleton />}>
          <TweetContent params={params} />
        </Suspense>
      </section>
    </main>
  );
}
