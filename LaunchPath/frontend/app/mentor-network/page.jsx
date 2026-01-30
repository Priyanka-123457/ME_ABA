"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedClient from "../../components/ProtectedClient";
import Card from "../../components/Card";
import mentorData from "../../data/mentorMatching.json";

export default function MentorNetworkPage() {
  const [role, setRole] = useState(null);
  const [connections, setConnections] = useState({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("lp_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.role) setRole(String(parsed.role).toLowerCase());
      } catch (e) {
        setRole(null);
      }
    }
  }, []);

  const toggleConnect = (name) => {
    setConnections((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  if (role !== "mentor") {
    return (
      <ProtectedClient>
        <div className="lp-container py-12">
          <Card title="Access restricted" subtitle="Mentor only">
            <p className="text-sm text-gray-700">This section is only available to verified mentors.</p>
            <div className="mt-4">
              <Link href="/dashboard" className="text-[#0ea5e9] font-semibold">Back to Dashboard</Link>
            </div>
          </Card>
        </div>
      </ProtectedClient>
    );
  }

  return (
    <ProtectedClient>
      <div className="lp-container py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Networking</h1>
            <p className="text-gray-600 text-sm">Connect with other mentors for collaboration and introductions.</p>
          </div>

          <div className="grid gap-4">
            {mentorData && mentorData.length ? (
              mentorData.map((m) => (
                <Card key={m.name} title={m.name} subtitle={m.expertise}>
                  <p className="text-sm text-gray-700">{m.summary || m.stage}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleConnect(m.name)}
                      className={`px-3 py-1 text-sm rounded-md ${connections[m.name] ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}
                    >
                      {connections[m.name] ? 'Connected' : 'Connect'}
                    </button>
                    <Link href={`mailto:${m.email || ''}`} className="px-3 py-1 text-sm rounded-md bg-gray-100 text-gray-800">Message</Link>
                  </div>
                </Card>
              ))
            ) : (
              <Card title="No mentors" subtitle="">
                <p className="text-sm text-gray-600">No mentors found.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </ProtectedClient>
  );
}
