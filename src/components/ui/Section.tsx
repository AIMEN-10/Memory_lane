import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  children: ReactNode;
  /** Position on the screen; gives the section a gentle staggered entrance. */
  index?: number;
}

export function Section({ title, children, index }: SectionProps) {
  return (
    <section
      className={index === undefined ? "mt-10 first:mt-0" : "mt-10 animate-rise first:mt-0"}
      style={index === undefined ? undefined : { animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <h2 className="mb-1 flex items-center gap-2.5 font-display text-headline font-semibold">
        <span aria-hidden="true" className="h-5 w-1 rounded-full bg-accent-gradient" />
        {title}
      </h2>
      {children}
    </section>
  );
}
