export default function Loading() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Loading</span>
      <div className="h-8 w-48 animate-pulse rounded-lg bg-line" />
      <div className="h-40 animate-pulse rounded-xl bg-line" />
    </div>
  );
}
