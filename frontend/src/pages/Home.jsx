import { ArrowRight, Flame, Globe, Headphones, Loader2, Music2, Sparkles, TrendingUp } from "lucide-react";
import SongCard from "../components/SongCard";

const GENRES = ["All", "Bollywood", "Pop", "Hip-Hop/Rap", "Rock", "Electronic", "Soundtrack"];
const LANGUAGES = ["All", "Hindi", "English", "Bengali", "Punjabi", "Tamil", "Korean"];

function SongSection({
  title,
  icon: Icon,
  songs,
  currentSong,
  isPlaying,
  onPlaySong,
  onAddToQueue,
  onExplore,
}) {
  if (!songs?.length) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-emerald-400" />
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        {onExplore && (
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <span>Explore More</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {songs.map((song) => (
          <SongCard
            key={song.id}
            song={song}
            isCurrent={currentSong?.id === song.id}
            isPlaying={isPlaying}
            onPlay={(selected) => onPlaySong(selected, songs)}
            onAddToQueue={onAddToQueue}
          />
        ))}
      </div>
    </section>
  );
}

export default function Home({
  sections,
  filteredSongs,
  songsLoading,
  loadingMore,
  hasMore,
  songsError,
  searchQuery,
  selectedGenre,
  selectedLanguage,
  onSelectGenre,
  onSelectLanguage,
  onLoadMore,
  onResetFilters,
  onQuickExplore,
  currentSong,
  isPlaying,
  onPlaySong,
  onAddToQueue,
}) {
  const isFilteredView = Boolean(
    searchQuery.trim() || selectedGenre !== "All" || selectedLanguage !== "All"
  );

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-br from-emerald-950/70 via-zinc-900 to-zinc-900 border border-emerald-500/20 p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/30">
              <Headphones className="h-3.5 w-3.5" />
              100% Full-Length Music Streaming
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Discover &amp; Play Complete Full Songs
            </h2>
            <p className="text-sm text-zinc-300">
              Every track plays for its full duration from start to finish. Filter by language or genre, search any track, and load more anytime.
            </p>
          </div>
          {isFilteredView && (
            <button
              type="button"
              onClick={onResetFilters}
              className="self-start lg:self-center rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-400 mr-1">Language:</span>
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onSelectLanguage(lang)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
                  selectedLanguage === lang
                    ? "bg-emerald-500 text-zinc-950 border-emerald-400"
                    : "bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-400 mr-1">Genre:</span>
            {GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => onSelectGenre(genre)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
                  selectedGenre === genre
                    ? "bg-white text-zinc-950 border-white"
                    : "bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>
      </section>

      {songsLoading && (
        <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
          <span>Loading full-length songs...</span>
        </div>
      )}

      {!songsLoading && songsError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {songsError}
        </div>
      )}

      {!songsLoading && !songsError && isFilteredView && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Music2 className="h-5 w-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">
                {searchQuery.trim()
                  ? `Search Results for "${searchQuery.trim()}"`
                  : `${selectedLanguage !== "All" ? selectedLanguage : ""} ${
                      selectedGenre !== "All" ? selectedGenre : ""
                    } Full Songs`.trim()}
              </h3>
            </div>
            <span className="text-xs text-zinc-400">{filteredSongs.length} full songs loaded</span>
          </div>

          {filteredSongs.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
              No full tracks matched your filter. Try a different keyword, genre, or language.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {filteredSongs.map((song) => (
                  <SongCard
                    key={song.id}
                    song={song}
                    isCurrent={currentSong?.id === song.id}
                    isPlaying={isPlaying}
                    onPlay={(selected) => onPlaySong(selected, filteredSongs)}
                    onAddToQueue={onAddToQueue}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={onLoadMore}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors"
                  >
                    {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{loadingMore ? "Loading more songs..." : "Load More Songs"}</span>
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {!songsLoading && !songsError && !isFilteredView && (
        <div className="space-y-10">
          <SongSection
            title="Trending Full Songs"
            icon={TrendingUp}
            songs={sections.trending}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={onPlaySong}
            onAddToQueue={onAddToQueue}
            onExplore={() => onQuickExplore({ genre: "All" })}
          />
          <SongSection
            title="Hindi & Bollywood Full Tracks"
            icon={Flame}
            songs={sections.popular}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={onPlaySong}
            onAddToQueue={onAddToQueue}
            onExplore={() => onQuickExplore({ language: "Hindi" })}
          />
          <SongSection
            title="Global Pop Full Tracks"
            icon={Sparkles}
            songs={sections.new_releases}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={onPlaySong}
            onAddToQueue={onAddToQueue}
            onExplore={() => onQuickExplore({ genre: "Pop" })}
          />
          <SongSection
            title="Hip-Hop & Rap Full Tracks"
            icon={Headphones}
            songs={sections.hip_hop}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={onPlaySong}
            onAddToQueue={onAddToQueue}
            onExplore={() => onQuickExplore({ genre: "Hip-Hop/Rap" })}
          />
          <SongSection
            title="Chill & Lo-Fi Full Tracks"
            icon={Globe}
            songs={sections.recommended}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={onPlaySong}
            onAddToQueue={onAddToQueue}
            onExplore={() => onQuickExplore({ query: "lofi" })}
          />
        </div>
      )}
    </div>
  );
}
