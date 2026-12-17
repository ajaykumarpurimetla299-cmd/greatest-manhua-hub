import type { SyncProvider } from "@/lib/providers/sync-engine";

export type ProviderSyncContext = {
  provider: SyncProvider;
  runId: string;
  searchTerm?: string;
  page?: number;
};

export type ProviderSyncSummary = {
  discovered: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  message?: string;
};

export type ProviderCapabilities = {
  metadata: boolean;
  covers: boolean;
  chapters: boolean;
  chapterPages: boolean;
};

export interface ProviderAdapter {
  providerKey: string;
  capabilities: ProviderCapabilities;

  syncCatalog(
    context: ProviderSyncContext
  ): Promise<ProviderSyncSummary>;

  syncChapters?(
    context: ProviderSyncContext
  ): Promise<ProviderSyncSummary>;

  syncChapterPages?(
    context: ProviderSyncContext
  ): Promise<ProviderSyncSummary>;
}