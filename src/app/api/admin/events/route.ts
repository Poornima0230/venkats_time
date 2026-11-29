import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { getAdminSession } from "@/lib/admin-auth";
import { storage, EVENT_FILES_BUCKET } from "@/lib/supabase-storage";
import { db } from "@/prisma/db";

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

function cleanText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function makeSlug(title: string) {
  const base =
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "event";

  return `${base}-${Date.now().toString(36)}`;
}

function isFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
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

export async function POST(request: Request) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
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
      ? (rawType as (typeof eventTypes)[number])
      : "OTHER";

    const mode = eventModes.includes(rawMode as (typeof eventModes)[number])
      ? (rawMode as (typeof eventModes)[number])
      : "OFFLINE";

    const event = await db.orm.public.Event.create({
      title,
      slug: makeSlug(title),
      description: cleanText(formData.get("description")),
      organizer: cleanText(formData.get("organizer")) || null,
      type,
      mode,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      registrationFee: cleanText(formData.get("registrationFee")) || null,
      imageUrl: posterUpload?.url ?? null,
      imagePath: posterUpload?.path ?? null,
      pdfUrl: brochureUpload?.url ?? null,
      pdfPath: brochureUpload?.path ?? null,
      isPublished: formData.get("isPublished") === "on",
      featured: formData.get("featured") === "on",
      showOnHome: formData.get("showOnHome") === "on",
    });

    return NextResponse.json({ success: true, event }, { status: 201 });
  } catch (error) {
    console.error("Create event error:", error);

    if (uploadedPaths.length > 0) {
      await storage.storage
        .from(EVENT_FILES_BUCKET)
        .remove(uploadedPaths)
        .catch(() => undefined);
    }

    return NextResponse.json(
      { message: "Could not create the event. Check the server logs." },
      { status: 500 },
    );
  }
}
