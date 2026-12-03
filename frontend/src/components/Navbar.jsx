import { Search, X } from "lucide-react";

export default function Navbar({
  searchQuery,
  onSearchChange,
  onClearSearch,
  searchInputRef,
}) {
  return (
    <header className="shrink-0 z-10 flex items-center justify-between gap-4 border-b border-zinc-800/80 bg-zinc-950/95 backdrop-blur px-4 sm:px-6 py-3.5">
      <div className="relative flex-1 max-w-md">
        <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search full songs, artists, remixes..."
          className="w-full rounded-full bg-zinc-900 border border-zinc-800 pl-10 pr-9 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/60"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={onClearSearch}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </header>
  );
}
