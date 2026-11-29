import { NextResponse } from "next/server";
import { postgresPool } from "@/lib/postgres";

export async function GET() {
  try {
    const result = await postgresPool.query(
      `
        SELECT
          "id",
          "title",
          "description",
          "organizer",
          "type",
          "mode",
          "startDate",
          "endDate",
          "imageUrl",
          "pdfUrl"
        FROM public."Event"
        WHERE "isPublished" = TRUE
          AND "featured" = TRUE
        ORDER BY "startDate" ASC
      `,
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Featured events API error:", error);

    return NextResponse.json(
      { error: "Failed to load featured events." },
      { status: 500 },
    );
  }
}
