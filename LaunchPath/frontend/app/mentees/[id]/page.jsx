"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProtectedClient from "../../../components/ProtectedClient";
import Sidebar from "../../../components/Sidebar";
import Card from "../../../components/Card";
import MenteeManager from "../../../components/MenteeManager";
import { resourcesAPI } from "../../../lib/api";

export default function MenteeDetailPage({ params }) {
  const { id } = params || {};
  const searchParams = useSearchParams();
  const resourceIdToHighlight = searchParams.get("resourceId");
  const [role, setRole] = useState(null);
  const [userId, setUserId] = useState(null);
  const [mentee, setMentee] = useState(null);
  const [isMentorOwner, setIsMentorOwner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("lp_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setRole(parsed.role && String(parsed.role).toLowerCase());
        setUserId(parsed.id || parsed._id || null);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    // Optionally load mentee basic info from server via resources API relationship
    const load = async () => {
      try {
        // We don't have a direct mentor->mentee detail endpoint; rely on MenteeManager to fetch content.
        // For display, request mentee content as mentor to check ownership
        const data = await resourcesAPI.getMentees();
        const rel = (data || []).find((r) => String(r.mentee._id) === String(id) || String(r.mentee) === String(id));
        if (rel) {
          setMentee(rel.mentee);
          if (role === "mentor" && userId && String(rel.mentor) === String(userId)) setIsMentorOwner(true);
        } else {
          // If not found in mentor list, still set basic id so MenteeManager can fetch (founder view)
          setMentee({ _id: id });
        }
      } catch (e) {
        setMentee({ _id: id });
      }
    };
    load();
  }, [id, role, userId]);

  return (
    <ProtectedClient>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-6 md:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Mentee</h1>
              <p className="text-sm text-gray-600">Manage todos and resources for this mentee.</p>
            </div>

            <Card title={mentee?.name || "Mentee"} subtitle={mentee?.email || ""}>
              {!role && <div className="text-sm text-gray-600">Loading...</div>}
              {role && role !== "mentor" && (
                <div className="text-sm text-gray-600">Accessing as founder/other — you can view your assigned items here.</div>
              )}
              {role === "mentor" && !isMentorOwner && (
                <div className="text-sm text-red-600">You are not the owner of this mentee content.</div>
              )}
              <div className="mt-4">
                <MenteeManager menteeId={id} isMentor={role === "mentor" && isMentorOwner} highlightResourceId={resourceIdToHighlight} />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedClient>
  );
}
