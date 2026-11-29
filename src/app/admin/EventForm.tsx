"use client";

import { useState, type FormEvent } from "react";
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

export default function EventForm() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/events", {
        method: "POST",
        body: formData,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        setError(result?.message ?? "Could not save the event.");
        return;
      }

      setMessage("Event created successfully.");
      form.reset();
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
    <section className="mt-8 rounded-2xl border border-[#eadfce] bg-white p-5 sm:p-7">
      <h2 className="text-xl font-semibold text-[#5b1717]">Create an event</h2>

      <p className="mt-1 text-sm text-[#6b5b50]">
        Add the event details. You can publish it now or save it as a draft.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            Event title *
            <input
              name="title"
              required
              maxLength={200}
              className={inputClass}
              placeholder="Enter event title"
            />
          </label>

          <label className={labelClass}>
            Organizer
            <input
              name="organizer"
              className={inputClass}
              placeholder="Organizer or department"
            />
          </label>

          <label className={labelClass}>
            Event type
            <select name="type" defaultValue="OTHER" className={inputClass}>
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Mode
            <select name="mode" defaultValue="OFFLINE" className={inputClass}>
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
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            End date and time
            <input
              name="endDate"
              type="datetime-local"
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Registration fee
            <input
              name="registrationFee"
              className={inputClass}
              placeholder="Free, ₹500, etc."
            />
          </label>

          <label className={labelClass}>
            Poster image
            <input
              name="poster"
              type="file"
              accept="image/*"
              className={inputClass}
            />
            <span className="mt-1 block text-xs text-[#6b5b50]">
              Image file, up to 5 MB
            </span>
          </label>

          <label className={`${labelClass} sm:col-span-2`}>
            Brochure or PDF
            <input
              name="brochure"
              type="file"
              accept="application/pdf"
              className={inputClass}
            />
            <span className="mt-1 block text-xs text-[#6b5b50]">
              PDF file, up to 15 MB
            </span>
          </label>
        </div>

        <label className={labelClass}>
          Description
          <textarea
            name="description"
            rows={4}
            className={inputClass}
            placeholder="Describe the event..."
          />
        </label>

        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#5b1717]">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isPublished" />
            Publish event
          </label>

          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" />
            Featured event
          </label>

          <label className="flex items-center gap-2">
            <input type="checkbox" name="showOnHome" defaultChecked />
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
          {loading ? "Saving event..." : "Create event"}
        </button>
      </form>
    </section>
  );
}
