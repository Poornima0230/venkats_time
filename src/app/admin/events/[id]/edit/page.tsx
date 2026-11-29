import { notFound, redirect } from "next/navigation";

import { getAdminSession } from "@/lib/admin-auth";
import { postgresPool } from "@/lib/postgres";
import EditEventForm from "./EditEventForm";

// This route needs the admin session and the selected event from the database.
export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

type EventRow = {
  id: number;
  title: string;
  description: string | null;
  organizer: string | null;
  type: string;
  mode: string;
  startDate: Date | string;
  endDate: Date | string | null;
  registrationFee: string | null;
  imageUrl: string | null;
  pdfUrl: string | null;
  isPublished: boolean;
  featured: boolean;
  showOnHome: boolean;
};

export default async function EditEventPage({ params }: PageProps) {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin");
  }

  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    notFound();
  }

  const { rows } = await postgresPool.query<EventRow>(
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
        "registrationFee",
        "imageUrl",
        "pdfUrl",
        "isPublished",
        "featured",
        "showOnHome"
      FROM public."Event"
      WHERE "id" = $1
      LIMIT 1
    `,
    [eventId],
  );

  const event = rows[0];

  if (!event) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <EditEventForm
        event={{
          id: event.id,
          title: event.title,
          description: event.description ?? "",
          organizer: event.organizer ?? "",
          type: event.type,
          mode: event.mode,
          startDate: new Date(event.startDate).toISOString(),
          endDate: event.endDate ? new Date(event.endDate).toISOString() : "",
          registrationFee: event.registrationFee ?? "",
          imageUrl: event.imageUrl ?? "",
          pdfUrl: event.pdfUrl ?? "",
          isPublished: event.isPublished,
          featured: event.featured,
          showOnHome: event.showOnHome,
        }}
      />
    </main>
  );
}
