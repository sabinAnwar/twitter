// app/not-found.tsx  (shown for unknown pages and when notFound() is called)
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <h1 className="text-2xl font-bold">Not found</h1>
      <p className="mt-2 text-neutral-600">
        This page doesn&apos;t exist. Maybe the tweet was deleted.
      </p>
      <Link href="/" className="mt-6 inline-block text-accent underline">
        Back to the feed
      </Link>
    </main>
  );
}
