// app/tweet/[id]/loading.tsx
// Milestone 1: loading state. Next.js shows this automatically
// while the single-tweet page is loading.
import PageTitle from "@/app/components/PageTitle";

export default function Loading() {
  return (
    <main>
      <PageTitle title="Tweet" backHref="/" />
      <p className="px-4 py-10 text-center text-gray-500">Loading tweet…</p>
    </main>
  );
}
