// app/components/Sidebar.tsx
"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Avatar from "@/app/components/Avatar";
import { TrendingIcon } from "@/app/components/Icons";
import type { Tweet } from "@/app/types/tweet";

// "Trending" = the tweets with the most likes + upvotes
function topTweets(tweets: Tweet[], count: number): Tweet[] {
  const score = (t: Tweet) => (t.likedBy?.length ?? 0) * 2 + t.upvotes - t.downvotes;
  return [...tweets]
    .filter((t) => score(t) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}

export default function Sidebar({ tweets }: { tweets: Tweet[] }) {
  const { user } = useAuth();
  const trending = topTweets(tweets, 4);
  const authors = new Set(tweets.map((t) => t.author)).size;

  return (
    <aside className="space-y-5">
      <section className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <TrendingIcon className="h-5 w-5 text-brand" />
          Trending now
        </h2>
        {trending.length === 0 ? (
          <p className="text-sm text-slate-500">
            Nothing trending yet. Like a tweet to get things going!
          </p>
        ) : (
          <ol className="space-y-1">
            {trending.map((tweet, index) => (
              <li key={tweet._id}>
                <Link
                  href={`/tweet/${tweet._id}`}
                  className="-mx-2 flex gap-3 rounded-xl p-2 transition hover:bg-slate-50"
                >
                  <span className="w-4 pt-0.5 text-sm font-semibold text-slate-400">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">@{tweet.author}</p>
                    <p className="line-clamp-2 text-sm font-medium text-slate-800">
                      {tweet.content}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {tweet.likedBy?.length ?? 0} likes · {tweet.upvotes} upvotes
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      {user ? (
        <section className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <Avatar username={user.username} />
            <div>
              <p className="font-semibold">@{user.username}</p>
              <Link href="/profile" className="text-sm text-brand hover:underline">
                View your profile
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl bg-linear-to-br from-brand to-blue-700 p-5 text-white shadow-sm">
          <h2 className="text-lg font-bold">New here?</h2>
          <p className="mt-1 text-sm text-blue-100">
            Create an account to post tweets, like and vote.
          </p>
          <Link
            href="/login?mode=register"
            className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand transition hover:bg-blue-50"
          >
            Create account
          </Link>
        </section>
      )}

      <p className="px-2 text-xs text-slate-400">
        {tweets.length} tweets from {authors} people · Built at ReDI School
      </p>
    </aside>
  );
}
