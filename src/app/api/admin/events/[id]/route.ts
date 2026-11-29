import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { getAdminSession } from "@/lib/admin-auth";
import { storage, EVENT_FILES_BUCKET } from "@/lib/supabase-storage";
import { postgresPool } from "@/lib/postgres";

const eventTypes = [
  "WORKSHOP",
  "CONFERENCE",
  "WEBINAR",
  "SEMINAR",
  "FDP",
  "BOOTCAMP",
  "TRAINING",
  "OTHER",
] as const;

const eventModes = ["OFFLINE", "VIRTUAL", "HYBRID"] as const;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PDF_SIZE = 15 * 1024 * 1024;

type RouteContext = {
  params: Promise<{ id: string }>;
};

type StoredFiles = {
  imagePath: string | null;
  pdfPath: string | null;
};

function cleanText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function isFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

function validId(value: string) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function uploadFile(file: File, folder: "posters" | "brochures") {
  const extension = file.name.split(".").pop()?.toLowerCase() || "file";
  const path = `${folder}/${randomUUID()}.${extension}`;

  const { error } = await storage.storage
    .from(EVENT_FILES_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }

  const { data } = storage.storage.from(EVENT_FILES_BUCKET).getPublicUrl(path);

  return { path, url: data.publicUrl };
}

async function removeStoredFiles(paths: Array<string | null | undefined>) {
  const safePaths = paths.filter(
    (path): path is string =>
      typeof path === "string" &&
      (path.startsWith("posters/") || path.startsWith("brochures/")),
  );

  if (safePaths.length === 0) return;

  const { error } = await storage.storage
    .from(EVENT_FILES_BUCKET)
    .remove(safePaths);

  if (error) {
    console.error("Supabase Storage cleanup error:", error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const id = validId((await context.params).id);

  if (!id) {
    return NextResponse.json({ message: "Invalid event ID." }, { status: 400 });
  }

  const uploadedPaths: string[] = [];

  try {
    const formData = await request.formData();

    const title = cleanText(formData.get("title"));
    const startDate = cleanText(formData.get("startDate"));
    const endDate = cleanText(formData.get("endDate"));

    if (!title) {
      return NextResponse.json(
        { message: "Event title is required." },
        { status: 400 },
      );
    }

    if (!startDate || Number.isNaN(new Date(startDate).getTime())) {
      return NextResponse.json(
        { message: "A valid start date is required." },
        { status: 400 },
      );
    }

    if (endDate && Number.isNaN(new Date(endDate).getTime())) {
      return NextResponse.json(
        { message: "A valid end date is required." },
        { status: 400 },
      );
    }

    const poster = formData.get("poster");
    const brochure = formData.get("brochure");

    if (isFile(poster)) {
      if (!poster.type.startsWith("image/")) {
        return NextResponse.json(
          { message: "Poster must be an image file." },
          { status: 400 },
        );
      }

      if (poster.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          { message: "Poster must be 5 MB or smaller." },
          { status: 400 },
        );
      }
    }

    if (isFile(brochure)) {
      if (brochure.type !== "application/pdf") {
        return NextResponse.json(
          { message: "Brochure must be a PDF file." },
          { status: 400 },
        );
      }

      if (brochure.size > MAX_PDF_SIZE) {
        return NextResponse.json(
          { message: "PDF must be 15 MB or smaller." },
          { status: 400 },
        );
      }
    }

    const existingResult = await postgresPool.query<StoredFiles>(
      `SELECT "imagePath", "pdfPath" FROM public."Event" WHERE "id" = $1`,
      [id],
    );

    const existing = existingResult.rows[0];

    if (!existing) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 },
      );
    }

    const posterUpload = isFile(poster)
      ? await uploadFile(poster, "posters")
      : null;

    if (posterUpload) uploadedPaths.push(posterUpload.path);

    const brochureUpload = isFile(brochure)
      ? await uploadFile(brochure, "brochures")
      : null;

    if (brochureUpload) uploadedPaths.push(brochureUpload.path);

    const rawType = cleanText(formData.get("type"));
    const rawMode = cleanText(formData.get("mode"));

    const type = eventTypes.includes(rawType as (typeof eventTypes)[number])
      ? rawType
      : "OTHER";

    const mode = eventModes.includes(rawMode as (typeof eventModes)[number])
      ? rawMode
      : "OFFLINE";

    await postgresPool.query(
      `
        UPDATE public."Event"
        SET
          "title" = $1,
          "description" = $2,
          "organizer" = $3,
          "type" = $4,
          "mode" = $5,
          "startDate" = $6,
          "endDate" = $7,
          "registrationFee" = $8,
          "imageUrl" = COALESCE($9, "imageUrl"),
          "imagePath" = COALESCE($10, "imagePath"),
          "pdfUrl" = COALESCE($11, "pdfUrl"),
          "pdfPath" = COALESCE($12, "pdfPath"),
          "isPublished" = $13,
          "featured" = $14,
          "showOnHome" = $15,
          "updatedAt" = CURRENT_TIMESTAMP
        WHERE "id" = $16
      `,
      [
        title,
        cleanText(formData.get("description")),
        cleanText(formData.get("organizer")) || null,
        type,
        mode,
        new Date(startDate),
        endDate ? new Date(endDate) : null,
        cleanText(formData.get("registrationFee")) || null,
        posterUpload?.url ?? null,
        posterUpload?.path ?? null,
        brochureUpload?.url ?? null,
        brochureUpload?.path ?? null,
        formData.get("isPublished") === "on",
        formData.get("featured") === "on",
        formData.get("showOnHome") === "on",
        id,
      ],
    );

    await removeStoredFiles([
      posterUpload ? existing.imagePath : null,
      brochureUpload ? existing.pdfPath : null,
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update event error:", error);

    await removeStoredFiles(uploadedPaths);

    return NextResponse.json(
      { message: "Could not update the event. Check the server logs." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const id = validId((await context.params).id);

  if (!id) {
    return NextResponse.json({ message: "Invalid event ID." }, { status: 400 });
  }

  try {
    const result = await postgresPool.query<StoredFiles>(
      `
        DELETE FROM public."Event"
        WHERE "id" = $1
        RETURNING "imagePath", "pdfPath"
      `,
      [id],
    );

    const event = result.rows[0];

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 },
      );
    }

    await removeStoredFiles([event.imagePath, event.pdfPath]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete event error:", error);

    return NextResponse.json(
      { message: "Could not delete the event. Check the server logs." },
      { status: 500 },
    );
  }
}
