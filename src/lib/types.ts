export type SourceType =
  | "rss"
  | "html"
  | "nextdata"
  | "json"
  | "suggest"
  | "manual";

export type SourceStatus = "ok" | "error" | "never" | "running";

export interface SourceRow {
  id: string;
  name: string;
  type: SourceType;
  url: string;
  category: string;
  enabled: number;
  schedule: "hourly" | "daily" | "weekly" | "manual";
  config: string;
  notes: string;
  last_run_at: string | null;
  last_status: SourceStatus;
  last_message: string | null;
  items_count: number;
  created_at: string;
  updated_at: string;
}

export interface SignalRow {
  id: number;
  source_id: string;
  external_id: string | null;
  title: string;
  url: string | null;
  summary: string | null;
  published_at: string | null;
  fetched_at: string;
  category: string;
  keywords: string | null;
  sentiment: number;
  hash: string;
  raw: string | null;
}

export interface QueryRow {
  id: string;
  query: string;
  cluster: string;
  intent: "informational" | "commercial" | "transactional" | "navigational";
  volume: number;
  growth: number;
  competition: number;
  seasonality: string;
  source: string;
  confidence: "high" | "medium" | "low";
  notes: string | null;
  updated_at: string;
}

export interface NicheRow {
  id: string;
  name: string;
  category: string;
  summary: string;
  audience: string;
  demand: number;
  competition: number;
  margin: number;
  fit: number;
  investment: string;
  payback: string;
  potential: number;
  confidence: "high" | "medium" | "low";
  services: string;
  channels: string;
  risks: string;
  roadmap: string;
  query_ids: string;
  created_at: string;
  updated_at: string;
}

export interface AudienceRow {
  id: string;
  name: string;
  share: number;
  size: number;
  age: string;
  description: string;
  interests: string;
  channels: string;
  pains: string;
  persona: string;
  sort: number;
}

export interface SourceRunRow {
  id: number;
  source_id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  items_added: number;
  message: string | null;
}

export interface SnapshotRow {
  id: number;
  date: string;
  metric: string;
  dimension: string;
  value: number;
  meta: string | null;
}

export interface SettingsRow {
  key: string;
  value: string;
}

export interface FetchedItem {
  externalId?: string;
  title: string;
  url?: string;
  summary?: string;
  publishedAt?: string;
  category?: string;
  keywords?: string[];
  raw?: string;
}

export interface FetchResult {
  items: FetchedItem[];
  queries?: { query: string; source: string }[];
  message?: string;
}
