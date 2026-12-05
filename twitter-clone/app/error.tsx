// app/error.tsx
// Milestone 1 (project requirement): "Error handling for failed requests".
// Next.js shows this component when a page throws an error,
// e.g. the database is not reachable. It must be a Client Component.
"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error); // shows up in the browser console for debugging
  }, [error]);

  return (
    <main className="px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-gray-600">
        We couldn&apos;t load this page. Please try again in a moment.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          onClick={reset}
          className="rounded-full bg-accent px-5 py-2 font-semibold text-white hover:bg-accent-dark"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-gray-300 px-5 py-2 font-semibold hover:bg-gray-50"
        >
          Back to the feed
        </Link>
      </div>
    </main>
  );
}
