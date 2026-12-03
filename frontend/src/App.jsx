import { useEffect, useRef, useState } from "react";
import MusicPlayer from "./components/MusicPlayer";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import { fetchFilteredSongs, fetchHomeSongs, searchSongs } from "./services/api";

export default function App() {
  const searchInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("home");
  const [sections, setSections] = useState({});
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [songsLoading, setSongsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState(0);
  const [songsError, setSongsError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [selectedLanguage, setSelectedLanguage] = useState("All");

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");

  const currentSong = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;

  useEffect(() => {
    const trimmed = searchQuery.trim();
    const hasFilter = selectedGenre !== "All" || selectedLanguage !== "All";
    let cancelled = false;

    const timer = setTimeout(async () => {
      setSongsLoading(true);
      setSongsError("");
      try {
        if (trimmed) {
          const data = await searchSongs(trimmed, {
            genre: selectedGenre,
            language: selectedLanguage,
            limit: 24,
            offset: 0,
          });
          if (!cancelled) {
            setFilteredSongs(data.songs || []);
            setHasMore(Boolean(data.has_more));
            setNextOffset(data.next_offset ?? (data.songs?.length || 0));
          }
        } else if (hasFilter) {
          const data = await fetchFilteredSongs({
            genre: selectedGenre,
            language: selectedLanguage,
            limit: 24,
            offset: 0,
          });
          if (!cancelled) {
            setFilteredSongs(data.songs || []);
            setHasMore(Boolean(data.has_more));
            setNextOffset(data.next_offset ?? (data.songs?.length || 0));
          }
        } else {
          const data = await fetchHomeSongs();
          if (!cancelled) {
            setSections(data.sections || {});
            setHasMore(false);
            setNextOffset(0);
          }
        }
      } catch (err) {
        if (!cancelled) setSongsError(err.message || "Failed to load tracks");
      } finally {
        if (!cancelled) setSongsLoading(false);
      }
    }, trimmed ? 350 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedGenre, selectedLanguage]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const trimmed = searchQuery.trim();
      const data = trimmed
        ? await searchSongs(trimmed, {
            genre: selectedGenre,
            language: selectedLanguage,
            limit: 24,
            offset: nextOffset,
          })
        : await fetchFilteredSongs({
            genre: selectedGenre,
            language: selectedLanguage,
            limit: 24,
            offset: nextOffset,
          });

      setFilteredSongs((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const incoming = (data.songs || []).filter((item) => !seen.has(item.id));
        return [...prev, ...incoming];
      });
      setHasMore(Boolean(data.has_more));
      setNextOffset(data.next_offset ?? nextOffset + (data.songs?.length || 0));
    } catch (err) {
      setSongsError(err.message || "Failed to load more songs");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedGenre("All");
    setSelectedLanguage("All");
    setActiveTab("home");
  };

  const handleQuickExplore = ({ query = "", genre = "All", language = "All" }) => {
    setSearchQuery(query);
    setSelectedGenre(genre);
    setSelectedLanguage(language);
    setActiveTab(query ? "search" : "home");
  };

  const handlePlaySong = (song, songList) => {
    if (currentSong?.id === song.id) {
      setIsPlaying((prev) => !prev);
      return;
    }
    const list = songList?.length ? songList : [song];
    const idx = list.findIndex((item) => item.id === song.id);
    setQueue(list);
    setCurrentIndex(idx >= 0 ? idx : 0);
    setIsPlaying(true);
  };

  const handleAddToQueue = (song) => {
    setQueue((prev) => {
      if (prev.some((item) => item.id === song.id)) return prev;
      const next = [...prev, song];
      if (currentIndex === -1) {
        setCurrentIndex(0);
        setIsPlaying(true);
      }
      return next;
    });
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    if (shuffle && queue.length > 1) {
      let randomIndex = Math.floor(Math.random() * queue.length);
      if (randomIndex === currentIndex) {
        randomIndex = (currentIndex + 1) % queue.length;
      }
      setCurrentIndex(randomIndex);
      setIsPlaying(true);
      return;
    }
    if (currentIndex < queue.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsPlaying(true);
    } else if (repeatMode === "all") {
      setCurrentIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrevious = () => {
    if (queue.length === 0) return;
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsPlaying(true);
    } else if (repeatMode === "all") {
      setCurrentIndex(queue.length - 1);
      setIsPlaying(true);
    }
  };

  const handleCycleRepeat = () => {
    setRepeatMode((mode) => (mode === "off" ? "all" : mode === "all" ? "one" : "off"));
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    if (tab === "home") {
      handleResetFilters();
    } else if (tab === "search") {
      searchInputRef.current?.focus();
    }
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-zinc-950 text-zinc-100">
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar activeTab={activeTab} onSelectTab={handleSelectTab} />
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <Navbar
            searchQuery={searchQuery}
            searchInputRef={searchInputRef}
            onSearchChange={(val) => {
              setSearchQuery(val);
              setActiveTab(val.trim() ? "search" : "home");
            }}
            onClearSearch={() => {
              setSearchQuery("");
              setActiveTab("home");
            }}
          />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <Home
              sections={sections}
              filteredSongs={filteredSongs}
              songsLoading={songsLoading}
              loadingMore={loadingMore}
              hasMore={hasMore}
              songsError={songsError}
              searchQuery={searchQuery}
              selectedGenre={selectedGenre}
              selectedLanguage={selectedLanguage}
              onSelectGenre={setSelectedGenre}
              onSelectLanguage={setSelectedLanguage}
              onLoadMore={handleLoadMore}
              onResetFilters={handleResetFilters}
              onQuickExplore={handleQuickExplore}
              currentSong={currentSong}
              isPlaying={isPlaying}
              onPlaySong={handlePlaySong}
              onAddToQueue={handleAddToQueue}
            />
          </main>
        </div>
      </div>
      <MusicPlayer
        currentSong={currentSong}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onNext={handleNext}
        onPrevious={handlePrevious}
        shuffle={shuffle}
        onToggleShuffle={() => setShuffle((s) => !s)}
        repeatMode={repeatMode}
        onCycleRepeat={handleCycleRepeat}
        queue={queue}
        currentIndex={currentIndex}
        onSelectFromQueue={(idx) => {
          setCurrentIndex(idx);
          setIsPlaying(true);
        }}
        onSetIsPlaying={setIsPlaying}
      />
    </div>
  );
}
