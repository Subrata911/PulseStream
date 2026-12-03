import { ListPlus, Pause, Play } from "lucide-react";

function formatDuration(ms) {
  if (!ms) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function SongCard({ song, isCurrent, isPlaying, onPlay, onAddToQueue }) {
  return (
    <div
      className={`group rounded-xl border p-3.5 transition-all flex flex-col gap-3 ${
        isCurrent
          ? "bg-emerald-950/35 border-emerald-500/50 shadow-lg shadow-emerald-950/30"
          : "bg-zinc-900/70 border-zinc-800/90 hover:bg-zinc-900 hover:border-zinc-700"
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-zinc-800">
        {song.cover_url ? (
          <img
            src={song.cover_url}
            alt={`${song.title} cover`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-xs text-zinc-500">
            No Cover
          </div>
        )}

        <span className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase backdrop-blur-md border bg-emerald-500/90 text-zinc-950 border-emerald-400">
          Full Song
        </span>

        <button
          type="button"
          onClick={() => onPlay(song)}
          aria-label={isCurrent && isPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
          className={`absolute bottom-2.5 right-2.5 h-11 w-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-lg flex items-center justify-center transition-all ${
            isCurrent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0"
          }`}
        >
          {isCurrent && isPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current ml-0.5" />
          )}
        </button>
      </div>

      <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
        <div>
          <h4
            className={`text-sm font-semibold truncate ${
              isCurrent ? "text-emerald-400" : "text-white"
            }`}
            title={song.title}
          >
            {song.title}
          </h4>
          <p className="text-xs text-zinc-400 truncate mt-0.5" title={song.artist}>
            {song.artist}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="inline-flex items-center rounded-full bg-zinc-800/90 px-2 py-0.5 text-[11px] text-zinc-300 truncate max-w-[115px]">
            {song.genre}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] text-zinc-400 tabular-nums">{formatDuration(song.duration_ms)}</span>
            <button
              type="button"
              onClick={() => onAddToQueue(song)}
              title="Add to queue"
              className="p-1 rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-colors"
            >
              <ListPlus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
