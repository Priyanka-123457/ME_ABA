import funding from "../../data/funding.json";
import Card from "../../components/Card";

export default function FundingPage() {
  return (
    <div className="lp-section">
      <div className="lp-container space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Funding overview
          </h1>
          <p className="text-sm text-neutral-600 max-w-2xl">
            Explore a sample list of funding partners and typical ticket sizes.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {funding.map((item) => (
            <Card
              key={item.name}
              title={item.name}
              subtitle={`${item.type} • ${item.ticket}`}
            >
              <p className="text-sm text-neutral-700">{item.focus}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}


