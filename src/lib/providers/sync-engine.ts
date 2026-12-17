
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";

export type ProviderType =
  | "publisher_api"
  | "creator"
  | "licensed_catalog"
  | "manual_upload"
  | "other";

const SUPPORTED_PROVIDER_TYPES: ProviderType[] = [
  "publisher_api",
  "creator",
  "licensed_catalog",
  "manual_upload",
  "other",
];

export type SyncProvider = {
  id: string;
  provider_key: string;
  display_name: string;
  provider_type: string;
  base_url: string | null;
  terms_url: string | null;
  is_enabled: boolean;
  sync_enabled: boolean;
  sync_interval_seconds: number;
  last_sync_status: string;
  next_sync_at: string | null;
};

export type SyncResult = {
  providerId: string;
  providerKey: string;
  status: "queued" | "skipped";
  message: string;
};

export async function getSyncProvider(
  providerId: string
): Promise<SyncProvider | null> {
  const { data, error } = await supabaseAdmin
    .from("content_providers")
    .select(
      `
        id,
        provider_key,
        display_name,
        provider_type,
        base_url,
        terms_url,
        is_enabled,
        sync_enabled,
        sync_interval_seconds,
        last_sync_status,
        next_sync_at
      `
    )
    .eq("id", providerId)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to retrieve synchronization provider.");
  }

  return data as SyncProvider | null;
}

export async function getEnabledSyncProviders(): Promise<SyncProvider[]> {
  const { data, error } = await supabaseAdmin
    .from("content_providers")
    .select(
      `
        id,
        provider_key,
        display_name,
        provider_type,
        base_url,
        terms_url,
        is_enabled,
        sync_enabled,
        sync_interval_seconds,
        last_sync_status,
        next_sync_at
      `
    )
    .eq("is_enabled", true)
    .eq("sync_enabled", true)
    .order("display_name");

  if (error) {
    throw new Error("Unable to retrieve enabled synchronization providers.");
  }

  return (data ?? []) as SyncProvider[];
}

export function isSupportedProviderType(
  providerType: string
): providerType is ProviderType {
  return SUPPORTED_PROVIDER_TYPES.includes(providerType as ProviderType);
}

export async function queueProviderSync(
  provider: SyncProvider,
  triggerType: "manual" | "scheduled" = "manual",
  details: Record<string, unknown> = {}
): Promise<SyncResult> {
  const skipped = (message: string): SyncResult => ({
    providerId: provider.id,
    providerKey: provider.provider_key,
    status: "skipped",
    message,
  });

  if (!provider.is_enabled || !provider.sync_enabled) {
    return skipped("Provider or synchronization is disabled.");
  }

  if (!isSupportedProviderType(provider.provider_type)) {
    return skipped("Provider type is not supported.");
  }

  if (provider.provider_type === "manual_upload") {
    return skipped("Manual upload providers do not support automatic synchronization.");
  }

  const { data: existingRun, error: existingRunError } =
    await supabaseAdmin
      .from("provider_sync_runs")
      .select("id, status")
      .eq("provider_id", provider.id)
      .in("status", ["queued", "running"])
      .limit(1)
      .maybeSingle();

  if (existingRunError) {
    throw new Error("Unable to check existing synchronization jobs.");
  }

  if (existingRun) {
    return skipped("A synchronization job is already queued or running.");
  }

  const { error: insertError } = await supabaseAdmin
    .from("provider_sync_runs")
    .insert({
      provider_id: provider.id,
      trigger_type: triggerType,
      status: "queued",
      details,
    });

  if (insertError) {
    throw new Error("Unable to queue provider synchronization.");
  }

  return {
    providerId: provider.id,
    providerKey: provider.provider_key,
    status: "queued",
    message: "Provider synchronization queued successfully.",
  };
}
