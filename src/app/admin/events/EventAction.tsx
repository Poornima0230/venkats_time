"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type EventActionsProps = {
  eventId: number;
  eventTitle: string;
};

export default function EventActions({
  eventId,
  eventTitle,
}: EventActionsProps) {
  const router = useRouter();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setIsDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not delete this event.");
      }

      setShowConfirmation(false);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not delete this event.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div className="mt-4">
        <button
          type="button"
          onClick={() => {
            setError("");
            setShowConfirmation(true);
          }}
          className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
        >
          Delete
        </button>
      </div>

      {showConfirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isDeleting) {
              setShowConfirmation(false);
              setError("");
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-event-title"
            className="w-full max-w-md rounded-2xl border border-[#eadfce] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v4m0 4h.01M10.3 3.9 2.7 17.2A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"
                  />
                </svg>
              </div>

              <div className="min-w-0">
                <h2
                  id="delete-event-title"
                  className="text-lg font-semibold text-[#5b1717]"
                >
                  Delete this event?
                </h2>

                <p className="mt-2 break-words text-sm text-[#6b5b50]">
                  You’re about to permanently delete{" "}
                  <span className="font-semibold text-[#4f4038]">
                    {eventTitle}
                  </span>
                  . Its saved poster and brochure files will also be removed
                  when their storage paths are available.
                </p>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setShowConfirmation(false);
                  setError("");
                }}
                className="rounded-lg border border-[#eadfce] px-4 py-2 text-sm font-medium text-[#5b1717] transition hover:bg-[#f8f0e7] disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete event"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
