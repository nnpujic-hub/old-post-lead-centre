export function SourceBadge({ source }: { source: string }) {
  const label = source.trim() || "Unknown";
  return (
    <span className="inline-flex items-center rounded-full border border-navy bg-paper px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-navy">
      {label}
    </span>
  );
}
