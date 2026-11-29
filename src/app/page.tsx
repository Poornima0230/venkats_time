"use client";

import { useEffect, useState } from "react";

type FeaturedEvent = {
  id: string | number;
  title: string;
  description: string | null;
  organizer: string | null;
  type: string | null;
  mode: string | null;
  startDate: string;
  endDate: string | null;
  imageUrl: string | null;
  pdfUrl: string | null;
};

type HomeSliderEvent = FeaturedEvent;

function formatEventDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date to be announced";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Home() {
  const [activePoster, setActivePoster] = useState(0);

  const [sliderEvents, setSliderEvents] = useState<HomeSliderEvent[]>([]);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [sliderLoading, setSliderLoading] = useState(true);
  const [sliderError, setSliderError] = useState(false);

  const [featuredEvents, setFeaturedEvents] = useState<FeaturedEvent[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadHomeSliderEvents() {
      try {
        setSliderLoading(true);
        setSliderError(false);

        const response = await fetch("/api/events/home-slider", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Home slider request failed: ${response.status}`);
        }

        const data: unknown = await response.json();

        // The API should return an array. This also accepts common wrapped
        // response shapes, in case the route returns { events: [...] }.
        const events = Array.isArray(data)
          ? data
          : typeof data === "object" && data !== null && "events" in data
            ? (data as { events: HomeSliderEvent[] }).events
            : [];

        if (!cancelled) {
          setSliderEvents(Array.isArray(events) ? events : []);
          setActivePoster(0);
        }
      } catch (error) {
        console.error("Could not load home slider events:", error);

        if (!cancelled) {
          setSliderEvents([]);
          setSliderError(true);
        }
      } finally {
        if (!cancelled) {
          setSliderLoading(false);
        }
      }
    }

    async function loadFeaturedEvents() {
      try {
        const response = await fetch("/api/events/featured", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Featured events request failed: ${response.status}`);
        }

        const data: unknown = await response.json();

        const events = Array.isArray(data)
          ? data
          : typeof data === "object" && data !== null && "events" in data
            ? (data as { events: FeaturedEvent[] }).events
            : [];

        if (!cancelled) {
          setFeaturedEvents(Array.isArray(events) ? events : []);
        }
      } catch (error) {
        console.error("Could not load featured events:", error);

        if (!cancelled) {
          setFeaturedEvents([]);
        }
      } finally {
        if (!cancelled) {
          setFeaturedLoading(false);
        }
      }
    }

    loadHomeSliderEvents();
    loadFeaturedEvents();

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the selected index within the current list of events.
  const safeActivePoster =
    sliderEvents.length > 0
      ? Math.min(Math.max(activePoster, 0), sliderEvents.length - 1)
      : 0;

  const activeEvent = sliderEvents[safeActivePoster];

  useEffect(() => {
    if (sliderPaused || sliderEvents.length < 2) {
      return;
    }

    const timer = window.setInterval(() => {
      setActivePoster((current) => (current + 1) % sliderEvents.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [sliderPaused, sliderEvents.length]);

  function showPrevious() {
    if (sliderEvents.length < 2) return;

    setActivePoster((current) =>
      current === 0 ? sliderEvents.length - 1 : current - 1,
    );
  }

  function showNext() {
    if (sliderEvents.length < 2) return;

    setActivePoster((current) => (current + 1) % sliderEvents.length);
  }

  return (
    <main className="min-h-screen bg-[#fffaf3] text-[#4f4038]">
      {/* Hero */}
      <section className="border-b border-[#eadfce] bg-[#f7efe3]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a2525]">
              An academy of excellence
            </p>

            <h1 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-[#5b1717] sm:text-4xl lg:text-[2.7rem]">
              Learning that inspires.
              <br />
              Potential that grows.
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#66564b] sm:text-base sm:leading-8">
              VENKAT&apos;s TIME is a platform created by the academician with a
              vast experience in teaching and training arena for the sole
              intention of fostering holistic learning, unlocking individual
              potential, and preparing students and professionals alike for the
              dynamic challenges of the modern world, through innovative
              pedagogical approaches, personalized guidance, and a curriculum
              designed to inspire critical thinking and lifelong curiosity,
              ultimately aiming to cultivate not just skilled individuals, but
              empowered leaders and contributors ready to make a significant
              impact.
            </p>
          </div>

          {/* Database-driven home slider */}
          <div
            className="mx-auto w-full max-w-sm"
            onMouseEnter={() => setSliderPaused(true)}
            onMouseLeave={() => setSliderPaused(false)}
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8b1717]">
                Events & announcements
              </p>

              {!sliderLoading && sliderEvents.length > 0 && (
                <p className="text-xs tabular-nums text-[#8a7768]">
                  {String(safeActivePoster + 1).padStart(2, "0")} /{" "}
                  {String(sliderEvents.length).padStart(2, "0")}
                </p>
              )}
            </div>

            {sliderLoading ? (
              <div className="flex aspect-[2/3] items-center justify-center rounded-xl border border-[#eadfce] bg-white text-sm text-[#8a7768]">
                Loading event posters…
              </div>
            ) : sliderError ? (
              <div className="flex aspect-[2/3] flex-col items-center justify-center rounded-xl border border-[#eadfce] bg-white px-6 text-center">
                <p className="font-semibold text-[#8b1717]">
                  Could not load event posters
                </p>
                <p className="mt-2 text-sm leading-6 text-[#8a7768]">
                  Please try again later.
                </p>
              </div>
            ) : sliderEvents.length === 0 ? (
              <div className="flex aspect-[2/3] items-center justify-center rounded-xl border border-[#eadfce] bg-white px-6 text-center text-sm leading-6 text-[#8a7768]">
                No home slider posters have been selected yet.
              </div>
            ) : activeEvent ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={showPrevious}
                      aria-label="Show previous poster"
                      disabled={sliderEvents.length < 2}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfcdb8] bg-white text-[#6d2727] transition hover:bg-[#f2e5d6] disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-[#9a2525]"
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Show next poster"
                      disabled={sliderEvents.length < 2}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfcdb8] bg-white text-[#6d2727] transition hover:bg-[#f2e5d6] disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-[#9a2525]"
                    >
                      ↓
                    </button>
                  </div>

                  <div className="relative aspect-[2/3] min-w-0 flex-1 overflow-hidden rounded-xl border border-[#eadfce] bg-white shadow-[0_16px_40px_rgba(76,45,28,0.14)]">
                    {activeEvent.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={activeEvent.id}
                        src={activeEvent.imageUrl}
                        alt={`${activeEvent.title} poster`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center px-5 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a17b42]">
                          Venkat’s Time
                        </p>
                        <p className="mt-3 font-serif text-xl font-bold text-[#8b1717]">
                          {activeEvent.title}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {sliderEvents.length > 1 && (
                  <div className="mt-4 flex justify-center gap-2">
                    {sliderEvents.map((event, index) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => setActivePoster(index)}
                        aria-label={`Show poster ${index + 1}: ${event.title}`}
                        aria-current={
                          safeActivePoster === index ? "true" : undefined
                        }
                        className={`h-1.5 rounded-full transition-all ${
                          safeActivePoster === index
                            ? "w-8 bg-[#8b2020]"
                            : "w-3 bg-[#d9c7b2] hover:bg-[#b89a7a]"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center rounded-xl border border-[#eadfce] bg-white px-6 text-center text-sm leading-6 text-[#8a7768]">
                No home slider posters have been selected yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured events: hide the entire section when there are none */}
      {!featuredLoading && featuredEvents.length > 0 && (
        <section className="border-b border-[#eadfce] bg-[#fffaf3]">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a17b42]">
                  Don’t miss these
                </p>

                <h2 className="mt-2 font-serif text-3xl font-bold text-[#8b1717] sm:text-4xl">
                  Featured Events
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-[#66564b] sm:text-base">
                  A selection of upcoming learning experiences and events.
                </p>
              </div>

              <a
                href="/events/upcomingEvents"
                className="rounded-full border border-[#d7b76a] px-5 py-2.5 text-sm font-semibold text-[#8b1717] transition hover:bg-[#f7efe3]"
              >
                View all events <span aria-hidden="true">→</span>
              </a>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredEvents.map((event) => (
                <article
                  key={event.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#eadfce] bg-white shadow-[0_5px_22px_rgba(76,45,28,0.06)] transition hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(76,45,28,0.12)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#f4ead8]">
                    {event.imageUrl ? (
                      <>
                        {/* Blurred background fills the sides of portrait posters */}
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
                      <div className="flex h-full flex-col items-center justify-center px-5 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a17b42]">
                          Venkat’s Time
                        </p>
                        <p className="mt-3 font-serif text-xl font-bold text-[#8b1717]">
                          {event.title}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#a17b42]">
                      {event.type || "Event"}
                      {event.mode ? ` · ${event.mode}` : ""}
                    </p>

                    <h3 className="mt-2 font-serif text-xl font-bold text-[#8b1717]">
                      {event.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#66564b]">
                      {event.description ||
                        "More details will be announced soon."}
                    </p>

                    <p className="mt-4 text-sm text-[#66564b]">
                      <span className="font-semibold">Date: </span>
                      {formatEventDate(event.startDate)}
                    </p>

                    {event.pdfUrl && (
                      <a
                        href={event.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex w-fit rounded-full border border-[#d7b76a] px-4 py-2 text-sm font-semibold text-[#8b1717] transition hover:bg-[#f7efe3]"
                      >
                        View brochure ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About the academy */}
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-6 border-b border-[#e9dccb] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a17b42]">
            Our approach
          </p>

          <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-[#5b1717] sm:text-2xl">
            Learning beyond the classroom
          </h2>
        </div>

        <div className="max-w-4xl space-y-5 text-[15px] leading-7 text-[#5f5148] sm:text-base sm:leading-8">
          <p>
            This commitment extends beyond traditional learning hours, offering
            a vibrant community for continuous mentorship, collaborative
            problem-solving, and access to cutting-edge resources that adapt to
            the evolving demands of various industries and academic pursuits.
          </p>

          <p>
            It actively integrates the latest advancements in technology and
            educational research, ensuring that its methodologies remain at the
            forefront of effective learning.
          </p>

          <p>
            By prioritizing interactive sessions, real-world case studies, and a
            supportive ecosystem, VENKAT&apos;s TIME empowers every participant
            to transform theoretical understanding into actionable expertise,
            thereby fostering a generation equipped with both the knowledge and
            the resilience to navigate complexities and drive meaningful change
            in their respective fields.
          </p>
        </div>
      </section>

      {/* Closing invitation */}
      <section className="border-t border-[#eadfce] bg-[#f7efe3]">
        <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8 sm:py-11">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a17b42]">
            VENKAT&apos;S TIME
          </p>

          <h2 className="mt-2 max-w-2xl text-lg font-semibold leading-7 text-[#5b1717] sm:text-xl">
            Fostering curiosity, building capability, and preparing learners to
            make a meaningful impact.
          </h2>
        </div>
      </section>
    </main>
  );
}

