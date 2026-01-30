"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedClient from "../../components/ProtectedClient";
import Card from "../../components/Card";
import { resourcesAPI } from "../../lib/api";

export default function MenteesPage() {
  const [role, setRole] = useState(null);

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

  const [mentees, setMentees] = useState([]);

  useEffect(() => {
    const loadMentees = async () => {
      if (role !== "mentor") return;
      try {
        const list = await resourcesAPI.getMentees();
        setMentees(list);
      } catch (e) {
        console.error("Could not load mentees:", e.message);
      }
    };
    loadMentees();
  }, [role]);

  // If not a mentor, show an access message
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
            <h1 className="text-2xl font-bold">Mentees</h1>
            <p className="text-gray-600 text-sm">People matched with you or expressing interest.</p>
          </div>

          <div className="grid gap-4">
            {mentees && mentees.length ? (
              mentees.map((rel) => (
                <Link key={rel._id} href={`/mentees/${rel.mentee._id}`}>
                  <a>
                    <Card title={rel.mentee?.name || "Unknown"} subtitle={rel.mentee?.email || ""}>
                      <p className="text-sm text-gray-700">Click to manage this mentee</p>
                    </Card>
                  </a>
                </Link>
              ))
            ) : (
              <Card title="No mentees" subtitle="">
                <p className="text-sm text-gray-600">No mentees available.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </ProtectedClient>
  );
}
