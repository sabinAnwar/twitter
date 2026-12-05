// The home page is a SERVER COMPONENT: the tweets are read from the database
// on the server, so the HTML that reaches the browser already contains the feed.
// Only the interactive parts (posting, liking, commenting) are Client Components.
import { Suspense } from "react";
import { connection } from "next/server";
import Feed from "@/app/components/Feed";
import FeedSkeleton from "@/app/components/FeedSkeleton";
import HomeHero from "@/app/components/HomeHero";
import { readTweets } from "@/lib/tweets";

// Reads the database, so it runs per request (inside <Suspense>)
async function HomeContent() {
  await connection();
  const tweets = await readTweets();
  return <Feed initialTweets={tweets} />;
}

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl">
      <HomeHero />
      <Suspense fallback={<FeedSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
