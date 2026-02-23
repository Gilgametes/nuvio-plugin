import { useState, useMemo, useCallback } from 'react';
import {
  Search, Play, Film, Download, Sparkles, Gem, LayoutGrid,
  ExternalLink, Shield, ShieldAlert, Zap, ZapOff, Wifi, WifiOff,
  ToggleLeft, ToggleRight, Settings, X, Check,
  Globe, Clock, AlertTriangle, Activity, Eye, Star, CircleDot,
  Layers, Monitor, RefreshCw, Info, ChevronDown
} from 'lucide-react';
import { sources, categories } from './data/sources';
import type { Source } from './types';
import { cn } from './utils/cn';
import { ShowboxAPIManager } from './components/ShowboxAPIManager';

const categoryIcons: Record<string, React.ReactNode> = {
  grid: <LayoutGrid size={16} />,
  play: <Play size={16} />,
  film: <Film size={16} />,
  sparkles: <Sparkles size={16} />,
  download: <Download size={16} />,
  gem: <Gem size={16} />,
  database: <Activity size={16} />,
};

function StatusBadge({ status }: { status: Source['status'] }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider',
      status === 'online' && 'bg-emerald-500/10 text-emerald-400',
      status === 'offline' && 'bg-red-500/10 text-red-400',
      status === 'unstable' && 'bg-amber-500/10 text-amber-400',
    )}>
      <span className={cn(
        'h-1.5 w-1.5 rounded-full',
        status === 'online' && 'bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.6)]',
        status === 'offline' && 'bg-red-400',
        status === 'unstable' && 'bg-amber-400',
      )} />
      {status}
    </span>
  );
}

function SpeedBadge({ speed }: { speed: Source['speed'] }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
      speed === 'fast' && 'bg-emerald-500/10 text-emerald-400',
      speed === 'medium' && 'bg-amber-500/10 text-amber-400',
      speed === 'slow' && 'bg-red-500/10 text-red-400',
    )}>
      {speed === 'fast' ? <Zap size={10} /> : speed === 'slow' ? <ZapOff size={10} /> : <Activity size={10} />}
      {speed}
    </span>
  );
}

function ReliabilityBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/5">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-700',
            value >= 90 ? 'bg-emerald-400' : value >= 75 ? 'bg-amber-400' : 'bg-red-400',
          )}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-[11px] font-medium text-nuvio-text-dim">{value}%</span>
    </div>
  );
}

function ToggleSwitch({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} className="group relative">
      {enabled ? (
        <ToggleRight size={28} className="text-nuvio-accent transition-colors group-hover:text-nuvio-accent-light" />
      ) : (
        <ToggleLeft size={28} className="text-nuvio-text-dim transition-colors group-hover:text-zinc-400" />
      )}
    </button>
  );
}

