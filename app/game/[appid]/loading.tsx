export default function Loading() {
  return (
    <div className="flex w-full flex-col pb-20" aria-busy="true">
      <div className="h-64 animate-pulse border-b border-border/60 bg-card/60" />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-3 px-4 pt-6 sm:grid-cols-5 sm:px-6">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-card" />
        ))}
      </div>
      <span className="sr-only">Loading game</span>
    </div>
  );
}
