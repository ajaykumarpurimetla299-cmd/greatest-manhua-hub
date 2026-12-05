
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ProviderKind } from "./types";

export type ProviderRecord = {
  id: string;
  provider_key: string;
  display_name: string;
  provider_type: ProviderKind;
  base_url: string | null;
  terms_url: string | null;
  is_enabled: boolean;
  created_at: string;
};

export type RegisterProviderInput = {
  key: string;
  displayName: string;
  kind: ProviderKind;
  baseUrl?: string;
  termsUrl?: string;
};

export async function registerContentProvider(
  input: RegisterProviderInput
): Promise<ProviderRecord> {
  const key = input.key.trim().toLowerCase();

  if (!/^[a-z0-9-]{2,60}$/.test(key)) {
    throw new Error("Invalid provider key.");
  }

  if (!input.displayName.trim()) {
    throw new Error("Provider display name is required.");
  }

  const { data, error } = await supabaseAdmin
    .from("content_providers")
    .insert({
      provider_key: key,
      display_name: input.displayName.trim(),
      provider_type: input.kind,
      base_url: input.baseUrl || null,
      terms_url: input.termsUrl || null,
      is_enabled: false,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Provider registration failed: ${error?.message ?? "Unknown error"}`
    );
  }

  return data as ProviderRecord;
}

export async function getContentProviders(): Promise<ProviderRecord[]> {
  const { data, error } = await supabaseAdmin
    .from("content_providers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to retrieve content providers.");
  }

  return (data ?? []) as ProviderRecord[];
}

export async function setProviderEnabled(
  providerId: string,
  enabled: boolean
): Promise<void> {
  const { error } = await supabaseAdmin
    .from("content_providers")
    .update({ is_enabled: enabled })
    .eq("id", providerId);

  if (error) {
    throw new Error("Unable to update provider status.");
  }
}
