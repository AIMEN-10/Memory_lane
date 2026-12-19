import { BackLink } from "@/components/ui/BackLink";

/** "‹ More" link for screens reached from the More tab. Phones only; the sidebar covers desktop. */
export function MoreBack() {
  return (
    <div className="mb-4 md:hidden">
      <BackLink href="/more">More</BackLink>
    </div>
  );
}
