"use client";

export default function EventCard({
  date = "TBD",
  title = "Untitled Event",
  category,
  location,
  description,
  attendees,
  actionLabel = "Learn More",
}) {
  return (
    <div className="card p-6 space-y-4">
      {/* Date and Category */}
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm font-semibold text-[#0ea5e9]">{date}</div>
        {category && (
          <span className="badge-primary text-xs">{category}</span>
        )}
      </div>

      {/* Title */}
      <div>
        <h3 className="font-semibold text-gray-900 text-lg mb-1">{title}</h3>
        {location && (
          <p className="text-sm text-gray-600 flex items-center gap-1">
            📍 {location}
          </p>
        )}
      </div>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
      )}

      {/* Attendees Count */}
      {attendees && (
        <p className="text-xs text-gray-500">👥 {attendees} attending</p>
      )}

      {/* Action Button */}
      <button
        className="btn-primary w-full py-2 text-sm font-medium"
      >
        {actionLabel}
      </button>
    </div>
  );
}


