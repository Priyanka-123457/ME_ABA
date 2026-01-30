"use client";

import { useEffect, useState } from "react";
import Card from "../../components/Card";
import ProtectedClient from "../../components/ProtectedClient";
import MenteeManager from "../../components/MenteeManager";
import { menteeContentAPI } from "../../lib/api";

export default function ResourcesPage() {
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("lp_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setUserId(parsed.id || parsed._id || null);
      } catch (e) {}
    }
    setLoading(false);
  }, []);

  if (loading) return null;

  return (
    <ProtectedClient>
      <div className="lp-container py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">My Resources & Todos</h1>
          <p className="text-sm text-gray-600">Items assigned to you by your mentors.</p>
          {userId ? (
            <div className="mt-6">
              <MenteeManager menteeId={userId} isMentor={false} />
            </div>
          ) : (
            <Card title="Not signed in" subtitle="">
              <p className="text-sm">Please sign in to view your resources.</p>
            </Card>
          )}
        </div>
      </div>
    </ProtectedClient>
  );
}


