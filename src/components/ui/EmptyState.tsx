/** An empty screen is an invitation: one friendly line, no illustration. */
export function EmptyState({ children }: { children: string }) {
  return <p className="py-6 text-body text-muted">{children}</p>;
}
