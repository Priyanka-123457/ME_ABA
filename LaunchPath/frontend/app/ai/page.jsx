"use client";

import { useState } from "react";
import api from "../../lib/api";

export default function AIPage() {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setAnswer("");
    try {
      const { data } = await api.post("/ai/ask", { prompt });
      setAnswer(data?.answer || "");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Unable to process request.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="lp-section">
      <div className="lp-container max-w-2xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            AI workspace
          </h1>
          <p className="text-sm text-neutral-600">
            Send a prompt to the backend AI endpoint and view the structured response.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700">
              Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              required
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 bg-white"
              placeholder="Describe the question or context you want to explore."
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting || !prompt.trim()}
            className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Sending..." : "Send to AI endpoint"}
          </button>
        </form>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        {answer && (
          <div className="rounded-md border border-neutral-200 bg-white px-3 py-3 text-sm text-neutral-800 whitespace-pre-wrap">
            {answer}
          </div>
        )}
      </div>
    </div>
  );
}


