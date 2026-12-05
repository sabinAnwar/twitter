// Loading state for the home page. Next.js shows it while the page loads.
import FeedSkeleton from "@/app/components/FeedSkeleton";

export default function Loading() {
  return (
    <main className="mx-auto max-w-2xl pt-12">
      <div className="mx-auto mb-10 h-12 max-w-md animate-pulse rounded-xl bg-accent-soft" />
      <FeedSkeleton />
    </main>
  );
}
