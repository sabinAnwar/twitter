// Shown for unknown pages and when notFound() is called
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg pt-16">
      <div className="card px-8 py-12 text-center">
        <p className="text-5xl font-bold text-accent">404</p>
        <h1 className="mt-3 text-2xl font-bold text-navy">Not found</h1>
        <p className="mt-2 text-muted">This page doesn&apos;t exist. Maybe the tweet was deleted.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-accent px-6 py-2.5 font-semibold text-white hover:bg-accent-dark"
        >
          Back to the feed
        </Link>
      </div>
    </main>
  );
}
