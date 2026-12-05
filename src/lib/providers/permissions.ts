
import "server-only";

import { supabaseAdmin } from "@/lib/supabase/admin";

export type ContentResource =
  | "metadata"
  | "cover"
  | "chapters"
  | "images";

type PermissionRequest = {
  comicId: string;
  resource: ContentResource;
  languageId?: string;
  chapterId?: string;
  requireImageCaching?: boolean;
};

type PermissionRecord = {
  provider_id: string;
  permission_scope: "comic" | "language" | "chapter";
  permission_status: string;
  comic_language_id: string | null;
  chapter_id: string | null;
  can_display_metadata: boolean;
  can_display_cover: boolean;
  can_display_chapters: boolean;
  can_display_images: boolean;
  can_cache_images: boolean;
  valid_from: string | null;
  valid_until: string | null;
};

function isPermissionWithinValidityPeriod(
  permission: PermissionRecord,
  now: number
): boolean {
  if (permission.valid_from) {
    const start = new Date(permission.valid_from).getTime();

    if (!Number.isFinite(start) || start > now) {
      return false;
    }
  }

  if (permission.valid_until) {
    const end = new Date(permission.valid_until).getTime();

    if (!Number.isFinite(end) || end <= now) {
      return false;
    }
  }

  return true;
}

export async function checkContentPermission(
  request: PermissionRequest
): Promise<boolean> {
  const {
    comicId,
    resource,
    languageId,
    chapterId,
    requireImageCaching = false,
  } = request;

  // Validate required identifiers.
  if (!comicId) {
    return false;
  }

  if (chapterId && !languageId) {
    return false;
  }

  if (
    (resource === "chapters" || resource === "images") &&
    !languageId
  ) {
    return false;
  }

  // Retrieve permissions for this comic.
  const { data, error } = await supabaseAdmin
    .from("content_permissions")
    .select(`
      provider_id,
      permission_scope,
      permission_status,
      comic_language_id,
      chapter_id,
      can_display_metadata,
      can_display_cover,
      can_display_chapters,
      can_display_images,
      can_cache_images,
      valid_from,
      valid_until
    `)
    .eq("comic_id", comicId);

  if (error) {
    throw new Error("Unable to verify content permissions.");
  }

  if (!data) {
    return false;
  }

  const records = data as PermissionRecord[];

  // Find the most specific applicable permission.
  const chapterPermissions = chapterId
    ? records.filter(
        (p) =>
          p.permission_scope === "chapter" &&
          p.chapter_id === chapterId
      )
    : [];

  const languagePermissions = languageId
    ? records.filter(
        (p) =>
          p.permission_scope === "language" &&
          p.comic_language_id === languageId
      )
    : [];

  const comicPermissions = records.filter(
    (p) => p.permission_scope === "comic"
  );

  // Specific permissions override inherited permissions.
  const selected =
    chapterPermissions.length > 0
      ? chapterPermissions
      : languagePermissions.length > 0
        ? languagePermissions
        : comicPermissions;

  // Deny missing or ambiguous permissions.
  if (selected.length !== 1) {
    return false;
  }

  const permission = selected[0];

  // Only explicitly approved permissions are accepted.
  if (permission.permission_status !== "approved") {
    return false;
  }

  // Check permission validity dates.
  if (!isPermissionWithinValidityPeriod(permission, Date.now())) {
    return false;
  }

  // Verify that the associated provider is enabled.
  const { data: provider, error: providerError } = await supabaseAdmin
    .from("content_providers")
    .select("is_enabled")
    .eq("id", permission.provider_id)
    .maybeSingle();

  if (providerError) {
    throw new Error("Unable to verify content provider status.");
  }

  if (!provider || provider.is_enabled !== true) {
    return false;
  }

  // Check authorization for the requested resource.
  const resourceAllowed = {
    metadata: permission.can_display_metadata,
    cover: permission.can_display_cover,
    chapters: permission.can_display_chapters,
    images: permission.can_display_images,
  }[resource];

  if (!resourceAllowed) {
    return false;
  }

  // Image caching requires separate authorization.
  if (
    resource === "images" &&
    requireImageCaching &&
    !permission.can_cache_images
  ) {
    return false;
  }

  return true;
}
