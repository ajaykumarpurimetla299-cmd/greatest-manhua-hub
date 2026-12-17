
import { NextRequest, NextResponse } from "next/server";

import { getAdminUser } from "@/lib/providers/admin";
import {
  createContentPermission,
  getContentPermissions,
  updatePermissionStatus,
  type ContentPermissionInput,
  type PermissionStatus,
} from "@/lib/providers/permission-service";

type PermissionPatchBody = {
  permissionId?: unknown;
  status?: unknown;
};

function hasValidOrigin(request: NextRequest): boolean {
  return request.headers.get("origin") === request.nextUrl.origin;
}

function isValidUUID(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    )
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const permissions = await getContentPermissions();

    return NextResponse.json({ permissions });
  } catch {
    return NextResponse.json(
      { error: "Unable to retrieve permissions." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!hasValidOrigin(request)) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body: unknown = await request.json();

    if (!isObject(body)) {
      return NextResponse.json(
        { error: "Invalid permission request body." },
        { status: 400 }
      );
    }

    const input = body as ContentPermissionInput;

    if (
      !isValidUUID(input.providerId) ||
      !isValidUUID(input.comicId) ||
      (input.languageId !== undefined && !isValidUUID(input.languageId)) ||
      (input.chapterId !== undefined && !isValidUUID(input.chapterId))
    ) {
      return NextResponse.json(
        { error: "Invalid provider, comic, language, or chapter ID." },
        { status: 400 }
      );
    }

    if (input.status !== undefined && input.status !== "pending") {
      return NextResponse.json(
        { error: "New permissions must start with pending status." },
        { status: 400 }
      );
    }

    if (
      typeof input.canDisplayMetadata !== "boolean" ||
      typeof input.canDisplayCover !== "boolean" ||
      typeof input.canDisplayChapters !== "boolean" ||
      typeof input.canDisplayImages !== "boolean" ||
      typeof input.canCacheImages !== "boolean" ||
      typeof input.canRedistribute !== "boolean"
    ) {
      return NextResponse.json(
        { error: "All permission flags must be true or false." },
        { status: 400 }
      );
    }

    const permission = await createContentPermission({
      ...input,
      status: "pending",
    });

    return NextResponse.json({ permission }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create permission.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!hasValidOrigin(request)) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body: unknown = await request.json();

    if (!isObject(body)) {
      return NextResponse.json(
        { error: "Invalid permission update body." },
        { status: 400 }
      );
    }

    const patchBody = body as PermissionPatchBody;
    const permissionId = patchBody.permissionId;
    const status = patchBody.status;

    const allowedStatuses: PermissionStatus[] = [
      "pending",
      "approved",
      "rejected",
      "revoked",
      "expired",
    ];

    if (
      !isValidUUID(permissionId) ||
      typeof status !== "string" ||
      !allowedStatuses.includes(status as PermissionStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid permission ID or status." },
        { status: 400 }
      );
    }

    const permission = await updatePermissionStatus(
      permissionId,
      status as PermissionStatus
    );

    return NextResponse.json({ permission });
  } catch {
    return NextResponse.json(
      { error: "Unable to update permission status." },
      { status: 400 }
    );
  }
}
