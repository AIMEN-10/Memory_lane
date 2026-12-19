import Link from "next/link";
import { ChevronLeftIcon } from "./icons";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-[44px] items-center gap-0.5 rounded-control pr-3 text-body text-accent-text"
    >
      <ChevronLeftIcon className="h-6 w-6" />
      {children}
    </Link>
  );
}
