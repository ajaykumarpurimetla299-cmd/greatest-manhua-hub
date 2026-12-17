
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { getSyncProvider } from "@/lib/providers/sync-engine";
import { getProviderAdapter } from "@/lib/providers/adapters";
import type { ProviderSyncContext } from "@/lib/providers/adapters/types";

type SyncRun = {
  id: string;
  provider_id: string;
  status: string;
  details: Record<string, unknown> | null;
};

export async function executeProviderSync(runId: string) {
  // Atomically claim the queued job.
  const { data: claimedRun, error: claimError } = await supabaseAdmin
    .from("provider_sync_runs")
    .update({
      status: "running",
      started_at: new Date().toISOString(),
      error_message: null,
    })
    .eq("id", runId)
    .eq("status", "queued")
    .select("id, provider_id, status, details")
    .maybeSingle();

  if (claimError) {
    throw new Error("Unable to claim synchronization job.");
  }

  if (!claimedRun) {
    throw new Error("Synchronization job is missing or already running.");
  }

  const run = claimedRun as SyncRun;

  try {
    const provider = await getSyncProvider(run.provider_id);

    if (!provider || !provider.is_enabled || !provider.sync_enabled) {
      throw new Error("Provider is missing or synchronization is disabled.");
    }

    const adapter = getProviderAdapter(provider.provider_key);

    if (!adapter) {
      throw new Error(
        `No synchronization adapter is registered for ${provider.provider_key}.`
      );
    }

    const details = run.details ?? {};
    const searchTerm =
      typeof details.searchTerm === "string"
        ? details.searchTerm
        : undefined;

    const page =
      typeof details.page === "number"
        ? details.page
        : undefined;

    const context: ProviderSyncContext = {
      provider,
      runId: run.id,
      searchTerm,
      page,
    };

    const summary = await adapter.syncCatalog(context);

    const finalStatus =
      summary.failed > 0 ? "partial" : "succeeded";

    const finishedAt = new Date().toISOString();

    const { error: finishError } = await supabaseAdmin
      .from("provider_sync_runs")
      .update({
        status: finalStatus,
        finished_at: finishedAt,
        discovered_count: summary.discovered,
        created_count: summary.created,
        updated_count: summary.updated,
        skipped_count: summary.skipped,
        failed_count: summary.failed,
        error_message: summary.message ?? null,
        details: {
          ...(details as Record<string, unknown>),
          summary,
        },
      })
      .eq("id", run.id);

    if (finishError) {
      throw new Error("Unable to save synchronization results.");
    }

    const nextSyncAt = new Date(
      Date.now() + provider.sync_interval_seconds * 1000
    ).toISOString();

    const { error: providerUpdateError } = await supabaseAdmin
      .from("content_providers")
      .update({
        last_synced_at: finishedAt,
        next_sync_at: nextSyncAt,
        last_sync_status: finalStatus,
        last_sync_error: null,
      })
      .eq("id", provider.id);

    if (providerUpdateError) {
      throw new Error("Unable to update provider synchronization status.");
    }

    return {
      runId: run.id,
      providerKey: provider.provider_key,
      status: finalStatus,
      summary,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Synchronization failed.";

    const finishedAt = new Date().toISOString();

    await supabaseAdmin
      .from("provider_sync_runs")
      .update({
        status: "failed",
        finished_at: finishedAt,
        failed_count: 1,
        error_message: message,
      })
      .eq("id", run.id);

    await supabaseAdmin
      .from("content_providers")
      .update({
        last_synced_at: finishedAt,
        last_sync_status: "failed",
        last_sync_error: message,
      })
      .eq("id", run.provider_id);

    throw error;
  }
}

