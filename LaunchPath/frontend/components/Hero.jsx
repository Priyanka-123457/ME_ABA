"use client";

import Link from "next/link";

export default function Hero() {
  return (
    <section className="lp-section bg-gradient-to-br from-[#f7fafc] to-white">
      <div className="lp-container max-w-3xl mx-auto text-center space-y-8">
        {/* SVG Placeholder Illustration */}
        <div className="h-40 w-40 mx-auto bg-gradient-to-br from-[#0ea5e9] to-[#0369a1] rounded-2xl flex items-center justify-center">
          <svg
            className="w-24 h-24 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>

        {/* Headline */}
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight">
            Launch Your Startup with Confidence
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Connect with mentors, explore funding opportunities, find co-founders, and grow your startup all in one unified workspace.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link href="/auth/signup" className="btn-primary px-8 py-3 text-lg block text-center">
            Get Started
          </Link>
          <Link href="/dashboard" className="btn-secondary px-8 py-3 text-lg block text-center">
            Explore Dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
