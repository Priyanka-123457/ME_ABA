import schemes from "../../data/schemes.json";
import Card from "../../components/Card";

export default function SchemesPage() {
  return (
    <div className="lp-section">
      <div className="lp-container space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Government schemes
          </h1>
          <p className="text-sm text-neutral-600 max-w-2xl">
            Reference a small set of sample schemes relevant to technology startups.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {schemes.map((item) => (
            <Card
              key={item.name}
              title={item.name}
              subtitle={`${item.owner}`}
            >
              <p className="text-sm text-neutral-700 mb-1">
                {item.support}
              </p>
              <p className="text-xs text-neutral-500">
                Focus: {item.focus}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}


