// src/app/events/upcomingEvents/page.tsx
import { Suspense } from "react";
import EventsPage from "../EventsPage";

export default function UpcomingEventsPage() {
  return (
    <Suspense fallback={<p>Loading events...</p>}>
      <EventsPage status="upcoming" />
    </Suspense>
  );
}
