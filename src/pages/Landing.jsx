
import { Link } from "react-router-dom";

const steps = [
  { number: "01", title: "Upload", description: "Upload a photo of your leftover construction material." },
  { number: "02", title: "Identify", description: "AI identifies the type of construction material." },
  { number: "03", title: "Assess", description: "Check the material's reuse readiness." },
  { number: "04", title: "List", description: "Add quantity, price and location to your listing." },
  { number: "05", title: "Match", description: "Find buyers and materials using smart matching." },
  { number: "06", title: "Track", description: "Track material reuse and estimated environmental impact." },
];

function Landing() {
  return (
    <div className="space-y-20 pb-12">

      {/* Hero Section */}
      <section className="rounded-3xl bg-green-900 px-8 py-20 text-center text-white md:px-16">
        <p className="mb-4 font-semibold uppercase tracking-widest text-green-300">
          Sustainable Construction Marketplace
        </p>

        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight md:text-6xl">
          Give construction materials a second life.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-green-100">
          Rebuild AI connects sellers of unused construction materials
          with buyers looking for affordable and reusable resources.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            to="/scan"
            className="rounded-xl bg-white px-8 py-3 font-bold text-green-900 transition hover:bg-green-100"
          >
            List Material →
          </Link>

          <Link
            to="/match"
            className="rounded-xl border border-white px-8 py-3 font-bold text-white transition hover:bg-green-800"
          >
            Find Material →
          </Link>
        </div>
      </section>

      {/* Problem and Solution */}
      <section>
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-green-900">
            Why REBUILD AI?
          </h2>
          <p className="mt-3 text-gray-600">
            Turning construction waste into valuable resources.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-4xl">🏗️</div>
            <h3 className="mt-4 text-xl font-bold text-green-900">
              The Problem
            </h3>
            <p className="mt-3 text-gray-600">
              Unused construction materials are often discarded,
              creating unnecessary waste.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-4xl">🤖</div>
            <h3 className="mt-4 text-xl font-bold text-green-900">
              AI Identification
            </h3>
            <p className="mt-3 text-gray-600">
              AI helps identify construction materials from uploaded
              photographs.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-4xl">♻️</div>
            <h3 className="mt-4 text-xl font-bold text-green-900">
              Our Solution
            </h3>
            <p className="mt-3 text-gray-600">
              A smart marketplace that connects reusable materials
              with people who need them.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section>
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-green-900">
            How It Works
          </h2>
          <p className="mt-3 text-gray-600">
            Six simple steps towards sustainable construction.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-green-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-3xl font-extrabold text-green-600">
                {step.number}
              </span>

              <h3 className="mt-4 text-xl font-bold text-green-900">
                {step.title}
              </h3>

              <p className="mt-3 text-gray-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="rounded-3xl bg-green-100 px-8 py-14 text-center">
        <h2 className="text-3xl font-bold text-green-900">
          Don't Waste It. Reuse It.
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-gray-700">
          Be part of a smarter and more sustainable construction future.
        </p>

        <Link
          to="/marketplace"
          className="mt-7 inline-block rounded-xl bg-green-800 px-8 py-3 font-bold text-white hover:bg-green-900"
        >
          Explore Marketplace →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-green-200 pt-8 text-center">
        <h2 className="text-2xl font-bold text-green-900">
          REBUILD AI
        </h2>

        <p className="mt-2 text-gray-600">
          Don't waste it. Reuse it. Rebuild the future.
        </p>

        <p className="mt-5 text-sm text-gray-500">
          Developed by Team REBUILD AI
        </p>

        <div className="mt-3 flex flex-wrap justify-center gap-5 text-sm font-medium text-green-800">
          <span>Tejaswini</span>
          <span>Adithya</span>
          <span>Deekshitha R</span>
          <span>Bhaskar</span>
        </div>

        <p className="mt-6 text-xs text-gray-400">
          © 2026 REBUILD AI. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Landing;
