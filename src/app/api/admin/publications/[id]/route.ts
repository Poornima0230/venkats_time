import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { postgresPool } from "@/lib/postgres";

type PublicationStatus = "UPCOMING" | "RELEASED";

type PublicationInput = {
  title?: string;
  slug?: string;
  subtitle?: string | null;
  category?: string;
  status?: PublicationStatus;
  year?: number | string;
  editors?: string[];
  features?: string[];
  price?: string | null;
  isbn?: string | null;
  description?: string;
  coverImage?: string | null;
  documentUrl?: string | null;
  isPublished?: boolean;
};

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function makeSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function nullableString(value: unknown): string | null {
  const result = cleanString(value);
  return result || null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: idValue } = await context.params;
  const id = Number(idValue);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Invalid publication ID." },
      { status: 400 },
    );
  }

  let body: PublicationInput;

  try {
    body = (await request.json()) as PublicationInput;
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const title = cleanString(body.title);
  const category = cleanString(body.category);
  const description = cleanString(body.description);
  const status = body.status;
  const year = Number(body.year);

  if (!title || !category || !description) {
    return NextResponse.json(
      { error: "Title, category, and description are required." },
      { status: 400 },
    );
  }

  if (status !== "UPCOMING" && status !== "RELEASED") {
    return NextResponse.json(
      { error: "Status must be UPCOMING or RELEASED." },
      { status: 400 },
    );
  }

  if (!Number.isInteger(year) || year < 1000 || year > 9999) {
    return NextResponse.json(
      { error: "Enter a valid publication year." },
      { status: 400 },
    );
  }

  const slug = makeSlug(cleanString(body.slug) || title);

  if (!slug) {
    return NextResponse.json(
      { error: "A valid slug could not be created from the title." },
      { status: 400 },
    );
  }

  try {
    const result = await postgresPool.query(
      `
        UPDATE public."Publication"
        SET
          "title" = $1,
          "slug" = $2,
          "subtitle" = $3,
          "category" = $4,
          "status" = $5,
          "year" = $6,
          "editors" = $7,
          "features" = $8,
          "price" = $9,
          "isbn" = $10,
          "description" = $11,
          "coverImage" = $12,
          "documentUrl" = $13,
          "isPublished" = $14,
          "updatedAt" = NOW()
        WHERE "id" = $15
        RETURNING *
      `,
      [
        title,
        slug,
        nullableString(body.subtitle),
        category,
        status,
        year,
        cleanStringArray(body.editors),
        cleanStringArray(body.features),
        nullableString(body.price),
        nullableString(body.isbn),
        description,
        nullableString(body.coverImage),
        nullableString(body.documentUrl),
        body.isPublished === true,
        id,
      ],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Publication not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    const databaseError = error as { code?: string };

    if (databaseError.code === "23505") {
      return NextResponse.json(
        { error: "A publication with this slug already exists." },
        { status: 409 },
      );
    }

    console.error("Failed to update publication:", error);

    return NextResponse.json(
      { error: "Failed to update publication." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: idValue } = await context.params;
  const id = Number(idValue);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Invalid publication ID." },
      { status: 400 },
    );
  }

  try {
    const result = await postgresPool.query(
      `DELETE FROM public."Publication" WHERE "id" = $1 RETURNING "id"`,
      [id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Publication not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete publication:", error);

    return NextResponse.json(
      { error: "Failed to delete publication." },
      { status: 500 },
    );
  }
}
