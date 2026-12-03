import { Disc3, Globe2, Home, Library, Mic2, Search, ShieldCheck } from "lucide-react";

const navItems = [
  { id: "home", label: "Discover Home", icon: Home },
  { id: "search", label: "Search Catalogue", icon: Search },
  { id: "library", label: "Your Library", icon: Library, soon: true },
  { id: "artist", label: "Artist Studio", icon: Mic2, soon: true },
  { id: "admin", label: "Admin Panel", icon: ShieldCheck, soon: true },
];

export default function Sidebar({ activeTab, onSelectTab }) {
  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col h-full overflow-y-auto bg-zinc-950 border-r border-zinc-800/80 p-4 gap-6">
      <div className="flex items-center gap-2.5 px-2 pt-1">
        <div className="h-9 w-9 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
          <Disc3 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white">PulseStream</h1>
          <p className="text-[11px] text-zinc-400">Music Streaming System</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.soon}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                isActive
                  ? "bg-zinc-800/90 text-white"
                  : item.soon
                  ? "text-zinc-500 cursor-not-allowed"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.soon && (
                <span className="text-[10px] rounded bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 text-zinc-500">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl bg-zinc-900/90 border border-zinc-800 p-4 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <Globe2 className="h-3.5 w-3.5" />
          <span>Public API Live</span>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Streams complete full-length songs via the free Audius Public API proxied through Django REST Framework.
        </p>
      </div>
    </aside>
  );
}
