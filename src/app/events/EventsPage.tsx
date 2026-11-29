import { connection } from "next/server";
import { postgresPool } from "@/lib/postgres";

type EventsPageProps = {
  status: "upcoming" | "completed";
};

type EventRow = {
  id: string | number;
  title: string;
  description: string | null;
  organizer: string | null;
  type: string | null;
  mode: string | null;
  startDate: Date | string;
  endDate: Date | string | null;
  registrationFee: string | number | null;
  imageUrl: string | null;
  pdfUrl: string | null;
};

function formatDate(value: Date | string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateRange(event: EventRow) {
  const start = formatDate(event.startDate);

  if (!event.endDate) {
    return start;
  }

  const startDay = new Date(event.startDate).toDateString();
  const endDay = new Date(event.endDate).toDateString();

  return startDay === endDay
    ? start
    : `${start} – ${formatDate(event.endDate)}`;
}

export default async function EventsPage({ status }: EventsPageProps) {
  await connection();

  const isUpcoming = status === "upcoming";

  const result = await postgresPool.query<EventRow>(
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
        "pdfUrl"
      FROM public."Event"
      WHERE "isPublished" = TRUE
        AND (
          (
            $1 = 'upcoming'
            AND COALESCE("endDate", "startDate") >= CURRENT_TIMESTAMP
          )
          OR
          (
            $1 = 'completed'
            AND COALESCE("endDate", "startDate") < CURRENT_TIMESTAMP
          )
        )
      ORDER BY
        CASE WHEN $1 = 'upcoming' THEN "startDate" END ASC,
        CASE WHEN $1 = 'completed'
          THEN COALESCE("endDate", "startDate")
        END DESC
    `,
    [status],
  );

  const events = result.rows;

  return (
    <main className="min-h-screen bg-[#fffaf3] pb-16">
      {/* Page intro */}
      <section className="relative isolate overflow-hidden border-b border-[#ead9b9] bg-[#f7ecd8]">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full border-[35px] border-[#ead9b9]/60"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-20 -z-10 h-72 w-72 rounded-full bg-[#ead9b9]/30"
        />

        <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a773e]">
            Venkat’s Time · Academy of Excellence
          </p>

          <div className="mt-5 max-w-3xl">
            <h1 className="font-serif text-3xl font-bold leading-tight text-[#8b1717] sm:text-4xl lg:text-5xl">
              {isUpcoming
                ? "Ideas worth looking forward to."
                : "Moments that made an impact."}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[#765f50] sm:text-lg">
              {isUpcoming
                ? "Explore upcoming conferences, workshops, and learning experiences."
                : "Revisit the conferences, workshops, and learning experiences hosted by Venkat’s Time."}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d7b76a] bg-[#fffaf3] px-4 py-2 text-sm font-semibold text-[#8b1717]">
              <span className="h-2 w-2 rounded-full bg-[#9a773e]" />
              {isUpcoming ? "Upcoming Events" : "Completed Events"}
            </span>

            <span className="text-sm text-[#765f50]">
              {events.length} {events.length === 1 ? "event" : "events"}
            </span>
          </div>
        </div>
      </section>

      {/* Event cards */}
      <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
        {events.length === 0 ? (
          <div className="rounded-3xl border border-[#ead9b9] bg-white px-6 py-16 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a773e]">
              Venkat’s Time
            </p>

            <h2 className="mt-3 font-serif text-2xl font-bold text-[#8b1717]">
              No {isUpcoming ? "upcoming" : "completed"} events yet
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#765f50]">
              Please check back later for event updates.
            </p>
          </div>
        ) : (
          <div className="grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#ead9b9] bg-white shadow-[0_5px_24px_rgba(96,76,67,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(96,76,67,0.13)]"
              >
                {/* Event poster */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4ead8]">
                  {event.imageUrl ? (
                    <>
                      {/* Blurred background fills the side space */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.imageUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
                      />

                      <div className="absolute inset-0 bg-[#f4ead8]/35" />

                      {/* Keep the complete poster visible */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.imageUrl}
                        alt={`${event.title} poster`}
                        className="relative z-10 h-full w-full object-contain p-2"
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#f4ead8] px-6 text-center">
                      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a773e]">
                        Venkat’s Time
                      </span>

                      <span className="mt-3 font-serif text-2xl font-bold text-[#8b1717]">
                        {event.title}
                      </span>

                      <span className="mt-4 h-px w-12 bg-[#d7b76a]" />
                    </div>
                  )}
                </div>

                {/* Event details */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-wider text-[#9a773e]">
                    <span>{event.mode || "Event"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{isUpcoming ? "Coming up" : "Completed"}</span>
                  </div>

                  <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-[#8b1717]">
                    {event.title}
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-[#765f50]">
                    {event.description ||
                      "More details will be announced soon."}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-[#f0e5d3] pt-4 text-sm text-[#604c43]">
                    {/* Date */}
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 text-[#9a773e]"
                      >
                        ◷
                      </span>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#9a773e]">
                          Date
                        </p>

                        <p className="mt-1">{formatDateRange(event)}</p>
                      </div>
                    </div>

                    {/* Organizer */}
                    {event.organizer && (
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 text-[#9a773e]"
                        >
                          ◈
                        </span>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#9a773e]">
                            Organized by
                          </p>

                          <p className="mt-1">{event.organizer}</p>
                        </div>
                      </div>
                    )}

                    {/* Registration fee */}
                    {event.registrationFee != null && (
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 text-[#9a773e]"
                        >
                          ₹
                        </span>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#9a773e]">
                            Registration
                          </p>

                          <p className="mt-1">
                            {Number(event.registrationFee) === 0
                              ? "Free"
                              : event.registrationFee}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Brochure link */}
                  {event.pdfUrl && (
                    <a
                      href={event.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#d7b76a] px-4 py-3 text-sm font-semibold text-[#8b1717] transition-colors hover:bg-[#f7ecd8]"
                    >
                      View event brochure
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}