export type SourceCategory = 'streaming' | 'movies' | 'anime' | 'downloads' | '4k-uhd';

export interface Source {
  id: string;
  name: string;
  url: string;
  description: string;
  category: SourceCategory;
  tags: string[];
  icon: string;
  color: string;
  features: string[];
  quality: string[];
  status: 'online' | 'offline' | 'unstable';
  reliability: number; // 0-100
  speed: 'fast' | 'medium' | 'slow';
  adLevel: 'none' | 'low' | 'medium' | 'high';
  requiresVPN: boolean;
  lastChecked: string;
}

export interface PluginConfig {
  enabledSources: string[];
  preferredQuality: string;
  autoPlay: boolean;
  subtitles: boolean;
  defaultCategory: string;
}

export interface ShowboxAPI {
  id: string;
  name: string;
  url: string;
  status: 'online' | 'offline' | 'checking' | 'error';
  dataRemaining: number; // percentage 0-100
  dataUsed: number; // in GB
  dataLimit: number; // in GB
  latency: number; // in ms
  lastChecked: string;
  requestsToday: number;
  requestLimit: number;
  addedAt: string;
  isActive: boolean; // whether this is the auto-selected best API
}
