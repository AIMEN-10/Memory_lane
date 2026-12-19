import Link from "next/link";
import { MORE_GROUPS } from "@/lib/nav";
import { NAV_ICONS } from "@/components/shell/navIcons";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { ChevronLeftIcon } from "@/components/ui/icons";
import { tintAt } from "@/lib/tints";

/** Everything that is not one of the four daily tabs. */
export function MoreScreen() {
  return (
    <>
      <PageHeader title="More" />
      {MORE_GROUPS.map((group) => (
        <Section key={group.title} title={group.title}>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-hairline border-line bg-surface shadow-card">
            {group.items.map((entry, index) => {
              const Icon = NAV_ICONS[entry.id];
              return (
                <li key={entry.id}>
                  <Link
                    href={entry.href}
                    className="flex min-h-[4.5rem] items-center gap-4 px-4 py-2 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-control ${tintAt(index).chip}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{entry.label}</span>
                      <span className="block text-callout text-muted">{entry.description}</span>
                    </span>
                    <ChevronLeftIcon className="h-5 w-5 shrink-0 rotate-180 text-faint" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
      ))}
    </>
  );
}
