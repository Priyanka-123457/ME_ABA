"use client";

import { useState, useEffect } from "react";
import { mentorshipAPI, userAPI } from "../lib/api";

export default function MentorCard({
  mentor,
  avatar,
  name = "Unknown",
  title,
  expertise,
  description,
  actionLabel = "View Profile",
  mentorId,
  onConnect
}) {
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [userRole, setUserRole] = useState(null);
  const [resolvedMentorId, setResolvedMentorId] = useState(mentorId || mentor?._id || mentor?.id);

  // Read user role from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("lp_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.role) setUserRole(String(parsed.role).toLowerCase());
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Look up mentor ID from backend if not provided
  useEffect(() => {
    if (resolvedMentorId) return; // Already have an ID

    const lookupMentorId = async () => {
      const mentorName = mentor?.name || name;
      try {
        const foundMentor = await userAPI.getMentorByName(mentorName);
        if (foundMentor) {
          setResolvedMentorId(foundMentor._id);
        }
      } catch (err) {
        console.log("Could not lookup mentor ID:", err.message);
      }
    };

    lookupMentorId();
  }, [mentor?.name, name, resolvedMentorId]);

  // Handle both mentor object and individual props
  const mentorName = mentor?.name || name;
  const mentorTitle = mentor?.title || title;
  const mentorExpertise = mentor?.expertise ? [mentor.expertise] : (expertise || []);
  const mentorDescription = mentor?.summary || description;
  const mentorAvatar = mentor?.avatar || avatar;

  const handleConnect = async (e) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    setConfirmation("");
    try {
      // Send with mentorId if available, otherwise send mentorName
      await mentorshipAPI.postRequest(resolvedMentorId || null, message, mentorName);
      setConfirmation("Request sent!");
      setMessage("");
      setShowModal(false);
      if (onConnect) onConnect();
      // Clear confirmation after 3s
      setTimeout(() => setConfirmation(""), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to send request";
      setConfirmation(`Error: ${msg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="card p-6 space-y-4">
        {/* Avatar and Meta */}
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-full bg-gradient-to-br from-[#0ea5e9] to-[#0369a1] flex items-center justify-center text-white font-semibold text-lg flex-shrink-0"
            aria-label={`${mentorName || 'Unknown'} avatar`}
          >
            {mentorAvatar ? (
              <img src={mentorAvatar} alt={`${mentorName || 'avatar'}`} className="w-full h-full rounded-full object-cover" />
            ) : (
              (() => {
                const safeName = mentorName != null ? String(mentorName) : "";
                return safeName.length > 0 ? safeName.charAt(0) : "?";
              })()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{mentorName}</h3>
            {mentorTitle && <p className="text-sm text-gray-600 truncate">{mentorTitle}</p>}
          </div>
        </div>

        {/* Expertise Tags */}
        {mentorExpertise && Array.isArray(mentorExpertise) && mentorExpertise.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {mentorExpertise.slice(0, 3).map((skill, idx) => (
              <span key={idx} className="badge-neutral text-xs">
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* Description */}
        {mentorDescription && (
          <p className="text-sm text-gray-600 line-clamp-2">{mentorDescription}</p>
        )}

        {/* Action Button - Different for Founder vs Mentor */}
        {userRole === "founder" ? (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary w-full py-2 text-sm font-medium"
          >
            Connect
          </button>
        ) : (
          <button className="btn-primary w-full py-2 text-sm font-medium">
            {actionLabel}
          </button>
        )}

        {/* Confirmation message */}
        {confirmation && (
          <p className={`text-xs font-medium ${confirmation.startsWith("Error") ? "text-red-600" : "text-green-600"}`}>
            {confirmation}
          </p>
        )}
      </div>

      {/* Connect Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="card p-6 max-w-sm w-full space-y-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Send request to {mentorName}</h2>
              <p className="text-sm text-gray-600">Tell {mentorName?.split(" ")[0] || "them"} why you'd like to connect.</p>
            </div>

            <form onSubmit={handleConnect} className="space-y-3">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Optional message (tell them about your startup, your goals, etc.)"
                className="input min-h-24 resize-none"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-ghost flex-1 py-2"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1 py-2"
                >
                  {isSubmitting ? "Sending…" : "Send request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}


