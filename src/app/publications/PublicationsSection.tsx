"use client";

import { useEffect, useState } from "react";

type Publication = {
  id: number;
  title: string;
  subtitle: string | null;
  category: string;
  status: "UPCOMING" | "RELEASED";
  year: number;
  editors: unknown;
  features: unknown;
  price: string | null;
  isbn: string | null;
  description: string;
  coverImage: string | null;
};

type Props = {
  status: "UPCOMING" | "RELEASED";
};

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  if (typeof value !== "string" || !value.trim()) return [];

  try {
    const parsed: unknown = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
  } catch {
    // Handle PostgreSQL array strings.
  }

  return value
    .replace(/^\{|\}$/g, "")
    .split(",")
    .map((item) => item.trim().replace(/^"|"$/g, ""))
    .filter(Boolean);
}

export default function PublicationsSection({ status }: Props) {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

    useEffect(() => {
      let cancelled = false;

      async function loadPublications() {
        try {
          setIsLoading(true);
          setError("");

          const response = await fetch(
            `/api/publications?status=${encodeURIComponent(status)}`,
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Failed to load publications.");
          }

          if (!cancelled) {
            setPublications(
              Array.isArray(data.publications) ? data.publications : [],
            );
          }
        } catch (err) {
          if (!cancelled) {
            setError(
              err instanceof Error
                ? err.message
                : "Failed to load publications.",
            );
          }
        } finally {
          if (!cancelled) {
            setIsLoading(false);
          }
        }
      }

      void loadPublications();

      return () => {
        cancelled = true;
      };
    }, [status]);

  const filteredPublications = publications;

  const isUpcoming = status === "UPCOMING";
  const heading = isUpcoming
    ? "Upcoming Publications"
    : "Released Publications";
  const intro = isUpcoming
    ? "Discover the books and publications coming soon to our collection."
    : "Explore the books and publications now available in our collection.";
  const emptyMessage = isUpcoming
    ? "New publications will appear here when they are announced."
    : "Released publications will appear here once they are published.";

  return (
    <main className="min-h-screen bg-[#fcfaf7] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9b3931]">
            Venkat’s Time · Publications
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold text-[#8e1111] sm:text-4xl md:text-5xl">
            {heading}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#6e5b50] sm:text-base">
            {intro}
          </p>

          <div className="mx-auto mt-6 h-[3px] w-40 rounded-full bg-[#941b1b]" />
        </header>

        {isLoading ? (
          <p className="py-16 text-center text-sm text-[#77665b]">
            Loading publications...
          </p>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700"
          >
            {error}
          </div>
        ) : filteredPublications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dfcfc1] bg-white px-6 py-12 text-center">
            <p className="font-serif text-xl text-[#5a2822]">
              Nothing to display yet
            </p>
            <p className="mt-2 text-sm text-[#77665b]">{emptyMessage}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredPublications.map((publication) => {
              const editors = toStringArray(publication.editors);
              const features = toStringArray(publication.features);

              return (
                <article
                  key={publication.id}
                  className="grid overflow-hidden rounded-2xl border border-[#eadfd4] bg-white shadow-sm transition hover:shadow-md md:grid-cols-[280px_minmax(0,1fr)]"
                >
                  <div className="flex items-center justify-center bg-[#f7f0e7] p-5 sm:p-7">
                    {publication.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={publication.coverImage}
                        alt={`${publication.title} cover`}
                        className="max-h-[400px] w-full max-w-[260px] rounded-lg object-contain shadow-md"
                      />
                    ) : (
                      <div className="flex aspect-[3/4] w-full max-w-[260px] items-center justify-center rounded-lg border border-[#e4d4c4] bg-[#f1e5d8] p-6 text-center font-serif text-2xl text-[#7a3028]">
                        {publication.title}
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col p-6 sm:p-8">
                    <div>
                      <span className="inline-flex rounded-full bg-[#8e1111] px-3 py-1.5 text-xs font-semibold text-white">
                        {isUpcoming ? "Coming soon" : "Released"}
                      </span>
                    </div>

                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#9b3931]">
                      {publication.category} <span className="px-1">·</span>{" "}
                      {publication.year}
                    </p>

                    <h2 className="mt-2 font-serif text-2xl font-bold leading-tight text-[#421916] sm:text-3xl">
                      {publication.title}
                    </h2>

                    {publication.subtitle && (
                      <p className="mt-2 text-base text-[#6e5b50]">
                        {publication.subtitle}
                      </p>
                    )}

                    {editors.length > 0 && (
                      <p className="mt-4 text-sm leading-6 text-[#6b5b50]">
                        <span className="font-semibold text-[#421916]">
                          {editors.length > 1 ? "Editors: " : "Editor: "}
                        </span>
                        {editors.join(", ")}
                      </p>
                    )}

                    {(publication.isbn || publication.price) && (
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#6b5b50]">
                        {publication.isbn && (
                          <p>
                            <span className="font-semibold text-[#421916]">
                              ISBN:
                            </span>{" "}
                            {publication.isbn}
                          </p>
                        )}

                        {publication.price && (
                          <p>
                            <span className="font-semibold text-[#421916]">
                              Price:
                            </span>{" "}
                            {publication.price}
                          </p>
                        )}
                      </div>
                    )}

                    <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[#51443c]">
                      {publication.description}
                    </p>

                    {features.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {features.map((feature, index) => (
                          <span
                            key={`${feature}-${index}`}
                            className="rounded-full border border-[#b94b42]/50 px-3 py-1.5 text-xs text-[#6b2925]"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
