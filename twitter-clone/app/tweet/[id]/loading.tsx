// Milestone 1: loading state. Next.js shows this automatically
// while the single-tweet page is loading.
import FeedSkeleton from "@/app/components/FeedSkeleton";
import PageTitle from "@/app/components/PageTitle";

export default function Loading() {
  return (
    <main className="mx-auto max-w-2xl">
      <PageTitle title="Tweet" backHref="/" />
      <FeedSkeleton />
    </main>
  );
}
