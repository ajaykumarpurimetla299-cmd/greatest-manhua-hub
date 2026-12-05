
import { NextRequest, NextResponse } from "next/server";

import { getAdminUser } from "@/lib/providers/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 403 }
      );
    }

    const type = request.nextUrl.searchParams.get("type");

    if (type === "comics") {
      const { data, error } = await supabaseAdmin
        .from("comics")
        .select("id, title, slug")
        .order("title", { ascending: true });

      if (error) {
        console.error("Comics catalog query failed:", error);
        throw error;
      }

      return NextResponse.json({ comics: data ?? [] });
    }

    if (type === "languages") {
      const { data, error } = await supabaseAdmin
        .from("comic_languages")
        .select("id, comic_id, language_name, language_code")
        .order("language_name", { ascending: true });

      if (error) {
        console.error("Languages catalog query failed:", error);
        throw error;
      }

      return NextResponse.json({ languages: data ?? [] });
    }

    if (type === "chapters") {
      const { data, error } = await supabaseAdmin
        .from("chapters")
        .select("id, comic_id, comic_language_id, chapter_number, title")
        .order("chapter_number", { ascending: true });

      if (error) {
        console.error("Chapters catalog query failed:", error);
        throw error;
      }

      return NextResponse.json({ chapters: data ?? [] });
    }

    return NextResponse.json(
      { error: "Invalid catalog type." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Permissions catalog API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve catalog data." },
      { status: 500 }
    );
  }
}
