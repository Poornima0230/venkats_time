"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const publicationStatuses = ["UPCOMING", "RELEASED"] as const;

export default function PublicationForm() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    // Convert comma-separated or newline-separated fields into arrays.
    formData.set(
      "editors",
      JSON.stringify(
        formData
          .get("editors")!
          .toString()
          .split(/[\n,]/)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    );

    formData.set(
      "features",
      JSON.stringify(
        formData
          .get("features")!
          .toString()
          .split(/[\n,]/)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    );

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/publications", {
        method: "POST",
        body: formData,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        setError(result?.error ?? "Could not save the publication.");
        return;
      }

      setMessage("Publication created successfully.");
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
      <h2 className="text-xl font-semibold text-[#5b1717]">
        Create a publication
      </h2>

      <p className="mt-1 text-sm text-[#6b5b50]">
        Add the publication details and its cover image. You can publish it now
        or save it as a draft.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            Publication title *
            <input
              name="title"
              required
              maxLength={200}
              className={inputClass}
              placeholder="Gender, Power and Patriarchy"
            />
          </label>

          <label className={labelClass}>
            Subtitle
            <input
              name="subtitle"
              className={inputClass}
              placeholder="Optional subtitle"
            />
          </label>

          <label className={labelClass}>
            Category *
            <input
              name="category"
              required
              className={inputClass}
              placeholder="Edited Volume"
            />
          </label>

          <label className={labelClass}>
            Status
            <select
              name="status"
              defaultValue="UPCOMING"
              className={inputClass}
            >
              {publicationStatuses.map((status) => (
                <option key={status} value={status}>
                  {status === "UPCOMING" ? "Upcoming" : "Released"}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Publication year *
            <input
              name="year"
              type="number"
              min="1000"
              max="9999"
              required
              defaultValue={new Date().getFullYear()}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Price
            <input name="price" className={inputClass} placeholder="₹1200" />
          </label>

          <label className={labelClass}>
            ISBN
            <input
              name="isbn"
              className={inputClass}
              placeholder="978-81-..."
            />
          </label>

          <label className={labelClass}>
            Editors
            <textarea
              name="editors"
              rows={3}
              className={inputClass}
              placeholder={"Dr. Y. Swarna Sri\nDr. K. Venkat Satish"}
            />
            <span className="mt-1 block text-xs text-[#6b5b50]">
              Separate multiple editors with commas or new lines.
            </span>
          </label>
        </div>

        <label className={labelClass}>
          Description *
          <textarea
            name="description"
            required
            rows={4}
            className={inputClass}
            placeholder="Describe the publication..."
          />
        </label>

        <label className={labelClass}>
          Features
          <textarea
            name="features"
            rows={3}
            className={inputClass}
            placeholder={
              "Gender Studies\nLiterary Criticism\nShakespeare Studies"
            }
          />
          <span className="mt-1 block text-xs text-[#6b5b50]">
            Separate features with commas or new lines.
          </span>
        </label>

        <label className={labelClass}>
          Cover image
          <input
            name="coverImage"
            type="file"
            accept="image/*"
            className={inputClass}
          />
          <span className="mt-1 block text-xs text-[#6b5b50]">
            Select the publication cover image.
          </span>
        </label>

        <label className="flex items-center gap-2 text-sm text-[#5b1717]">
          <input type="checkbox" name="isPublished" />
          Show on the public website
        </label>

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
          {loading ? "Saving publication..." : "Create publication"}
        </button>
      </form>
    </section>
  );
}
