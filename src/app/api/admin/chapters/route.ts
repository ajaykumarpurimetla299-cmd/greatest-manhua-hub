import { NextRequest, NextResponse } from "next/server";

import { getAdminUser } from "@/lib/providers/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

function hasValidOrigin(request: NextRequest): boolean {
  return request.headers.get("origin") === request.nextUrl.origin;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

    const body: unknown = await request.json();

    if (!isObject(body)) {
      return NextResponse.json(
        { error: "Invalid chapter request." },
        { status: 400 }
      );
    }

    const comicId = body.comicId;
    const languageId = body.languageId;
    const chapterNumber = body.chapterNumber;
    const title = body.title;

    if (!isValidUUID(comicId) || !isValidUUID(languageId)) {
      return NextResponse.json(
        { error: "Select a valid manhua and language." },
        { status: 400 }
      );
    }

    if (
      typeof chapterNumber !== "number" ||
      !Number.isFinite(chapterNumber) ||
      chapterNumber <= 0 ||
      chapterNumber > 100000
    ) {
      return NextResponse.json(
        { error: "Chapter number must be a positive number." },
        { status: 400 }
      );
    }

    if (
      title !== undefined &&
      title !== null &&
      (typeof title !== "string" || title.trim().length > 200)
    ) {
      return NextResponse.json(
        { error: "Chapter title must not exceed 200 characters." },
        { status: 400 }
      );
    }

    // Verify that the comic exists and is not metadata-only.
    const { data: comic, error: comicError } = await supabaseAdmin
      .from("comics")
      .select("id, content_source")
      .eq("id", comicId)
      .maybeSingle();

    if (comicError) {
      throw new Error("Unable to verify the selected manhua.");
    }

    if (!comic) {
      return NextResponse.json(
        { error: "The selected manhua does not exist." },
        { status: 404 }
      );
    }

    if (comic.content_source === "metadata_only") {
      return NextResponse.json(
        {
          error:
            "Chapter uploads are not allowed for metadata-only catalog entries.",
        },
        { status: 403 }
      );
    }

    // Verify that the language belongs to the selected comic.
    const { data: language, error: languageError } = await supabaseAdmin
      .from("comic_languages")
      .select("id")
      .eq("id", languageId)
      .eq("comic_id", comicId)
      .maybeSingle();

    if (languageError) {
      throw new Error("Unable to verify the selected language.");
    }

    if (!language) {
      return NextResponse.json(
        { error: "The selected language does not belong to this manhua." },
        { status: 400 }
      );
    }

    // Prevent duplicate chapter numbers within the language edition.
    const { data: existingChapter, error: duplicateError } =
      await supabaseAdmin
        .from("chapters")
        .select("id")
        .eq("comic_language_id", languageId)
        .eq("chapter_number", chapterNumber)
        .limit(1)
        .maybeSingle();

    if (duplicateError) {
      throw new Error("Unable to check for an existing chapter.");
    }

    if (existingChapter) {
      return NextResponse.json(
        { error: "This chapter number already exists in the selected language." },
        { status: 409 }
      );
    }

    // Always create a draft. Publishing requires a separate authorization step.
    const { data: chapter, error: insertError } = await supabaseAdmin
      .from("chapters")
      .insert({
        comic_id: comicId,
        comic_language_id: languageId,
        chapter_number: chapterNumber,
        title: typeof title === "string" ? title.trim() || null : null,
        is_published: false,
        published_at: null,
      })
      .select("id, comic_id, comic_language_id, chapter_number, title, is_published")
      .single();

    if (insertError || !chapter) {
      console.error("Draft chapter creation failed:", insertError);
      throw new Error("Unable to create the chapter.");
    }

    return NextResponse.json(
      {
        message: "Unpublished chapter draft created successfully.",
        chapter,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin chapter creation failed:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create the chapter.",
      },
      { status: 500 }
    );
  }
}
