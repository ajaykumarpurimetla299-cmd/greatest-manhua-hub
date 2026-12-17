
import { NextRequest, NextResponse } from "next/server";

import { getAdminUser } from "@/lib/providers/admin";
import {
  getContentProviders,
  registerContentProvider,
  setProviderEnabled,
} from "@/lib/providers/service";
import type { ProviderKind } from "@/lib/providers/types";

type RegisterProviderBody = {
  key?: unknown;
  displayName?: unknown;
  kind?: unknown;
  baseUrl?: unknown;
  termsUrl?: unknown;
};

type UpdateProviderBody = {
  providerId?: unknown;
  enabled?: unknown;
};

const allowedKinds: ProviderKind[] = [
  "publisher_api",
  "creator",
  "licensed_catalog",
  "manual_upload",
  "other",
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validOptionalUrl(value: unknown): value is string | undefined {
  if (value === undefined || value === "") return true;
  if (typeof value !== "string" || value.length > 2048) return false;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

// GET: Retrieve all registered providers
export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const providers = await getContentProviders();

    return NextResponse.json({ providers });
  } catch {
    return NextResponse.json(
      { error: "Unable to retrieve providers." },
      { status: 500 }
    );
  }
}

// POST: Register a new provider
export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");

    if (!origin || origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const rawBody: unknown = await request.json();

    if (!isObject(rawBody)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const body = rawBody as RegisterProviderBody;
    const { key, displayName, kind, baseUrl, termsUrl } = body;

    if (
      typeof key !== "string" ||
      !/^[a-z0-9-]{2,60}$/i.test(key.trim())
    ) {
      return NextResponse.json(
        { error: "Invalid provider key." },
        { status: 400 }
      );
    }

    if (
      typeof displayName !== "string" ||
      displayName.trim().length < 2 ||
      displayName.trim().length > 120
    ) {
      return NextResponse.json(
        { error: "Invalid provider display name." },
        { status: 400 }
      );
    }

    if (
      typeof kind !== "string" ||
      !allowedKinds.includes(kind as ProviderKind)
    ) {
      return NextResponse.json(
        { error: "Invalid provider type." },
        { status: 400 }
      );
    }

    if (!validOptionalUrl(baseUrl) || !validOptionalUrl(termsUrl)) {
      return NextResponse.json(
        { error: "Provider URLs must be valid HTTPS URLs." },
        { status: 400 }
      );
    }

    const provider = await registerContentProvider({
      key: key.trim(),
      displayName: displayName.trim(),
      kind: kind as ProviderKind,
      baseUrl: baseUrl || undefined,
      termsUrl: termsUrl || undefined,
    });

    return NextResponse.json(
      {
        message: "Provider registered successfully.",
        provider: {
          id: provider.id,
          key: provider.provider_key,
          displayName: provider.display_name,
          kind: provider.provider_type,
          enabled: provider.is_enabled,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to register provider." },
      { status: 500 }
    );
  }
}

// PATCH: Enable or disable an existing provider
export async function PATCH(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");

    if (!origin || origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const rawBody: unknown = await request.json();

    if (!isObject(rawBody)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const body = rawBody as UpdateProviderBody;
    const { providerId, enabled } = body;

    if (
      typeof providerId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        providerId
      )
    ) {
      return NextResponse.json(
        { error: "Invalid provider ID." },
        { status: 400 }
      );
    }

    if (typeof enabled !== "boolean") {
      return NextResponse.json(
        { error: "Enabled must be true or false." },
        { status: 400 }
      );
    }

    await setProviderEnabled(providerId, enabled);

    return NextResponse.json({
      message: enabled
        ? "Provider enabled successfully."
        : "Provider disabled successfully.",
      provider: {
        id: providerId,
        enabled,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to update provider status." },
      { status: 500 }
    );
  }
}
