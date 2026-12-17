
import { NextRequest, NextResponse } from "next/server";

import { getAdminUser } from "@/lib/providers/admin";
import { executeProviderSync } from "@/lib/providers/sync-runner";
import { supabaseAdmin } from "@/lib/supabase/admin";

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

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body) ||
      !("runId" in body) ||
      !isValidUUID(body.runId)
    ) {
      return NextResponse.json(
        { error: "A valid synchronization run ID is required." },
        { status: 400 }
      );
    }

    const result = await executeProviderSync(body.runId);

    return NextResponse.json({
      message: "Synchronization execution completed.",
      result,
    });
  } catch (error) {
    console.error("Synchronization worker failed:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to execute synchronization.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("provider_sync_runs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      throw new Error("Unable to retrieve synchronization history.");
    }

    return NextResponse.json({ runs: data ?? [] });
  } catch (error) {
    console.error("Synchronization history request failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve synchronization history." },
      { status: 500 }
    );
  }
}
