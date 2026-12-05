// Grey placeholder shapes shown while tweets are loading.

function SkeletonRow() {
  return (
    <div className="flex gap-4 px-6 py-5">
      <div className="h-12 w-12 shrink-0 rounded-full bg-accent-soft" />
      <div className="flex-1 space-y-2.5 pt-1">
        <div className="h-3.5 w-32 rounded bg-accent-soft" />
        <div className="h-3.5 w-full rounded bg-accent-soft/70" />
        <div className="h-3.5 w-2/3 rounded bg-accent-soft/70" />
      </div>
    </div>
  );
}

export default function FeedSkeleton() {
  return (
    <div className="card animate-pulse" aria-busy aria-label="Loading tweets">
      <div className="px-6 pb-2 pt-6">
        <div className="h-6 w-40 rounded bg-accent-soft" />
      </div>
      <div className="divide-y divide-line">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </div>
    </div>
  );
}
