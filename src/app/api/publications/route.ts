import { NextRequest, NextResponse } from "next/server";
import { postgresPool } from "@/lib/postgres";

type PublicationStatus = "UPCOMING" | "RELEASED";

export async function GET(request: NextRequest) {
  const requestedStatus = request.nextUrl.searchParams.get("status");

  if (requestedStatus !== "UPCOMING" && requestedStatus !== "RELEASED") {
    return NextResponse.json(
      { message: "A valid publication status is required." },
      { status: 400 },
    );
  }

  const status: PublicationStatus = requestedStatus;

  try {
    const result = await postgresPool.query(
      `
        SELECT
          id,
          title,
          slug,
          subtitle,
          category,
          status,
          year,
          editors,
          features,
          price,
          isbn,
          description,
          "coverImage"
        FROM "Publication"
        WHERE "isPublished" = TRUE
          AND status = $1
        ORDER BY year DESC, "createdAt" DESC
      `,
      [status],
    );

    return NextResponse.json({
      publications: result.rows,
    });
  } catch (error) {
    console.error("Failed to fetch public publications:", error);

    return NextResponse.json(
      { message: "Could not load publications." },
      { status: 500 },
    );
  }
}
