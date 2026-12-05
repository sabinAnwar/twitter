// The title row above a page's content ("Tweet", "My Profile", ...)
import Link from "next/link";
import { ArrowLeftIcon } from "@/app/components/Icons";

export default function PageTitle({ title, backHref }: { title: string; backHref?: string }) {
  return (
    <div className="flex items-center gap-3 pb-5 pt-8">
      {backHref && (
        <Link
          href={backHref}
          aria-label="Back to the feed"
          className="rounded-lg border border-line bg-surface p-2 text-navy shadow-sm hover:bg-accent-soft hover:text-accent"
        >
          <ArrowLeftIcon />
        </Link>
      )}
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
    </div>
  );
}
