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
          AND "showOnHome" = TRUE
        ORDER BY "startDate" ASC
      `,
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Home slider API error:", error);

    return NextResponse.json(
      { error: "Failed to load home slider events." },
      { status: 500 },
    );
  }
}
