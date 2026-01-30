import cofounders from "../../data/cofounder.json";
import Card from "../../components/Card";

export default function CofounderPage() {
  return (
    <div className="lp-section">
      <div className="lp-container space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Cofounder listing
          </h1>
          <p className="text-sm text-neutral-600 max-w-2xl">
            View a sample set of cofounder profiles by focus and skills.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {cofounders.map((person) => (
            <Card
              key={person.name}
              title={person.name}
              subtitle={person.focus}
            >
              <p className="text-sm text-neutral-700">{person.summary}</p>
              <p className="mt-1 text-xs text-neutral-500">
                Skills: {person.skills}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}


