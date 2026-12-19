import { cn } from "@/lib/cn";

/** Quiet placeholder block. Used only while local data is loading. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-control bg-sunken", className)} />;
}

export function ScreenSkeleton() {
  return (
    <div className="px-5 pt-[max(2rem,env(safe-area-inset-top))]" role="status" aria-label="Loading">
      <Skeleton className="mb-8 h-10 w-1/2" />
      <Skeleton className="mb-3 h-16 w-full" />
      <Skeleton className="mb-3 h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}
