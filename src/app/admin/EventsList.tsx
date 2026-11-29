import Link from "next/link";

import { postgresPool } from "@/lib/postgres";
import EventActions from "./events/EventAction";

type EventRow = {
  id: number;
  title: string;
  description: string | null;
  organizer: string | null;
  startDate: Date | string;
  imageUrl: string | null;
  pdfUrl: string | null;
  isPublished: boolean;
  showOnHome: boolean;
};

export default async function EventsList() {
  const { rows } = await postgresPool.query<EventRow>(`
    SELECT
      "id",
      "title",
      "description",
      "organizer",
      "startDate",
      "imageUrl",
      "pdfUrl",
      "isPublished",
      "showOnHome"
    FROM public."Event"
    ORDER BY "createdAt" DESC
  `);

  return (
    <section className="mt-8 rounded-2xl border border-[#eadfce] bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a6b4b]">
            Event management
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#5b1717]">
            Saved events
          </h2>
          <p className="mt-2 text-sm text-[#6b5b50]">
            Manage your published events and drafts from one place.
          </p>
        </div>

        <span className="rounded-full border border-[#eadfce] bg-[#fbf6ef] px-3 py-1.5 text-sm font-medium text-[#6b5b50]">
          {rows.length} {rows.length === 1 ? "event" : "events"}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#dfcdb8] bg-[#fdfaf6] px-5 py-12 text-center">
          <h3 className="font-semibold text-[#5b1717]">No events yet</h3>
          <p className="mt-2 text-sm text-[#6b5b50]">
            Events you create will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.map((event) => (
            <article
              key={event.id}
              className="overflow-hidden rounded-xl border border-[#eadfce] bg-white transition hover:border-[#d7bfa5] hover:shadow-sm"
            >
              <div className="grid sm:grid-cols-[190px_minmax(0,1fr)]">
                <div className="bg-[#f8f0e7]">
                  {event.imageUrl ? (
                    <img
                      src={event.imageUrl}
                      alt={`Poster for ${event.title}`}
                      className="h-48 w-full object-cover sm:h-full sm:min-h-48"
                    />
                  ) : (
                    <div className="flex h-40 items-center justify-center px-4 text-center text-sm text-[#8a7665] sm:h-full sm:min-h-48">
                      No poster uploaded
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-col p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        event.isPublished
                          ? "bg-green-50 text-green-800"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {event.isPublished ? "Published" : "Draft"}
                    </span>

                    {event.showOnHome && (
                      <span className="rounded-full bg-[#f8f0e7] px-2.5 py-1 text-xs font-medium text-[#805b3d]">
                        Home slider
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 break-words text-lg font-semibold leading-snug text-[#4f2929]">
                    {event.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#78685d]">
                    <span>{new Date(event.startDate).toLocaleString()}</span>

                    {event.organizer && (
                      <span>Organizer: {event.organizer}</span>
                    )}
                  </div>

                  {event.description && (
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#6b5b50]">
                      {event.description}
                    </p>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e7dc] pt-4">
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      {event.pdfUrl ? (
                        <a
                          href={event.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-[#8b2929] underline underline-offset-4 hover:text-[#5b1717]"
                        >
                          View brochure
                        </a>
                      ) : (
                        <span className="text-[#9a8b7f]">No brochure</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/events/${event.id}/edit`}
                        className="rounded-lg border border-[#dfcdb8] px-4 py-2 mt-4 text-sm font-semibold text-[#5b1717] transition hover:bg-[#fbf6ef]"
                      >
                        Edit
                      </Link>

                      <EventActions
                        eventId={event.id}
                        eventTitle={event.title}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
