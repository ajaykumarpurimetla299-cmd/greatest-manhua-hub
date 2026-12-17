
import { NextRequest, NextResponse } from "next/server";

import { getAdminUser } from "@/lib/providers/admin";
import {
  getEnabledSyncProviders,
  getSyncProvider,
  queueProviderSync,
} from "@/lib/providers/sync-engine";

function hasValidOrigin(request: NextRequest): boolean {
  return request.headers.get("origin") === request.nextUrl.origin;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidUUID(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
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
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "A valid JSON request body is required." },
        { status: 400 }
      );
    }

    if (!isObject(body)) {
      return NextResponse.json(
        { error: "Invalid synchronization request." },
        { status: 400 }
      );
    }

    const searchTerm = body.searchTerm;
    const page = body.page ?? 1;

    if (
      typeof searchTerm !== "string" ||
      searchTerm.trim().length < 2 ||
      searchTerm.trim().length > 100
    ) {
      return NextResponse.json(
        { error: "Search term must contain between 2 and 100 characters." },
        { status: 400 }
      );
    }

    if (
      typeof page !== "number" ||
      !Number.isInteger(page) ||
      page < 1 ||
      page > 1000
    ) {
      return NextResponse.json(
        { error: "Page must be an integer between 1 and 1000." },
        { status: 400 }
      );
    }

    const details = {
      searchTerm: searchTerm.trim(),
      page,
    };

    const results = [];

    if (body.providerId !== undefined) {
      if (!isValidUUID(body.providerId)) {
        return NextResponse.json(
          { error: "Invalid provider ID." },
          { status: 400 }
        );
      }

      const provider = await getSyncProvider(body.providerId);

      if (!provider) {
        return NextResponse.json(
          { error: "Provider not found." },
          { status: 404 }
        );
      }

      results.push(
        await queueProviderSync(provider, "manual", details)
      );
    } else {
      const providers = await getEnabledSyncProviders();

      for (const provider of providers) {
        results.push(
          await queueProviderSync(provider, "manual", details)
        );
      }
    }

    return NextResponse.json({
      message: "Synchronization queue request completed.",
      queued: results.filter((item) => item.status === "queued").length,
      skipped: results.filter((item) => item.status === "skipped").length,
      results,
    });
  } catch (error) {
    console.error("Provider synchronization request failed:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to queue provider synchronization.",
      },
      { status: 500 }
    );
  }
}
