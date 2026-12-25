"use client";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { SearchIcon, X } from "lucide-react";
import { Fragment } from "react";
import SearchResults from "./search-results/search-results";
import { HEADER_HEIGHT_PX } from "@/shared";
import { useSearch } from "./use-search";

export default function Search() {
  const {
    isFocused,
    searchTerm,
    debouncedTerm,
    inputRef,
    handleFocus,
    handleBlur,
    handleChange,
    handleClose,
    handleClear,
  } = useSearch();

  return (
    <Fragment>
      <InputGroup className="h-9 rounded-md border-border bg-input shadow-none transition-colors hover:border-muted-foreground/40 has-[[data-slot=input-group-control]:focus-visible]:ring-2">
        <InputGroupInput
          ref={inputRef}
          type="search"
          aria-label="Search games"
          placeholder="Search games"
          onFocus={handleFocus}
          onBlur={handleBlur}
          value={searchTerm}
          onChange={handleChange}
          className="text-[0.9375rem] placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        <InputGroupAddon>
          <SearchIcon data-testid="search-icon" aria-hidden="true" />
        </InputGroupAddon>
        {searchTerm && (
          <InputGroupAddon align="inline-end">
            <button
              type="button"
              data-testid="search-clear"
              aria-label="Clear search"
              className="flex size-5 cursor-pointer items-center justify-center rounded-full bg-muted-foreground/30 text-background transition-colors hover:bg-muted-foreground/50 active:scale-90"
              onMouseDown={(e) => {
                e.preventDefault();
                handleClear();
              }}
            >
              <X className="size-3" strokeWidth={3} aria-hidden="true" />
            </button>
          </InputGroupAddon>
        )}
      </InputGroup>
      {isFocused && (
        <div
          className="fixed left-0 top-0 z-40 w-full"
          style={{ marginTop: HEADER_HEIGHT_PX }}
        >
          <SearchResults query={debouncedTerm} onClose={handleClose} />
        </div>
      )}
    </Fragment>
  );
}
