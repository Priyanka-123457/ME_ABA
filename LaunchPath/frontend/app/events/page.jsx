import events from "../../data/events.json";
import EventCard from "../../components/EventCard";

export default function EventsPage() {
  return (
    <div className="lp-section">
      <div className="lp-container space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Events
          </h1>
          <p className="text-sm text-neutral-600 max-w-2xl">
            Track a sample pipeline of founder sessions, workshops, and reviews.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => (
            <EventCard key={event.title} event={event} />
          ))}
        </div>
      </div>
    </div>
  );
}


