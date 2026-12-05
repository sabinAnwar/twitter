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
    <main className="mx-auto max-w-lg pt-16">
      <div className="card px-8 py-12 text-center">
        <h1 className="text-2xl font-bold text-navy">Something went wrong</h1>
        <p className="mt-2 text-muted">
          We couldn&apos;t load this page. Please try again in a moment.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={reset}
            className="rounded-xl bg-accent px-5 py-2.5 font-semibold text-white hover:bg-accent-dark"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-line px-5 py-2.5 font-semibold text-navy hover:bg-accent-soft"
          >
            Back to the feed
          </Link>
        </div>
      </div>
    </main>
  );
}
