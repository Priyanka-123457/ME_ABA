import mentors from "../../data/mentorMatching.json";
import MentorCard from "../../components/MentorCard";

export default function MentorMatchingPage() {
  return (
    <div className="lp-section">
      <div className="lp-container space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Mentor matching
          </h1>
          <p className="text-sm text-neutral-600 max-w-2xl">
            Review a sample set of mentors by expertise, location, and preferred stage.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <MentorCard key={mentor.name} mentor={mentor} />
          ))}
        </div>
      </div>
    </div>
  );
}


