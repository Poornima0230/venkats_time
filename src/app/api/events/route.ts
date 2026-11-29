import { db } from "@/prisma/db";

export async function GET() {
  const started = Date.now();

  try {
    console.log("[events] Request started");

    const dbStarted = Date.now();
    const events = await db.orm.public.Event.all();
    console.log(`[events] Database call: ${Date.now() - dbStarted}ms`);

    const publishedEvents = events.filter((event) => event.isPublished);

    console.log(`[events] Total route: ${Date.now() - started}ms`);

    return Response.json(publishedEvents);
  } catch (error) {
    console.error("[events] Failed:", error);
    return Response.json(
      { message: "Failed to fetch events" },
      { status: 500 },
    );
  }
}
