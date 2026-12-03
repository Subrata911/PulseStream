import {
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function MusicPlayer({
  currentSong,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrevious,
  shuffle,
  onToggleShuffle,
  repeatMode,
  onCycleRepeat,
  queue,
  currentIndex,
  onSelectFromQueue,
  onSetIsPlaying,
}) {
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.audio_url) return;

    audio.src = currentSong.audio_url;
    audio.load();
    setCurrentTime(0);
    setDuration(currentSong.duration_ms ? currentSong.duration_ms / 1000 : 0);

    if (isPlaying) {
      audio.play().catch(() => {
        onSetIsPlaying(false);
      });
    }
  }, [currentSong?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.audio_url) return;

    if (isPlaying) {
      audio.play().catch(() => {
        onSetIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
    setCurrentTime(nextTime);
  };

  const handleEnded = () => {
    if (repeatMode === "one" && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }
    onNext();
  };

  return (
    <footer className="relative shrink-0 h-auto sm:h-20 border-t border-zinc-800/80 bg-zinc-950/95 px-4 sm:px-6 py-3 z-20 flex items-center">
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() =>
          setDuration(
            Number.isFinite(audioRef.current?.duration) && audioRef.current.duration > 0
              ? audioRef.current.duration
              : currentSong?.duration_ms
              ? currentSong.duration_ms / 1000
              : 0
          )
        }
        onEnded={handleEnded}
      />

      {showQueue && (
        <div className="absolute bottom-full right-4 mb-2 w-80 max-h-80 overflow-y-auto rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-3">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Playback Queue ({queue.length})
            </span>
            <button
              type="button"
              onClick={() => setShowQueue(false)}
              className="text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {queue.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">Queue is empty. Pick a song to play.</p>
          ) : (
            <ul className="space-y-1">
              {queue.map((item, idx) => (
                <li key={`${item.id}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => onSelectFromQueue(idx)}
                    className={`w-full flex items-center gap-2.5 p-1.5 rounded-lg text-left transition-colors ${
                      idx === currentIndex ? "bg-emerald-500/15 text-emerald-300" : "hover:bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    <img src={item.cover_url} alt="" className="h-8 w-8 rounded object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium truncate">{item.title}</p>
                      <p className="text-[11px] text-zinc-400 truncate">{item.artist}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="w-full grid grid-cols-1 sm:grid-cols-3 items-center gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {currentSong?.cover_url ? (
            <img
              src={currentSong.cover_url}
              alt={currentSong.title}
              className="h-12 w-12 rounded-lg object-cover border border-zinc-800 shrink-0"
            />
          ) : (
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500/30 to-teal-700/30 border border-zinc-800 flex items-center justify-center text-xs font-semibold text-emerald-300 shrink-0">
              MP3
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {currentSong ? currentSong.title : "Select a song to play"}
            </p>
            <p className="text-xs text-zinc-400 truncate">
              {currentSong
                ? `${currentSong.artist} • Full Song`
                : "Full-Length Music Streaming (Audius API)"}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5 w-full">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onToggleShuffle}
              className={`transition-colors ${shuffle ? "text-emerald-400" : "text-zinc-400 hover:text-white"}`}
              aria-label="Shuffle"
              title="Toggle Shuffle"
            >
              <Shuffle className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onPrevious}
              disabled={!currentSong}
              className="text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
              aria-label="Previous"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              disabled={!currentSong}
              className="h-9 w-9 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-700 disabled:text-zinc-400 text-zinc-950 flex items-center justify-center transition-colors"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!currentSong}
              className="text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
              aria-label="Next"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onCycleRepeat}
              className={`transition-colors ${repeatMode !== "off" ? "text-emerald-400" : "text-zinc-400 hover:text-white"}`}
              aria-label="Repeat"
              title={`Repeat: ${repeatMode}`}
            >
              {repeatMode === "one" ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex items-center gap-2 w-full max-w-sm text-[11px] text-zinc-400">
            <span className="w-8 text-right tabular-nums">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(currentTime, duration || 1)}
              onChange={handleSeek}
              disabled={!currentSong}
              className="h-1 flex-1 accent-emerald-500 cursor-pointer"
            />
            <span className="w-8 tabular-nums">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowQueue((q) => !q)}
            className={`p-1.5 rounded-lg border transition-colors ${
              showQueue
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                : "border-zinc-800 text-zinc-400 hover:text-white"
            }`}
            title="Toggle Queue"
          >
            <ListMusic className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="text-zinc-400 hover:text-white"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(Number(e.target.value));
            }}
            className="h-1 w-24 accent-emerald-500 cursor-pointer"
            aria-label="Volume"
          />
        </div>
      </div>
    </footer>
  );
}
