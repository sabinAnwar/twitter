// app/not-found.tsx  (shown for unknown pages and when notFound() is called)
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Not found</h1>
      <p className="mt-2 text-gray-600">
        This page doesn&apos;t exist. Maybe the tweet was deleted.
      </p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-accent px-5 py-2 font-semibold text-white hover:bg-accent-dark">
        Back to the feed
      </Link>
    </main>
  );
}
