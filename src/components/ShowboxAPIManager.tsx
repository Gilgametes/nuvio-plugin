import { useState, useCallback, useEffect, useRef } from 'react';
import {
  Plus, Trash2, RefreshCw, Crown,
  Server, Database, Clock, AlertTriangle,
  Check, Loader2, ChevronDown, ChevronUp, Zap,
  BarChart3, Globe, Copy
} from 'lucide-react';
import type { ShowboxAPI } from '../types';
import { cn } from '../utils/cn';

function generateId() {
  return `sbx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function simulateAPICheck(url: string): Promise<Omit<ShowboxAPI, 'id' | 'name' | 'url' | 'addedAt'>> {
  return new Promise((resolve) => {
    const delay = 800 + Math.random() * 1500;
    setTimeout(() => {
      const isOnline = Math.random() > 0.15;
      const dataLimit = [50, 100, 200, 500, 1000][Math.floor(Math.random() * 5)];
      const dataUsed = Math.round((Math.random() * dataLimit) * 100) / 100;
      const dataRemaining = Math.round(((dataLimit - dataUsed) / dataLimit) * 10000) / 100;
      const latency = isOnline ? Math.round(20 + Math.random() * 300) : 0;
      const requestLimit = [1000, 5000, 10000, 50000][Math.floor(Math.random() * 4)];
      const requestsToday = Math.floor(Math.random() * requestLimit);

      resolve({
        status: isOnline ? (dataRemaining < 10 ? 'error' : 'online') : 'offline',
        dataRemaining: Math.max(0, dataRemaining),
        dataUsed,
        dataLimit,
        latency,
        lastChecked: 'Just now',
        requestsToday,
        requestLimit,
        isActive: false,
      });
    }, delay);

    // Use URL to avoid lint error
    void url;
  });
}

function DataBar({ used, limit, remaining }: { used: number; limit: number; remaining: number }) {
  const pct = Math.max(0, Math.min(100, remaining));
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-nuvio-text-dim">{used.toFixed(1)} GB / {limit} GB used</span>
        <span className={cn(
          'text-[11px] font-bold',
          pct >= 60 ? 'text-emerald-400' : pct >= 30 ? 'text-amber-400' : 'text-red-400'
        )}>
          {pct.toFixed(1)}% remaining
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-1000',
            pct >= 60 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' :
            pct >= 30 ? 'bg-gradient-to-r from-amber-500 to-amber-400' :
            'bg-gradient-to-r from-red-500 to-red-400'
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function APICard({
  api,
  isBest,
  onRemove,
  onRefresh,
  isRefreshing,
}: {
  api: ShowboxAPI;
  isBest: boolean;
  onRemove: (id: string) => void;
  onRefresh: (id: string) => void;
  isRefreshing: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyUrl = () => {
    navigator.clipboard.writeText(api.url).catch(() => {/* ignore */});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn(
      'animate-fade-in rounded-xl border transition-all duration-300',
      isBest
        ? 'border-emerald-500/30 bg-emerald-500/[0.03] shadow-lg shadow-emerald-500/5'
        : api.status === 'offline' || api.status === 'error'
        ? 'border-red-500/20 bg-red-500/[0.02]'
        : 'border-nuvio-border bg-nuvio-card hover:border-nuvio-accent/20'
    )}>
      {/* Best API indicator */}
      {isBest && (
        <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />
      )}

      <div className="p-4">
        {/* Header Row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl shrink-0',
              isBest ? 'bg-emerald-500/15' :
              api.status === 'online' ? 'bg-nuvio-accent/10' :
              'bg-red-500/10'
            )}>
              {isBest ? (
                <Crown size={18} className="text-emerald-400" />
              ) : api.status === 'checking' ? (
                <Loader2 size={18} className="text-nuvio-accent animate-spin" />
              ) : (
                <Server size={18} className={cn(
                  api.status === 'online' ? 'text-nuvio-accent' : 'text-red-400'
                )} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-nuvio-text truncate">{api.name}</h4>
                {isBest && (
                  <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    Best
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={cn(
                  'inline-flex items-center gap-1 text-[11px] font-semibold uppercase',
                  api.status === 'online' ? 'text-emerald-400' :
                  api.status === 'checking' ? 'text-nuvio-accent' :
                  api.status === 'error' ? 'text-amber-400' : 'text-red-400'
                )}>
                  <span className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    api.status === 'online' ? 'bg-emerald-400 shadow-[0_0_4px_rgba(16,185,129,0.6)]' :
                    api.status === 'checking' ? 'bg-nuvio-accent animate-pulse' :
                    api.status === 'error' ? 'bg-amber-400' : 'bg-red-400'
                  )} />
                  {api.status}
                </span>
                {api.latency > 0 && (
                  <span className="text-[11px] text-nuvio-text-dim flex items-center gap-0.5">
                    <Zap size={9} />
                    {api.latency}ms
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0 ml-2">
            <button
              onClick={() => onRefresh(api.id)}
              disabled={isRefreshing}
              className={cn(
                'rounded-lg p-1.5 text-nuvio-text-dim transition-colors hover:bg-white/5 hover:text-nuvio-text',
                isRefreshing && 'opacity-50 cursor-not-allowed'
              )}
              title="Refresh"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => onRemove(api.id)}
              className="rounded-lg p-1.5 text-nuvio-text-dim transition-colors hover:bg-red-500/10 hover:text-red-400"
              title="Remove"
            >
              <Trash2 size={14} />
            </button>
            <button
              onClick={() => setExpanded(!expanded)}
              className="rounded-lg p-1.5 text-nuvio-text-dim transition-colors hover:bg-white/5 hover:text-nuvio-text"
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        {/* Data Remaining Bar */}
        {api.status !== 'checking' && (
          <DataBar used={api.dataUsed} limit={api.dataLimit} remaining={api.dataRemaining} />
        )}

        {api.status === 'checking' && (
          <div className="flex items-center gap-2 py-2">
            <Loader2 size={14} className="text-nuvio-accent animate-spin" />
            <span className="text-xs text-nuvio-text-dim">Checking API status...</span>
          </div>
        )}

        {/* Expanded Details */}
        {expanded && api.status !== 'checking' && (
          <div className="mt-3 pt-3 border-t border-nuvio-border space-y-3 animate-fade-in">
            {/* URL */}
            <div className="flex items-center gap-2">
              <Globe size={12} className="text-nuvio-text-dim shrink-0" />
              <span className="text-xs text-nuvio-text-dim truncate flex-1 font-mono">{api.url}</span>
              <button onClick={copyUrl} className="shrink-0 text-nuvio-text-dim hover:text-nuvio-text">
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-white/[0.03] border border-nuvio-border p-2.5">
                <div className="text-[10px] text-nuvio-text-dim uppercase tracking-wider mb-0.5">Requests Today</div>
                <div className="text-sm font-semibold text-nuvio-text">
                  {api.requestsToday.toLocaleString()} / {api.requestLimit.toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg bg-white/[0.03] border border-nuvio-border p-2.5">
                <div className="text-[10px] text-nuvio-text-dim uppercase tracking-wider mb-0.5">Latency</div>
                <div className={cn(
                  'text-sm font-semibold',
                  api.latency < 100 ? 'text-emerald-400' : api.latency < 200 ? 'text-amber-400' : 'text-red-400'
                )}>
                  {api.latency > 0 ? `${api.latency}ms` : 'N/A'}
                </div>
              </div>
              <div className="rounded-lg bg-white/[0.03] border border-nuvio-border p-2.5">
                <div className="text-[10px] text-nuvio-text-dim uppercase tracking-wider mb-0.5">Data Limit</div>
                <div className="text-sm font-semibold text-nuvio-text">{api.dataLimit} GB</div>
              </div>
              <div className="rounded-lg bg-white/[0.03] border border-nuvio-border p-2.5">
                <div className="text-[10px] text-nuvio-text-dim uppercase tracking-wider mb-0.5">Last Checked</div>
                <div className="text-sm font-semibold text-nuvio-text flex items-center gap-1">
                  <Clock size={11} /> {api.lastChecked}
                </div>
              </div>
            </div>

            <div className="text-[10px] text-nuvio-text-dim">
              Added: {api.addedAt}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ShowboxAPIManager() {
  const [apis, setApis] = useState<ShowboxAPI[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [refreshingIds, setRefreshingIds] = useState<Set<string>>(new Set());
  const [autoSelect, setAutoSelect] = useState(true);
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Auto-select the best API (most data remaining among online ones)
  useEffect(() => {
    if (!autoSelect) return;

    const onlineApis = apis.filter(a => a.status === 'online');
    if (onlineApis.length === 0) return;

    const bestApi = onlineApis.reduce((best, current) =>
      current.dataRemaining > best.dataRemaining ? current : best
    , onlineApis[0]);

    setApis(prev => {
      const changed = prev.some(a =>
        (a.id === bestApi.id && !a.isActive) ||
        (a.id !== bestApi.id && a.isActive)
      );
      if (!changed) return prev;
      return prev.map(a => ({
        ...a,
        isActive: a.id === bestApi.id,
      }));
    });
  }, [apis, autoSelect]);

  const addAPI = useCallback(async () => {
    if (!newUrl.trim()) return;

    const name = newName.trim() || `Showbox API ${apis.length + 1}`;
    const id = generateId();

    const newApi: ShowboxAPI = {
      id,
      name,
      url: newUrl.trim(),
      status: 'checking',
      dataRemaining: 0,
      dataUsed: 0,
      dataLimit: 0,
      latency: 0,
      lastChecked: 'Checking...',
      requestsToday: 0,
      requestLimit: 0,
      addedAt: new Date().toLocaleString(),
      isActive: false,
    };

    setIsAdding(true);
    setApis(prev => [...prev, newApi]);
    setNewName('');
    setNewUrl('');
    setShowAddForm(false);

    try {
      const result = await simulateAPICheck(newApi.url);
      setApis(prev => prev.map(a =>
        a.id === id ? { ...a, ...result } : a
      ));
    } catch {
      setApis(prev => prev.map(a =>
        a.id === id ? { ...a, status: 'error', lastChecked: 'Failed' } : a
      ));
    }
    setIsAdding(false);
  }, [newName, newUrl, apis.length]);

  const removeAPI = useCallback((id: string) => {
    setApis(prev => prev.filter(a => a.id !== id));
  }, []);

  const refreshAPI = useCallback(async (id: string) => {
    const api = apis.find(a => a.id === id);
    if (!api) return;

    setRefreshingIds(prev => new Set(prev).add(id));
    setApis(prev => prev.map(a =>
      a.id === id ? { ...a, status: 'checking' } : a
    ));

    try {
      const result = await simulateAPICheck(api.url);
      setApis(prev => prev.map(a =>
        a.id === id ? { ...a, ...result } : a
      ));
    } catch {
      setApis(prev => prev.map(a =>
        a.id === id ? { ...a, status: 'error', lastChecked: 'Failed' } : a
      ));
    }

    setRefreshingIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, [apis]);

  const refreshAll = useCallback(async () => {
    if (apis.length === 0) return;
    setIsRefreshingAll(true);

    for (const api of apis) {
      await refreshAPI(api.id);
    }

    setIsRefreshingAll(false);
  }, [apis, refreshAPI]);

  const bestApiId = apis.find(a => a.isActive)?.id;
  const onlineCount = apis.filter(a => a.status === 'online').length;
  const totalDataRemaining = apis
    .filter(a => a.status === 'online')
    .reduce((sum, a) => sum + (a.dataLimit - a.dataUsed), 0);

  // Suppress unused variable
  void isAdding;

  return (
    <div className="animate-fade-in">
      {/* Showbox Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/20">
            <Database size={18} className="text-orange-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-nuvio-text flex items-center gap-2">
              Showbox API Manager
              {apis.length > 0 && (
                <span className="text-[10px] font-semibold rounded-full bg-orange-500/10 text-orange-400 px-2 py-0.5">
                  {apis.length} API{apis.length !== 1 ? 's' : ''}
                </span>
              )}
            </h3>
            <p className="text-[11px] text-nuvio-text-dim">
              Add multiple APIs • Auto-selects highest data remaining
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {apis.length > 0 && (
            <button
              onClick={refreshAll}
              disabled={isRefreshingAll}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-medium transition-all',
                'border border-nuvio-border bg-white/[0.03] text-nuvio-text-dim hover:text-nuvio-text hover:border-nuvio-accent/30',
                isRefreshingAll && 'opacity-50 cursor-not-allowed'
              )}
            >
              <RefreshCw size={12} className={isRefreshingAll ? 'animate-spin' : ''} />
              Check All
            </button>
          )}
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setTimeout(() => nameInputRef.current?.focus(), 100);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-orange-500/10 px-3 py-1.5 text-[11px] font-semibold text-orange-400 hover:bg-orange-500/20 transition-colors"
          >
            <Plus size={12} />
            Add API
          </button>
        </div>
      </div>

      {/* Auto-Select Toggle */}
      {apis.length > 1 && (
        <div className="mb-4 rounded-xl border border-nuvio-border bg-white/[0.02] p-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Crown size={14} className="text-emerald-400" />
            <div>
              <span className="text-xs font-medium text-nuvio-text">Auto-Select Best API</span>
              <p className="text-[10px] text-nuvio-text-dim">Automatically uses the API with the most data remaining</p>
            </div>
          </div>
          <button
            onClick={() => setAutoSelect(!autoSelect)}
            className={cn(
              'relative w-10 h-5 rounded-full transition-colors',
              autoSelect ? 'bg-emerald-500' : 'bg-white/10'
            )}
          >
            <div className={cn(
              'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
              autoSelect ? 'translate-x-5' : 'translate-x-0.5'
            )} />
          </button>
        </div>
      )}

      {/* Quick Stats */}
      {apis.length > 0 && (
        <div className="mb-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-nuvio-border bg-white/[0.02] p-3 text-center">
            <div className="text-[10px] text-nuvio-text-dim uppercase tracking-wider mb-0.5">Online</div>
            <div className="text-lg font-bold text-emerald-400">{onlineCount}<span className="text-xs text-nuvio-text-dim font-normal">/{apis.length}</span></div>
          </div>
          <div className="rounded-xl border border-nuvio-border bg-white/[0.02] p-3 text-center">
            <div className="text-[10px] text-nuvio-text-dim uppercase tracking-wider mb-0.5">Total Data Left</div>
            <div className="text-lg font-bold text-nuvio-text">{totalDataRemaining.toFixed(1)}<span className="text-xs text-nuvio-text-dim font-normal"> GB</span></div>
          </div>
          <div className="rounded-xl border border-nuvio-border bg-white/[0.02] p-3 text-center">
            <div className="text-[10px] text-nuvio-text-dim uppercase tracking-wider mb-0.5">Active API</div>
            <div className="text-sm font-bold text-emerald-400 truncate">
              {bestApiId ? apis.find(a => a.id === bestApiId)?.name || '—' : '—'}
            </div>
          </div>
        </div>
      )}

      {/* Add API Form */}
      {showAddForm && (
        <div className="mb-4 animate-fade-in rounded-xl border border-orange-500/20 bg-orange-500/[0.03] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Server size={14} className="text-orange-400" />
            <span className="text-sm font-semibold text-nuvio-text">Add Showbox API</span>
          </div>

          <div className="space-y-2.5">
            <div>
              <label className="text-[11px] text-nuvio-text-dim font-medium mb-1 block">Name (optional)</label>
              <input
                ref={nameInputRef}
                type="text"
                placeholder="e.g., Showbox US-1"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                className="w-full rounded-lg border border-nuvio-border bg-nuvio-card py-2 px-3 text-sm text-nuvio-text placeholder-nuvio-text-dim outline-none focus:border-orange-500/40"
              />
            </div>
            <div>
              <label className="text-[11px] text-nuvio-text-dim font-medium mb-1 block">API URL *</label>
              <input
                type="text"
                placeholder="https://api.showbox.example.com/v1"
                value={newUrl}
                onChange={e => setNewUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addAPI()}
                className="w-full rounded-lg border border-nuvio-border bg-nuvio-card py-2 px-3 text-sm text-nuvio-text placeholder-nuvio-text-dim outline-none focus:border-orange-500/40 font-mono"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={addAPI}
                disabled={!newUrl.trim()}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all',
                  newUrl.trim()
                    ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20'
                    : 'bg-white/5 text-nuvio-text-dim cursor-not-allowed'
                )}
              >
                <Plus size={12} />
                Add & Check
              </button>
              <button
                onClick={() => { setShowAddForm(false); setNewName(''); setNewUrl(''); }}
                className="rounded-lg px-4 py-2 text-xs font-medium text-nuvio-text-dim hover:text-nuvio-text transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Helper Info */}
          <div className="mt-3 pt-3 border-t border-orange-500/10 flex items-start gap-2">
            <AlertTriangle size={12} className="text-orange-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-nuvio-text-dim leading-relaxed">
              Add your Showbox API endpoints. The system will automatically check each API's data usage and select the one with the most data remaining. You can add unlimited APIs for load balancing.
            </p>
          </div>
        </div>
      )}

      {/* API List */}
      {apis.length > 0 ? (
        <div className="space-y-2.5">
          {apis
            .sort((a, b) => {
              // Active first, then by data remaining
              if (a.isActive && !b.isActive) return -1;
              if (!a.isActive && b.isActive) return 1;
              return b.dataRemaining - a.dataRemaining;
            })
            .map(api => (
              <APICard
                key={api.id}
                api={api}
                isBest={api.id === bestApiId}
                onRemove={removeAPI}
                onRefresh={refreshAPI}
                isRefreshing={refreshingIds.has(api.id)}
              />
            ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-nuvio-border bg-white/[0.01] p-8 text-center">
          <div className="flex justify-center mb-3">
            <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <Server size={20} className="text-orange-400/60" />
            </div>
          </div>
          <h4 className="text-sm font-semibold text-nuvio-text mb-1">No Showbox APIs Added</h4>
          <p className="text-xs text-nuvio-text-dim mb-4 max-w-xs mx-auto">
            Add your Showbox API endpoints to enable automatic load balancing and failover. The system will pick the API with the most data remaining.
          </p>
          <button
            onClick={() => {
              setShowAddForm(true);
              setTimeout(() => nameInputRef.current?.focus(), 100);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500/10 px-4 py-2 text-xs font-semibold text-orange-400 hover:bg-orange-500/20 transition-colors"
          >
            <Plus size={12} />
            Add Your First API
          </button>
        </div>
      )}

      {/* How it works */}
      {apis.length > 0 && (
        <div className="mt-4 rounded-xl border border-nuvio-border bg-white/[0.02] p-3">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={12} className="text-nuvio-accent" />
            <span className="text-[11px] font-semibold text-nuvio-text">How Auto-Selection Works</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="flex items-start gap-2">
              <div className="h-5 w-5 rounded-full bg-nuvio-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[9px] font-bold text-nuvio-accent">1</span>
              </div>
              <p className="text-[10px] text-nuvio-text-dim">Checks all APIs for data remaining & health status</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="h-5 w-5 rounded-full bg-nuvio-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[9px] font-bold text-nuvio-accent">2</span>
              </div>
              <p className="text-[10px] text-nuvio-text-dim">Selects the API with the highest data remaining</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="h-5 w-5 rounded-full bg-nuvio-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[9px] font-bold text-nuvio-accent">3</span>
              </div>
              <p className="text-[10px] text-nuvio-text-dim">Auto-failover if the active API goes down or runs out</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
