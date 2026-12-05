// app/not-found.tsx  (shown for unknown pages and when notFound() is called)
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-6xl font-bold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-bold">This page doesn&apos;t exist</h1>
      <p className="mt-2 text-slate-500">
        The tweet may have been deleted, or the link is wrong.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-brand px-6 py-2.5 font-semibold text-white transition hover:bg-brand-dark"
      >
        Back to the feed
      </Link>
    </main>
  );
}
