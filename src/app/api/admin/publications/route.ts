import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { getAdminSession } from "@/lib/admin-auth";
import { storage, EVENT_FILES_BUCKET } from "@/lib/supabase-storage";
import { postgresPool } from "@/lib/postgres";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function cleanText(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringArray(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string" || !value.trim()) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  } catch {
    // Fall back to comma-separated values.
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function makeSlug(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "publication"
  );
}

function nullableString(value: FormDataEntryValue | null): string | null {
  return cleanText(value) || null;
}

function isFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

async function uploadCover(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExtension = /^[a-z0-9]+$/.test(extension) ? extension : "jpg";
  const path = `publication-covers/${randomUUID()}.${safeExtension}`;

  const { error } = await storage.storage
    .from(EVENT_FILES_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Cover image upload failed: ${error.message}`);
  }

  const { data } = storage.storage.from(EVENT_FILES_BUCKET).getPublicUrl(path);

  return { path, url: data.publicUrl };
}

export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    const result = await postgresPool.query(`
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
        "coverImage",
        "isPublished",
        "createdAt",
        "updatedAt"
      FROM "Publication"
      ORDER BY "createdAt" DESC
    `);

    return NextResponse.json({ publications: result.rows });
  } catch (error) {
    console.error("Failed to fetch publications:", error);
    return NextResponse.json(
      { message: "Failed to fetch publications." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  let uploadedPath: string | null = null;

  try {
    const formData = await request.formData();

    const title = cleanText(formData.get("title"));
    const slug = makeSlug(cleanText(formData.get("slug")) || title);
    const category = cleanText(formData.get("category"));
    const status = cleanText(formData.get("status")) || "UPCOMING";
    const year = Number(cleanText(formData.get("year")));
    const description = cleanText(formData.get("description"));

    if (
      !title ||
      !slug ||
      !category ||
      !Number.isInteger(year) ||
      !description
    ) {
      return NextResponse.json(
        { message: "Title, category, year, and description are required." },
        { status: 400 },
      );
    }

    if (status !== "UPCOMING" && status !== "RELEASED") {
      return NextResponse.json(
        { message: "Invalid publication status." },
        { status: 400 },
      );
    }

    const coverImageEntry = formData.get("coverImage");

    if (isFile(coverImageEntry)) {
      if (!coverImageEntry.type.startsWith("image/")) {
        return NextResponse.json(
          { message: "Cover image must be an image file." },
          { status: 400 },
        );
      }

      if (coverImageEntry.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          { message: "Cover image must be 5 MB or smaller." },
          { status: 400 },
        );
      }
    }

    const coverUpload = isFile(coverImageEntry)
      ? await uploadCover(coverImageEntry)
      : null;

    if (coverUpload) uploadedPath = coverUpload.path;

    const editors = cleanStringArray(formData.get("editors"));
    const features = cleanStringArray(formData.get("features"));
    const isPublished = formData.get("isPublished") === "on";

  const result = await postgresPool.query(
    `
    INSERT INTO "Publication" (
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
      "coverImage",
      "isPublished",
      "updatedAt"
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW()
    )
    RETURNING *
  `,
    [
      title,
      slug,
      nullableString(formData.get("subtitle")),
      category,
      status,
      year,
      editors,
      features,
      nullableString(formData.get("price")),
      nullableString(formData.get("isbn")),
      description,
      coverUpload?.url ?? null,
      isPublished,
    ],
  );

    return NextResponse.json(
      { success: true, publication: result.rows[0] },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create publication error:", error);

    if (uploadedPath) {
      await storage.storage
        .from(EVENT_FILES_BUCKET)
        .remove([uploadedPath])
        .catch(() => undefined);
    }

    return NextResponse.json(
      { message: "Could not create the publication. Check the server logs." },
      { status: 500 },
    );
  }
}


