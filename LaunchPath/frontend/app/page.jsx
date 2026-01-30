import Hero from "../components/Hero";
import Card from "../components/Card";

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <Hero />

      {/* Features Section */}
      <section className="lp-section">
        <div className="lp-container space-y-8">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900">Why LaunchPath?</h2>
            <p className="text-gray-600">
              Everything you need to grow your startup in one unified workspace
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <Card
              title="👤 Mentor Matching"
              subtitle="Connect with experienced mentors"
              className="h-full"
            >
              <p className="text-gray-600">
                Find the right mentors to guide your startup through every stage of growth.
              </p>
            </Card>
            <Card
              title="💰 Funding Finder"
              subtitle="Discover funding opportunities"
              className="h-full"
            >
              <p className="text-gray-600">
                Access curated funding options and investment schemes tailored to your needs.
              </p>
            </Card>
            <Card
              title="🤝 Co-founder Finder"
              subtitle="Build your founding team"
              className="h-full"
            >
              <p className="text-gray-600">
                Connect with like-minded founders and build the perfect team for your vision.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}


