/** An empty screen is an invitation: one friendly line in a soft, dashed frame. */
export function EmptyState({ children }: { children: string }) {
  return (
    <div className="my-4 rounded-card border border-dashed border-hairline border-line bg-surface/60 px-6 py-8 text-center">
      <p className="text-body text-muted">{children}</p>
    </div>
  );
}
