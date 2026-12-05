
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";

export type PermissionScope = "comic" | "language" | "chapter";

export type PermissionStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "revoked"
  | "expired";

export type ContentPermissionInput = {
  providerId: string;
  comicId: string;
  scope: PermissionScope;
  languageId?: string;
  chapterId?: string;
  status?: PermissionStatus;

  canDisplayMetadata: boolean;
  canDisplayCover: boolean;
  canDisplayChapters: boolean;
  canDisplayImages: boolean;
  canCacheImages: boolean;
  canRedistribute: boolean;

  attributionText?: string;
  licenseUrl?: string;
  territories?: string[];
  validFrom?: string;
  validUntil?: string;
  notes?: string;
};

export async function getContentPermissions() {
  const { data, error } = await supabaseAdmin
    .from("content_permissions")
    .select(`
      *,
      content_providers (
        id,
        display_name,
        provider_key
      ),
      comics (
        id,
        title,
        slug
      ),
      comic_languages!content_permissions_language_comic_fkey (
        id,
        language_name,
        language_code
      ),
      chapters!content_permissions_chapter_comic_language_fkey (
        id,
        chapter_number,
        title
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase content permissions query failed:", error);
    throw new Error("Unable to retrieve content permissions.");
  }

  return data ?? [];
}

export async function createContentPermission(
  input: ContentPermissionInput
) {
  if (!input.providerId || !input.comicId) {
    throw new Error("Provider and comic are required.");
  }

  if (
    input.scope !== "comic" &&
    input.scope !== "language" &&
    input.scope !== "chapter"
  ) {
    throw new Error("Invalid permission scope.");
  }

  if (input.scope === "language" && !input.languageId) {
    throw new Error(
      "A language is required for language-level permission."
    );
  }

  if (
    input.scope === "chapter" &&
    (!input.languageId || !input.chapterId)
  ) {
    throw new Error(
      "A language and chapter are required for chapter-level permission."
    );
  }

  if (
    input.validFrom &&
    input.validUntil &&
    new Date(input.validUntil).getTime() <=
      new Date(input.validFrom).getTime()
  ) {
    throw new Error(
      "Permission expiry must be after its start date."
    );
  }

  const { data, error } = await supabaseAdmin
    .from("content_permissions")
    .insert({
      provider_id: input.providerId,
      comic_id: input.comicId,

      comic_language_id:
        input.scope === "comic"
          ? null
          : input.languageId ?? null,

      chapter_id:
        input.scope === "chapter"
          ? input.chapterId ?? null
          : null,

      permission_scope: input.scope,
      permission_status: input.status ?? "pending",

      can_display_metadata: input.canDisplayMetadata,
      can_display_cover: input.canDisplayCover,
      can_display_chapters: input.canDisplayChapters,
      can_display_images: input.canDisplayImages,
      can_cache_images: input.canCacheImages,
      can_redistribute: input.canRedistribute,

      attribution_text: input.attributionText?.trim() || null,
      license_url: input.licenseUrl?.trim() || null,
      territories: input.territories ?? null,
      valid_from: input.validFrom || null,
      valid_until: input.validUntil || null,
      notes: input.notes?.trim() || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      `Unable to create content permission: ${
        error?.message ?? "Unknown error"
      }`
    );
  }

  return data;
}

export async function updatePermissionStatus(
  permissionId: string,
  status: PermissionStatus
) {
  const allowedStatuses: PermissionStatus[] = [
    "pending",
    "approved",
    "rejected",
    "revoked",
    "expired",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid permission status.");
  }

  const { data, error } = await supabaseAdmin
    .from("content_permissions")
    .update({
      permission_status: status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", permissionId)
    .select("id, permission_status")
    .single();

  if (error || !data) {
    throw new Error(
      `Unable to update permission status: ${
        error?.message ?? "Unknown error"
      }`
    );
  }

  return data;
}
