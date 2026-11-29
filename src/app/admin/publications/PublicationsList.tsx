"use client";

import { useCallback, useEffect, useState } from "react";

type Publication = {
  id: number;
  title: string;
  slug: string;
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
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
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
    // PostgreSQL arrays may arrive as strings such as {one,two}.
  }

  return value
    .replace(/^\{|\}$/g, "")
    .split(",")
    .map((item) => item.trim().replace(/^"|"$/g, ""))
    .filter(Boolean);
}

export default function PublicationsList() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [publicationToDelete, setPublicationToDelete] =
    useState<Publication | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [publicationToEdit, setPublicationToEdit] =
    useState<Publication | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const fetchPublications = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const response = await fetch("/api/admin/publications", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load publications.");
      }

      setPublications(
        Array.isArray(data.publications) ? data.publications : [],
      );
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Failed to load publications.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPublications();
  }, [fetchPublications]);

  async function handleDeletePublication() {
    if (!publicationToDelete) return;

    setIsDeleting(true);
    setActionError("");

    try {
      const response = await fetch(
        `/api/admin/publications/${publicationToDelete.id}`,
        { method: "DELETE" },
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete publication.");
      }

      setPublications((current) =>
        current.filter(
          (publication) => publication.id !== publicationToDelete.id,
        ),
      );
      setPublicationToDelete(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to delete publication.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleEditPublication(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!publicationToEdit) return;

    setIsSaving(true);
    setEditError("");

    const formData = new FormData(event.currentTarget);

    const payload = {
      title: String(formData.get("title") || "").trim(),
      subtitle: String(formData.get("subtitle") || "").trim() || null,
      category: String(formData.get("category") || "").trim(),
      status: String(formData.get("status") || "UPCOMING"),
      year: Number(formData.get("year")),
      editors: String(formData.get("editors") || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      features: String(formData.get("features") || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      price: String(formData.get("price") || "").trim() || null,
      isbn: String(formData.get("isbn") || "").trim() || null,
      description: String(formData.get("description") || "").trim(),
      isPublished: formData.get("isPublished") === "on",
    };

    try {
      const response = await fetch(
        `/api/admin/publications/${publicationToEdit.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to update publication.");
      }

      await fetchPublications();
      setPublicationToEdit(null);
    } catch (error) {
      setEditError(
        error instanceof Error
          ? error.message
          : "Failed to update publication.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#3b1717]">Publications</h2>
          <p className="mt-1 text-sm text-[#6b5b50]">
            Manage upcoming and released publications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchPublications()}
          disabled={isLoading}
          className="rounded-lg border border-[#e5d8cf] px-4 py-2 text-sm font-medium text-[#5b1717] hover:bg-[#faf6f2] disabled:opacity-50"
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {loadError}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {actionError}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-[#eee2d8] bg-white p-6 text-sm text-[#6b5b50]">
          Loading publications...
        </div>
      ) : publications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d9c8bb] bg-white p-8 text-center">
          <p className="font-medium text-[#3b1717]">No publications yet</p>
          <p className="mt-1 text-sm text-[#6b5b50]">
            Publications you add will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {publications.map((publication) => {
            const editors = toStringArray(publication.editors);
            const features = toStringArray(publication.features);

            return (
              <article
                key={publication.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#eee2d8] bg-white"
              >
                {publication.coverImage && (
                  <div className="aspect-[16/9] overflow-hidden bg-[#faf6f2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={publication.coverImage}
                      alt={`${publication.title} cover`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#f7eee7] px-3 py-1 text-xs font-medium text-[#5b1717]">
                      {publication.status === "RELEASED"
                        ? "Released"
                        : "Upcoming"}
                    </span>

                    <span className="text-xs text-[#8a7668]">
                      {publication.category} · {publication.year}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-semibold text-[#3b1717]">
                    {publication.title}
                  </h3>

                  {publication.subtitle && (
                    <p className="mt-1 text-sm text-[#6b5b50]">
                      {publication.subtitle}
                    </p>
                  )}

                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#6b5b50]">
                    {publication.description}
                  </p>

                  {editors.length > 0 && (
                    <p className="mt-3 text-sm text-[#6b5b50]">
                      <span className="font-medium text-[#5b1717]">
                        Editors:{" "}
                      </span>
                      {editors.join(", ")}
                    </p>
                  )}

                  {features.length > 0 && (
                    <p className="mt-2 text-sm text-[#6b5b50]">
                      <span className="font-medium text-[#5b1717]">
                        Features:{" "}
                      </span>
                      {features.join(", ")}
                    </p>
                  )}

                  {(publication.price || publication.isbn) && (
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#6b5b50]">
                      {publication.price && (
                        <span>Price: {publication.price}</span>
                      )}
                      {publication.isbn && (
                        <span>ISBN: {publication.isbn}</span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                    <span className="text-xs text-[#8a7668]">
                      {publication.isPublished
                        ? "Visible on website"
                        : "Hidden from website"}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setActionError("");
                        setPublicationToDelete(publication);
                      }}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditError("");
                        setPublicationToEdit(publication);
                      }}
                      className="rounded-lg border border-[#e5d8cf] px-3 py-2 text-sm font-medium text-[#5b1717] hover:bg-[#faf6f2]"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {publicationToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isDeleting) setPublicationToDelete(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-publication-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M10.3 3.9 2.7 17.2A1.8 1.8 0 0 0 4.3 20h15.4a1.8 1.8 0 0 0 1.6-2.8L13.7 3.9a1.9 1.9 0 0 0-3.4 0Z"
                />
              </svg>
            </div>

            <h2
              id="delete-publication-title"
              className="text-lg font-semibold text-[#3b1717]"
            >
              Delete publication?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#6b5b50]">
              Are you sure you want to delete{" "}
              <span className="font-medium text-[#3b1717]">
                {publicationToDelete.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPublicationToDelete(null)}
                className="rounded-lg border border-[#e5d8cf] px-4 py-2 text-sm font-medium text-[#5b1717] hover:bg-[#faf6f2] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeletePublication}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      {publicationToEdit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isSaving) setPublicationToEdit(null);
          }}
        >
          <form
            onSubmit={handleEditPublication}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-publication-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5">
              <h2
                id="edit-publication-title"
                className="text-xl font-semibold text-[#3b1717]"
              >
                Edit publication
              </h2>
              <p className="mt-1 text-sm text-[#6b5b50]">
                Update the publication details below.
              </p>
            </div>

            {editError && (
              <p
                role="alert"
                className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {editError}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-[#5b1717]">
                Title *
                <input
                  name="title"
                  required
                  defaultValue={publicationToEdit.title}
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
                />
              </label>

              <label className="block text-sm font-medium text-[#5b1717]">
                Subtitle
                <input
                  name="subtitle"
                  defaultValue={publicationToEdit.subtitle ?? ""}
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
                />
              </label>

              <label className="block text-sm font-medium text-[#5b1717]">
                Category *
                <input
                  name="category"
                  required
                  defaultValue={publicationToEdit.category}
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
                />
              </label>

              <label className="block text-sm font-medium text-[#5b1717]">
                Year *
                <input
                  name="year"
                  type="number"
                  required
                  defaultValue={publicationToEdit.year}
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
                />
              </label>

              <label className="block text-sm font-medium text-[#5b1717]">
                Status
                <select
                  name="status"
                  defaultValue={publicationToEdit.status}
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] bg-white px-3 py-2 font-normal"
                >
                  <option value="UPCOMING">Upcoming</option>
                  <option value="RELEASED">Released</option>
                </select>
              </label>

              <label className="block text-sm font-medium text-[#5b1717]">
                Price
                <input
                  name="price"
                  defaultValue={publicationToEdit.price ?? ""}
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
                />
              </label>

              <label className="block text-sm font-medium text-[#5b1717]">
                ISBN
                <input
                  name="isbn"
                  defaultValue={publicationToEdit.isbn ?? ""}
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
                />
              </label>

              <label className="block text-sm font-medium text-[#5b1717]">
                Editors
                <input
                  name="editors"
                  defaultValue={toStringArray(publicationToEdit.editors).join(
                    ", ",
                  )}
                  placeholder="Separate names with commas"
                  className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
                />
              </label>
            </div>

            <label className="mt-4 block text-sm font-medium text-[#5b1717]">
              Features
              <textarea
                name="features"
                rows={2}
                defaultValue={toStringArray(publicationToEdit.features).join(
                  ", ",
                )}
                placeholder="Separate features with commas"
                className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
              />
            </label>

            <label className="mt-4 block text-sm font-medium text-[#5b1717]">
              Description *
              <textarea
                name="description"
                required
                rows={5}
                defaultValue={publicationToEdit.description}
                className="mt-1 w-full rounded-lg border border-[#e5d8cf] px-3 py-2 font-normal"
              />
            </label>

            <label className="mt-4 flex items-center gap-2 text-sm text-[#5b1717]">
              <input
                type="checkbox"
                name="isPublished"
                defaultChecked={publicationToEdit.isPublished}
                className="h-4 w-4 accent-[#5b1717]"
              />
              Publish this publication on the website
            </label>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setPublicationToEdit(null)}
                className="rounded-lg border border-[#e5d8cf] px-4 py-2 text-sm font-medium text-[#5b1717] hover:bg-[#faf6f2] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-[#5b1717] px-4 py-2 text-sm font-medium text-white hover:bg-[#431010] disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
