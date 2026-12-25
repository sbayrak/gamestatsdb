import { HEADER_HEIGHT_PX } from "@/shared/constants";
import SearchResultItem from "./search-result-item";
import { useSearchResults } from "./use-search-results";
import { SearchX, X } from "lucide-react";

interface SearchResultsProps {
  query: string;
  onClose?: () => void;
}

export default function SearchResults({ query, onClose }: SearchResultsProps) {
  const { data: results = [], isLoading } = useSearchResults(query);

  return (
    <div
      className="relative w-screen overflow-y-auto overscroll-contain border-t border-border/60 bg-background/95 backdrop-blur-md animate-in fade-in-0 duration-200 motion-safe:slide-in-from-top-1"
      style={{ height: `calc(100dvh - ${HEADER_HEIGHT_PX})` }}
      onMouseDown={(e) => {
        // Prevent clicking inside the search results from triggering onBlur on the input
        const target = e.target as HTMLElement;
        if (!target.closest("button") && !target.closest("a")) {
          e.preventDefault();
        }
      }}
    >
      <div className="relative mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex min-h-9 items-center justify-between gap-4">
          <p
            className="text-sm font-medium text-muted-foreground"
            aria-live="polite"
          >
            {query && !isLoading
              ? `${results.length} ${results.length === 1 ? "result" : "results"}`
              : "Games"}
          </p>

          {/* Desktop ESC instruction */}
          <div className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
            <kbd className="num rounded border border-border bg-muted px-1.5 py-0.5 text-[0.6875rem] font-medium text-foreground/80">
              esc
            </kbd>
            <span>to close</span>
          </div>

          {/* Mobile close button */}
          <button
            className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-foreground/[0.07] text-foreground/80 transition-colors hover:bg-foreground/[0.12] active:scale-95 md:hidden"
            onClick={() => {
              if (onClose) onClose();
            }}
            aria-label="Close search results"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {!query && (
          <div className="mt-24 text-center text-lg text-muted-foreground">
            Enter a game name to search...
          </div>
        )}

        {isLoading && query && (
          <div className="mt-24 flex justify-center" role="status">
            <div className="size-7 animate-spin rounded-full border-2 border-muted-foreground/25 border-t-muted-foreground" />
            <span className="sr-only">Loading results</span>
          </div>
        )}

        {!isLoading && query && results.length === 0 && (
          <div className="mt-24 flex flex-col items-center gap-3 text-center text-lg text-muted-foreground">
            <SearchX className="size-9 text-muted-foreground/60" aria-hidden="true" />
            <span>No games found for &quot;{query}&quot;</span>
          </div>
        )}

        {!isLoading && results.length > 0 && (
          <ul className="overflow-hidden rounded-xl border border-border/60 bg-card">
            {results.map((app, index) => (
              <li
                key={app.id}
                className="rise-in border-t border-border/70 first:border-t-0"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <SearchResultItem app={app} onSelect={onClose} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
