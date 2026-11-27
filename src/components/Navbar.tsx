import React from 'react';
import {
  Bookmark,
  Compass,
  GitCompare,
  HelpCircle,
  ListOrdered,
  Network,
  Search,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';

export type ActiveTab =
  | 'discover'
  | 'ai-tools'
  | 'movie-map'
  | 'watch-orders'
  | 'compare'
  | 'quiz';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onOpenWatchlist: () => void;
  onOpenSettings: () => void;
  watchlistCount: number;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
  { id: 'discover', label: 'Discover', icon: <Compass className="h-4 w-4" /> },
  { id: 'ai-tools', label: 'Picker & Blend', icon: <SlidersHorizontal className="h-4 w-4" /> },
  { id: 'movie-map', label: 'Cinema Map', icon: <Network className="h-4 w-4" /> },
  { id: 'watch-orders', label: 'Watch Orders', icon: <ListOrdered className="h-4 w-4" /> },
  { id: 'compare', label: 'Compare', icon: <GitCompare className="h-4 w-4" /> },
  { id: 'quiz', label: 'Trivia', icon: <HelpCircle className="h-4 w-4" /> },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onOpenSearch,
  onOpenWatchlist,
  onOpenSettings,
  watchlistCount,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08080b]/96">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => onTabChange('discover')}
            className="group flex items-center gap-2.5 text-left"
          >
            <div className="fluid-pill relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-red-500/45 bg-[#0b0b0f] group-hover:scale-105">
              <img
                src="/bhaireco-logo.png"
                alt="BhaiReco Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Bhai<span className="text-red-500">Reco</span>
            </span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="no-scrollbar hidden items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`fluid-pill inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
                  active
                    ? 'bg-red-600 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="fluid-pill inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-red-500/50 hover:bg-white/10"
          >
            <Search className="h-3.5 w-3.5 text-red-400" />
            <span className="hidden whitespace-nowrap sm:inline">Search Movies</span>
          </button>

          <button
            type="button"
            onClick={onOpenWatchlist}
            className="fluid-pill relative inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-400/50 hover:bg-white/10"
            title="Open My Watchlist"
          >
            <Bookmark className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Queue</span>
            {watchlistCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 font-mono-tech text-[10px] font-bold text-white">
                {watchlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="fluid-pill rounded-xl border border-white/15 bg-white/[0.04] p-2 text-slate-300 hover:border-orange-400/45 hover:bg-white/10 hover:text-white"
            title="System Health & API Settings"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-white/5 px-4 py-2 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`fluid-pill inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
                active
                  ? 'bg-red-600 text-white'
                  : 'bg-white/[0.04] text-slate-300'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
