import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { BellIcon, CameraIcon, DreamsIcon, MicIcon, PlusIcon } from "@/components/ui/icons";
import { TINTS, type Tint } from "@/lib/tints";

const ACTIONS: ReadonlyArray<{
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  tint: Tint;
}> = [
  { href: "/log/day", label: "New entry", Icon: PlusIcon, tint: TINTS.indigo },
  { href: "/reminders/new", label: "Reminder", Icon: BellIcon, tint: TINTS.rose },
  { href: "/dreams/new", label: "Dream", Icon: DreamsIcon, tint: TINTS.violet },
  { href: "/capture", label: "Camera", Icon: CameraIcon, tint: TINTS.amber },
  { href: "/recorder", label: "Record", Icon: MicIcon, tint: TINTS.sky },
];

/** One tap to start anything. */
export function QuickActions() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-5 [&>li:last-child:nth-child(odd)]:col-span-2 md:[&>li:last-child:nth-child(odd)]:col-span-1">
      {ACTIONS.map(({ href, label, Icon, tint }) => (
        <li key={href}>
          <Link
            href={href}
            className="flex min-h-[5.75rem] flex-col items-center justify-center gap-2 rounded-card border border-hairline border-line bg-surface text-callout shadow-card transition-[transform,box-shadow] duration-quick ease-soft hover:shadow-lift active:scale-[0.97]"
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-full ${tint.chip}`}>
              <Icon className="h-5 w-5" />
            </span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