function SourceCard({
  source,
  enabled,
  onToggle,
  onSelect,
  index,
}: {
  source: Source;
  enabled: boolean;
  onToggle: () => void;
  onSelect: () => void;
  index: number;
}) {
  return (
    <div
      className="animate-fade-in group relative overflow-hidden rounded-xl border border-nuvio-border bg-nuvio-card transition-all duration-300 hover:border-nuvio-accent/30 hover:bg-nuvio-card-hover hover:shadow-lg hover:shadow-nuvio-accent/5"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Top accent line */}
      <div
        className="h-0.5 w-full opacity-60 transition-opacity group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, transparent, ${source.color}, transparent)` }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl text-xl shadow-lg transition-transform group-hover:scale-110"
              style={{ background: `${source.color}15`, boxShadow: `0 4px 12px ${source.color}15` }}
            >
              {source.icon}
            </div>
            <div>
              <h3 className="font-semibold text-nuvio-text">{source.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <StatusBadge status={source.status} />
                <SpeedBadge speed={source.speed} />
              </div>
            </div>
          </div>
          <ToggleSwitch enabled={enabled} onToggle={onToggle} />
        </div>

        {/* Description */}
        <p className="mb-4 text-sm leading-relaxed text-nuvio-text-dim line-clamp-2">
          {source.description}
        </p>

        {/* Tags */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {source.tags.slice(0, 4).map(tag => (
            <span
              key={tag}
              className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-nuvio-text-dim"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Quality badges */}
        <div className="mb-4 flex items-center gap-1.5">
          {source.quality.map(q => (
            <span
              key={q}
              className="rounded-md border border-nuvio-border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-nuvio-text-dim"
            >
              {q}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-nuvio-border pt-3">
          <div className="flex items-center gap-3">
            <ReliabilityBar value={source.reliability} />
            {source.requiresVPN && (
              <span className="flex items-center gap-1 text-[11px] text-amber-400/80">
                <ShieldAlert size={12} />
                VPN
              </span>
            )}
          </div>
          <button
            onClick={onSelect}
            className="flex items-center gap-1 rounded-lg bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-nuvio-text-dim transition-all hover:bg-nuvio-accent/10 hover:text-nuvio-accent-light"
          >
            <Eye size={12} />
            Details
          </button>
        </div>
      </div>

      {/* Enabled overlay shimmer */}
      {enabled && <div className="shimmer-bg pointer-events-none absolute inset-0" />}
    </div>
  );
}

function SourceDetail({
  source,
  enabled,
  onToggle,
  onClose,
}: {
  source: Source;
  enabled: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="animate-scale-in relative w-full max-w-2xl overflow-hidden rounded-2xl border border-nuvio-border bg-nuvio-card shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header gradient */}
        <div
          className="h-1 w-full"
          style={{ background: `linear-gradient(90deg, ${source.color}, ${source.color}88, transparent)` }}
        />

        <div className="p-6">
          {/* Top row */}
          <div className="mb-6 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                style={{ background: `${source.color}15`, boxShadow: `0 8px 24px ${source.color}20` }}
              >
                {source.icon}
              </div>
              <div>
                <h2 className="text-xl font-bold text-nuvio-text">{source.name}</h2>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge status={source.status} />
                  <SpeedBadge speed={source.speed} />
                  <span className="text-[11px] text-nuvio-text-dim flex items-center gap-1">
                    <Clock size={10} /> {source.lastChecked}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-nuvio-text-dim transition-colors hover:bg-white/5 hover:text-nuvio-text"
            >
              <X size={20} />
            </button>
          </div>

          {/* Description */}
          <p className="mb-6 text-sm leading-relaxed text-nuvio-text-dim">{source.description}</p>

          {/* Stats Grid */}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-white/[0.03] p-3 border border-nuvio-border">
              <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-nuvio-text-dim">Reliability</div>
              <ReliabilityBar value={source.reliability} />
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3 border border-nuvio-border">
              <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-nuvio-text-dim">Ad Level</div>
              <span className={cn(
                'text-sm font-semibold capitalize',
                source.adLevel === 'none' || source.adLevel === 'low' ? 'text-emerald-400' :
                source.adLevel === 'medium' ? 'text-amber-400' : 'text-red-400'
              )}>
                {source.adLevel}
              </span>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3 border border-nuvio-border">
              <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-nuvio-text-dim">VPN Required</div>
              <span className={cn(
                'flex items-center gap-1 text-sm font-semibold',
                source.requiresVPN ? 'text-amber-400' : 'text-emerald-400'
              )}>
                {source.requiresVPN ? <ShieldAlert size={14} /> : <Shield size={14} />}
                {source.requiresVPN ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3 border border-nuvio-border">
              <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-nuvio-text-dim">Category</div>
              <span className="text-sm font-semibold capitalize text-nuvio-text">{source.category}</span>
            </div>
          </div>

          {/* Quality Options */}
          <div className="mb-6">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-nuvio-text-dim">Supported Quality</h4>
            <div className="flex flex-wrap gap-2">
              {source.quality.map(q => (
                <span
                  key={q}
                  className="rounded-lg border border-nuvio-accent/20 bg-nuvio-accent/5 px-3 py-1 text-xs font-bold text-nuvio-accent-light"
                >
                  {q}
                </span>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="mb-6">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-nuvio-text-dim">Features</h4>
            <div className="grid grid-cols-2 gap-2">
              {source.features.map(feature => (
                <div key={feature} className="flex items-center gap-2 text-sm text-nuvio-text">
                  <Check size={14} className="text-nuvio-accent shrink-0" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="mb-6">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-nuvio-text-dim">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {source.tags.map(tag => (
                <span key={tag} className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-nuvio-text-dim">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 border-t border-nuvio-border pt-5">
            <button
              onClick={onToggle}
              className={cn(
                'flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all',
                enabled
                  ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                  : 'bg-nuvio-accent text-white hover:bg-nuvio-accent/80 shadow-lg shadow-nuvio-accent/20'
              )}
            >
              {enabled ? (
                <>
                  <WifiOff size={16} /> Disable Source
                </>
              ) : (
                <>
                  <Wifi size={16} /> Enable Source
                </>
              )}
            </button>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-nuvio-border bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-nuvio-text-dim transition-all hover:border-nuvio-accent/30 hover:text-nuvio-text"
            >
              <ExternalLink size={16} /> Visit Website
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Header({
  enabledCount,
  totalCount,
  onSettingsToggle,
}: {
  enabledCount: number;
  totalCount: number;
  onSettingsToggle: () => void;
}) {
  return (
    <header className="border-b border-nuvio-border bg-nuvio-bg/80 backdrop-blur-xl sticky top-0 z-40">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Nuvio Logo */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-nuvio-accent to-purple-600 shadow-lg shadow-nuvio-accent/25">
              <Layers size={18} className="text-white" />
              <div className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-nuvio-bg shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-nuvio-text">
                nuvio<span className="text-nuvio-accent">.</span>plugins
              </h1>
              <p className="text-[11px] text-nuvio-text-dim -mt-0.5">Source Manager v1.1</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Stats pill */}
          <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/[0.04] border border-nuvio-border px-4 py-1.5">
            <CircleDot size={12} className="text-nuvio-accent" />
            <span className="text-xs text-nuvio-text-dim">
              <span className="font-semibold text-nuvio-text">{enabledCount}</span> / {totalCount} active
            </span>
          </div>

          {/* Settings */}
          <button
            onClick={onSettingsToggle}
            className="rounded-xl border border-nuvio-border bg-white/[0.03] p-2.5 text-nuvio-text-dim transition-all hover:border-nuvio-accent/30 hover:text-nuvio-text"
          >
            <Settings size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}

function SettingsPanel({
  onClose,
  enabledSources,
  onToggleAll,
  onResetAll,
}: {
  onClose: () => void;
  enabledSources: Set<string>;
  onToggleAll: (enable: boolean) => void;
  onResetAll: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-2xl border border-nuvio-border bg-nuvio-card shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-nuvio-accent via-purple-500 to-pink-500" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nuvio-accent/10">
                <Settings size={18} className="text-nuvio-accent" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-nuvio-text">Plugin Settings</h2>
                <p className="text-xs text-nuvio-text-dim">Configure your source preferences</p>
              </div>
            </div>
            <button onClick={onClose} className="rounded-lg p-2 text-nuvio-text-dim hover:bg-white/5 hover:text-nuvio-text">
              <X size={18} />
            </button>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-nuvio-border bg-white/[0.02] p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-nuvio-text">Active Sources</span>
                <span className="text-xs text-nuvio-accent font-semibold">{enabledSources.size} enabled</span>
              </div>
              <p className="text-xs text-nuvio-text-dim mb-3">Manage which sources are active in your plugin</p>
              <div className="flex gap-2">
                <button
                  onClick={() => onToggleAll(true)}
                  className="flex-1 rounded-lg bg-nuvio-accent/10 py-2 text-xs font-semibold text-nuvio-accent hover:bg-nuvio-accent/20 transition-colors"
                >
                  Enable All
                </button>
                <button
                  onClick={() => onToggleAll(false)}
                  className="flex-1 rounded-lg bg-white/[0.04] py-2 text-xs font-semibold text-nuvio-text-dim hover:bg-white/[0.08] transition-colors"
                >
                  Disable All
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-nuvio-border bg-white/[0.02] p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-nuvio-text">VPN Notice</span>
                <AlertTriangle size={14} className="text-amber-400" />
              </div>
              <p className="text-xs text-nuvio-text-dim">
                Some sources require a VPN for safe access. Sources marked with a VPN badge are recommended to be used with a VPN enabled.
              </p>
            </div>

            <div className="rounded-xl border border-nuvio-border bg-white/[0.02] p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-nuvio-text">Reset Configuration</span>
                <RefreshCw size={14} className="text-nuvio-text-dim" />
              </div>
              <p className="text-xs text-nuvio-text-dim mb-3">Reset all settings to defaults</p>
              <button
                onClick={onResetAll}
                className="w-full rounded-lg bg-red-500/10 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition-colors"
              >
                Reset to Defaults
              </button>
            </div>

            <div className="rounded-xl border border-nuvio-border bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 mb-1">
                <Info size={14} className="text-nuvio-accent" />
                <span className="text-sm font-medium text-nuvio-text">About</span>
              </div>
              <p className="text-xs text-nuvio-text-dim">
                Nuvio Source Plugin Manager v1.0. This plugin aggregates multiple streaming and download sources for easy management within the Nuvio ecosystem.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function App() {
  const [enabledSources, setEnabledSources] = useState<Set<string>>(
    () => new Set(sources.map(s => s.id))
  );
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState<Source | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'reliability' | 'speed'>('reliability');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const toggleSource = useCallback((id: string) => {
    setEnabledSources(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback((enable: boolean) => {
    if (enable) {
      setEnabledSources(new Set(sources.map(s => s.id)));
    } else {
      setEnabledSources(new Set());
    }
  }, []);

  const resetAll = useCallback(() => {
    setEnabledSources(new Set(sources.map(s => s.id)));
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('reliability');
  }, []);

  const filteredSources = useMemo(() => {
    let result = sources;

    if (selectedCategory !== 'all') {
      result = result.filter(s => s.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some(t => t.toLowerCase().includes(q)) ||
        s.category.toLowerCase().includes(q)
      );
    }

    result = [...result].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'reliability') return b.reliability - a.reliability;
      if (sortBy === 'speed') {
        const order = { fast: 0, medium: 1, slow: 2 };
        return order[a.speed] - order[b.speed];
      }
      return 0;
    });

    return result;
  }, [selectedCategory, searchQuery, sortBy]);

  return (
    <div className="flex min-h-screen flex-col bg-nuvio-bg text-nuvio-text">
      <Header
        enabledCount={enabledSources.size}
        totalCount={sources.length}
        onSettingsToggle={() => setShowSettings(true)}
      />

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-nuvio-border bg-nuvio-sidebar shrink-0">
          <div className="p-4">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-nuvio-text-dim px-2">
              Categories
            </h3>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all whitespace-nowrap shrink-0',
                    selectedCategory === cat.id
                      ? 'bg-nuvio-accent/10 text-nuvio-accent-light border border-nuvio-accent/20'
                      : 'text-nuvio-text-dim hover:bg-white/[0.04] hover:text-nuvio-text border border-transparent'
                  )}
                >
                  {categoryIcons[cat.icon]}
                  {cat.label}
                  <span className={cn(
                    'ml-auto text-[11px] rounded-full px-1.5 py-0.5 hidden lg:inline',
                    selectedCategory === cat.id ? 'bg-nuvio-accent/20 text-nuvio-accent-light' : 'bg-white/[0.04] text-nuvio-text-dim'
                  )}>
                    {cat.id === 'all' ? sources.length : cat.id === 'showbox' ? '⚡' : sources.filter(s => s.category === cat.id).length}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          {/* Quick Stats */}
          <div className="hidden lg:block border-t border-nuvio-border p-4">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-nuvio-text-dim px-2">
              Quick Stats
            </h3>
            <div className="space-y-2 px-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-nuvio-text-dim flex items-center gap-1.5"><Globe size={12} /> Total Sources</span>
                <span className="font-semibold text-nuvio-text">{sources.length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-nuvio-text-dim flex items-center gap-1.5"><Wifi size={12} /> Active</span>
                <span className="font-semibold text-emerald-400">{enabledSources.size}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-nuvio-text-dim flex items-center gap-1.5"><WifiOff size={12} /> Inactive</span>
                <span className="font-semibold text-nuvio-text-dim">{sources.length - enabledSources.size}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-nuvio-text-dim flex items-center gap-1.5"><Shield size={12} /> VPN Required</span>
                <span className="font-semibold text-amber-400">{sources.filter(s => s.requiresVPN).length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-nuvio-text-dim flex items-center gap-1.5"><Star size={12} /> Avg Reliability</span>
                <span className="font-semibold text-nuvio-text">
                  {Math.round(sources.reduce((a, s) => a + s.reliability, 0) / sources.length)}%
                </span>
              </div>
            </div>
          </div>

          {/* Powered by */}
          <div className="hidden lg:block border-t border-nuvio-border p-4">
            <div className="rounded-xl bg-gradient-to-br from-nuvio-accent/5 to-purple-500/5 border border-nuvio-accent/10 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Monitor size={12} className="text-nuvio-accent" />
                <span className="text-[11px] font-semibold text-nuvio-accent-light">Nuvio Plugin</span>
              </div>
              <p className="text-[10px] text-nuvio-text-dim leading-relaxed">
                All sources are fetched and managed through the Nuvio plugin ecosystem.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6">
          {/* Search & Controls (hidden in Showbox view) */}
          {selectedCategory !== 'showbox' && (
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              {/* Search */}
              <div className="relative flex-1 w-full">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-nuvio-text-dim" />
                <input
                  type="text"
                  placeholder="Search sources, tags, categories..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-nuvio-border bg-nuvio-card py-2.5 pl-10 pr-4 text-sm text-nuvio-text placeholder-nuvio-text-dim outline-none transition-all focus:border-nuvio-accent/40 focus:ring-1 focus:ring-nuvio-accent/20"
                />
              </div>

              {/* Sort */}
              <div className="relative">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="flex items-center gap-2 rounded-xl border border-nuvio-border bg-nuvio-card px-4 py-2.5 text-sm text-nuvio-text-dim transition-all hover:border-nuvio-accent/30 hover:text-nuvio-text"
                >
                  Sort: <span className="font-medium text-nuvio-text capitalize">{sortBy}</span>
                  <ChevronDown size={14} />
                </button>
                {showSortDropdown && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowSortDropdown(false)} />
                    <div className="absolute right-0 top-full mt-1 z-20 w-44 rounded-xl border border-nuvio-border bg-nuvio-card shadow-xl overflow-hidden">
                      {(['reliability', 'name', 'speed'] as const).map(option => (
                        <button
                          key={option}
                          onClick={() => { setSortBy(option); setShowSortDropdown(false); }}
                          className={cn(
                            'w-full px-4 py-2.5 text-left text-sm transition-colors capitalize',
                            sortBy === option ? 'bg-nuvio-accent/10 text-nuvio-accent-light' : 'text-nuvio-text-dim hover:bg-white/[0.04] hover:text-nuvio-text'
                          )}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Showbox API Manager or Source Grid */}
          {selectedCategory === 'showbox' ? (
            <ShowboxAPIManager />
          ) : (
            <>
              {/* Results Info */}
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs text-nuvio-text-dim">
                  Showing <span className="font-semibold text-nuvio-text">{filteredSources.length}</span> source{filteredSources.length !== 1 ? 's' : ''}
                  {selectedCategory !== 'all' && (
                    <span> in <span className="text-nuvio-accent capitalize">{selectedCategory}</span></span>
                  )}
                </p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="flex items-center gap-1 text-xs text-nuvio-accent hover:text-nuvio-accent-light"
                  >
                    <X size={12} /> Clear search
                  </button>
                )}
              </div>

              {/* Source Grid */}
              {filteredSources.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredSources.map((source, i) => (
                    <SourceCard
                      key={source.id}
                      source={source}
                      enabled={enabledSources.has(source.id)}
                      onToggle={() => toggleSource(source.id)}
                      onSelect={() => setSelectedSource(source)}
                      index={i}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.03] border border-nuvio-border">
                    <Search size={24} className="text-nuvio-text-dim" />
                  </div>
                  <h3 className="mb-1 text-lg font-semibold text-nuvio-text">No sources found</h3>
                  <p className="text-sm text-nuvio-text-dim">Try adjusting your search or category filter</p>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                    className="mt-4 rounded-xl bg-nuvio-accent/10 px-4 py-2 text-sm font-medium text-nuvio-accent hover:bg-nuvio-accent/20 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </>
          )}

          {/* Footer */}
          <footer className="mt-12 border-t border-nuvio-border pt-6 pb-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-nuvio-text-dim">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-gradient-to-br from-nuvio-accent to-purple-600 flex items-center justify-center">
                  <Layers size={10} className="text-white" />
                </div>
                <span>Nuvio Plugin Ecosystem</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Activity size={12} className="text-emerald-400" />
                  All systems operational
                </span>
                <span>v1.1.0</span>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Modals */}
      {selectedSource && (
        <SourceDetail
          source={selectedSource}
          enabled={enabledSources.has(selectedSource.id)}
          onToggle={() => toggleSource(selectedSource.id)}
          onClose={() => setSelectedSource(null)}
        />
      )}

      {showSettings && (
        <SettingsPanel
          onClose={() => setShowSettings(false)}
          enabledSources={enabledSources}
          onToggleAll={toggleAll}
          onResetAll={resetAll}
        />
      )}
    </div>
  );
}
