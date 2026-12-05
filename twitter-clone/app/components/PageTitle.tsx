// app/components/PageTitle.tsx
// The title bar at the top of the middle column ("Home", "Profile", ...)
import Link from "next/link";

export default function PageTitle({ title, backHref }: { title: string; backHref?: string }) {
  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-white/95 px-4 py-3">
      {backHref && (
        <Link
          href={backHref}
          aria-label="Back"
          className="rounded-full px-2 py-0.5 text-lg text-gray-600 hover:bg-gray-100"
        >
          ←
        </Link>
      )}
      <h1 className="text-lg font-bold">{title}</h1>
    </div>
  );
}
