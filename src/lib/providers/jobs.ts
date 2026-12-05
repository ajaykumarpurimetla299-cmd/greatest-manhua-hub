
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";

export type ImportJobType =
  | "comic_import"
  | "chapter_import"
  | "image_import"
  | "metadata_sync"
  | "full_sync"
  | "manual_upload";

export type ImportJobStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

type ImportCounts = {
  comics_processed?: number;
  chapters_processed?: number;
  images_processed?: number;
  error_count?: number;
};

export async function createImportJob(
  providerId: string,
  jobType: ImportJobType,
  jobDetails: Record<string, unknown> = {}
): Promise<string> {
  // Only enabled providers can start imports.
  const { data: provider, error: providerError } =
    await supabaseAdmin
      .from("content_providers")
      .select("id, is_enabled")
      .eq("id", providerId)
      .maybeSingle();

  if (providerError || !provider || !provider.is_enabled) {
    throw new Error("Provider is missing or disabled.");
  }

  const { data, error } = await supabaseAdmin
    .from("import_jobs")
    .insert({
      provider_id: providerId,
      job_type: jobType,
      job_status: "pending",
      job_details: jobDetails,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error("Unable to create import job.");
  }

  return data.id;
}

export async function updateImportJob(
  jobId: string,
  status: ImportJobStatus,
  counts: ImportCounts = {},
  errorDetails?: Record<string, unknown>
): Promise<void> {
  const updateData: Record<string, unknown> = {
    job_status: status,
    ...counts,
  };

  if (status === "running") {
    updateData.started_at = new Date().toISOString();
  }

  if (
    status === "completed" ||
    status === "failed" ||
    status === "cancelled"
  ) {
    updateData.completed_at = new Date().toISOString();
  }

  if (errorDetails) {
    updateData.error_details = errorDetails;
  }

  const { error } = await supabaseAdmin
    .from("import_jobs")
    .update(updateData)
    .eq("id", jobId);

  if (error) {
    throw new Error("Unable to update import job.");
  }
}
