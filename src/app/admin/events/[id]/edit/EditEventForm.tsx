"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

type EventData = {
  id: number;
  title: string;
  description: string;
  organizer: string;
  type: string;
  mode: string;
  startDate: string;
  endDate: string;
  registrationFee: string;
  imageUrl: string;
  pdfUrl: string;
  isPublished: boolean;
  featured: boolean;
  showOnHome: boolean;
};

type EditEventFormProps = {
  event: EventData;
};

// Convert an ISO date into the browser's local datetime-local value.
function toDateTimeLocal(value: string) {
  if (!value) return "";

  const date = new Date(value);
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );

  return localDate.toISOString().slice(0, 16);
}

export default function EditEventForm({ event }: EditEventFormProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();

    const formData = new FormData(formEvent.currentTarget);

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/admin/events/${event.id}`, {
        method: "PATCH",
        body: formData,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        setError(result?.message ?? "Could not update the event.");
        return;
      }

      setMessage("Event updated successfully.");
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-[#dfcdb8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#9a2525]";

  const labelClass = "block text-sm font-medium text-[#5b1717]";

  return (
    <section className="rounded-2xl border border-[#eadfce] bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#5b1717]">Edit event</h1>
          <p className="mt-1 text-sm text-[#6b5b50]">
            Update the event details. Leave the file inputs empty to keep the
            existing poster and brochure.
          </p>
        </div>

        <Link
          href="/admin"
          className="rounded-lg border border-[#dfcdb8] px-4 py-2 text-sm font-medium text-[#5b1717] hover:bg-[#fbf6ef]"
        >
          Back to events
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            Event title *
            <input
              name="title"
              required
              maxLength={200}
              defaultValue={event.title}
              className={inputClass}
              placeholder="Enter event title"
            />
          </label>

          <label className={labelClass}>
            Organizer
            <input
              name="organizer"
              defaultValue={event.organizer}
              className={inputClass}
              placeholder="Organizer or department"
            />
          </label>

          <label className={labelClass}>
            Event type
            <select
              name="type"
              defaultValue={event.type}
              className={inputClass}
            >
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Mode
            <select
              name="mode"
              defaultValue={event.mode}
              className={inputClass}
            >
              {eventModes.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Start date and time *
            <input
              name="startDate"
              type="datetime-local"
              required
              defaultValue={toDateTimeLocal(event.startDate)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            End date and time
            <input
              name="endDate"
              type="datetime-local"
              defaultValue={toDateTimeLocal(event.endDate)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Registration fee
            <input
              name="registrationFee"
              defaultValue={event.registrationFee}
              className={inputClass}
              placeholder="Free, ₹500, etc."
            />
          </label>

          <div>
            <label className={labelClass}>
              Replace poster image
              <input
                name="poster"
                type="file"
                accept="image/*"
                className={inputClass}
              />
            </label>

            <p className="mt-1 text-xs text-[#6b5b50]">
              Image file, up to 5 MB. Leave empty to keep the current poster.
            </p>

            {event.imageUrl && (
              <a
                href={event.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm font-medium text-[#8a2929] underline"
              >
                View current poster
              </a>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>
              Replace brochure or PDF
              <input
                name="brochure"
                type="file"
                accept="application/pdf"
                className={inputClass}
              />
            </label>

            <p className="mt-1 text-xs text-[#6b5b50]">
              PDF file, up to 15 MB. Leave empty to keep the current brochure.
            </p>

            {event.pdfUrl && (
              <a
                href={event.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm font-medium text-[#8a2929] underline"
              >
                View current brochure
              </a>
            )}
          </div>
        </div>

        <label className={labelClass}>
          Description
          <textarea
            name="description"
            rows={4}
            defaultValue={event.description}
            className={inputClass}
            placeholder="Describe the event..."
          />
        </label>

        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#5b1717]">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={event.isPublished}
            />
            Publish event
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={event.featured}
            />
            Featured event
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="showOnHome"
              defaultChecked={event.showOnHome}
            />
            Show on home slider
          </label>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="text-sm text-green-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#6d2727] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5b1717] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Saving changes..." : "Save changes"}
        </button>
      </form>
    </section>
  );
}
