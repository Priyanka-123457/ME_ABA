"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "../../components/Sidebar";
import StatCard from "../../components/StatCard";
import Card from "../../components/Card";
import ProtectedClient from "../../components/ProtectedClient";
import api, { mentorshipAPI, notificationsAPI, resourcesAPI } from "../../lib/api";
import eventsData from "../../data/events.json";

function DashboardContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [respondingTo, setRespondingTo] = useState(null);
  const [mentees, setMentees] = useState([]);
  const [resources, setResources] = useState([]);
  const [selectedMenteeId, setSelectedMenteeId] = useState(null);
  const [menteeResources, setMenteeResources] = useState([]);
  const [showResourceForm, setShowResourceForm] = useState(false);
  const [newResource, setNewResource] = useState({
    title: "",
    description: "",
    resourceType: "note",
    url: "",
    content: "",
    dueDate: ""
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/users/me");
        setUser(data);

        // Load mentor requests if mentor
        if (data?.role?.toLowerCase() === "mentor") {
          try {
            const reqList = await mentorshipAPI.getRequests();
            setRequests(reqList);
            
            // Load mentees (accepted relationships)
            const menteesList = await resourcesAPI.getMentees();
            setMentees(menteesList);
          } catch (e) {
            console.log("Could not load requests/mentees:", e.message);
          }
        } else {
          // Load notifications and resources if founder
          try {
            const { notifications: notifs, unreadCount: count } = await notificationsAPI.getNotifications();
            setNotifications(notifs);
            setUnreadCount(count);

            const resourceList = await resourcesAPI.getMyResources();
            setResources(resourceList);
          } catch (e) {
            console.log("Could not load notifications/resources:", e.message);
          }
        }
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to load profile.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRespondToRequest = async (requestId, action) => {
    setRespondingTo(requestId);
    try {
      await mentorshipAPI.respondToRequest(requestId, action);
      // Refresh requests and mentees
      const updated = await mentorshipAPI.getRequests();
      setRequests(updated);
      const menteesList = await resourcesAPI.getMentees();
      setMentees(menteesList);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to respond";
      alert(msg);
    } finally {
      setRespondingTo(null);
    }
  };

  const handleMarkNotificationRead = async (notifId) => {
    try {
      await notificationsAPI.markAsRead([notifId]);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notifId ? { ...n, read: true } : n))
      );
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (err) {
      console.log("Could not mark notification:", err.message);
    }
  };

  const handleSelectMentee = async (menteeId) => {
    setSelectedMenteeId(menteeId);
    try {
      const resources = await resourcesAPI.getMenteeResources(menteeId);
      setMenteeResources(resources);
    } catch (err) {
      console.log("Could not load mentee resources:", err.message);
    }
  };

  const handleCreateResource = async () => {
    if (!selectedMenteeId || !newResource.title) {
      alert("Please enter a title");
      return;
    }
    try {
      await resourcesAPI.createResource(
        selectedMenteeId,
        newResource.title,
        newResource.description,
        newResource.resourceType,
        newResource.url,
        newResource.content,
        newResource.dueDate
      );
      // Refresh resources
      const resources = await resourcesAPI.getMenteeResources(selectedMenteeId);
      setMenteeResources(resources);
      // Reset form
      setNewResource({
        title: "",
        description: "",
        resourceType: "note",
        url: "",
        content: "",
        dueDate: ""
      });
      setShowResourceForm(false);
    } catch (err) {
      alert("Failed to create resource: " + err.message);
    }
  };

  const handleDeleteResource = async (resourceId) => {
    if (confirm("Delete this resource?")) {
      try {
        await resourcesAPI.deleteResource(resourceId);
        setMenteeResources((prev) => prev.filter((r) => r._id !== resourceId));
      } catch (err) {
        alert("Failed to delete resource");
      }
    }
  };

  const handleToggleResourceComplete = async (resource) => {
    try {
      await resourcesAPI.updateResource(resource._id, {
        isCompleted: !resource.isCompleted
      });
      setMenteeResources((prev) =>
        prev.map((r) =>
          r._id === resource._id ? { ...r, isCompleted: !r.isCompleted } : r
        )
      );
    } catch (err) {
      console.log("Could not update resource");
    }
  };

  return (
    <ProtectedClient>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 md:ml-0 p-6 md:p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Header with Notification Badge (founders only) */}
            <div className="space-y-3 flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Dashboard
                </h1>
                <p className="text-gray-600">
                  View key information about your profile and workspace.
                </p>
              </div>
              {user?.role?.toLowerCase() === "founder" && unreadCount > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  <p className="text-sm font-medium text-blue-900">
                    {unreadCount} new notification{unreadCount > 1 ? "s" : ""}
                  </p>
                </div>
              )}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading your profile…</p>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* User Loaded */}
            {user && !loading && (
              <div className="space-y-8">
                {/* Stats Section - different for mentors vs founders */}
                {user?.role?.toLowerCase() === "mentor" ? (
                  <div className="grid gap-4 md:grid-cols-3">
                    <StatCard value={mentees?.length || 0} label="Mentees" icon="🧑‍🎓" />
                    <StatCard value="4" label="Active sessions this week" icon="⚡" />
                    <StatCard value="2h" label="Avg response time" icon="⏱️" />
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-4">
                    <StatCard value={resources?.length || 0} label="Resources" icon="📚" />
                    <StatCard value="8" label="Funding Opportunities" icon="💰" />
                    <StatCard value="5" label="Co-founder Prospects" icon="🤝" />
                    <StatCard value="24" label="Upcoming Events" icon="📅" />
                  </div>
                )}

                {/* Profile & Main Area */}
                <div className="grid gap-6 md:grid-cols-2">
                  <Card title="👤 Profile" subtitle="Account overview">
                    <dl className="space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-gray-600">Name</dt>
                        <dd className="font-semibold text-gray-900">{user.name}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-gray-600">Email</dt>
                        <dd className="font-semibold text-gray-900 break-all">{user.email}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-gray-600">Role</dt>
                        <dd className="capitalize font-semibold text-gray-900">
                          {user.role}
                        </dd>
                      </div>
                    </dl>
                  </Card>

                  {user?.role?.toLowerCase() === "mentor" ? (
                    <Card title="📋 Mentees" subtitle="People you're mentoring">
                      <div className="space-y-3">
                        {mentees && mentees.length ? (
                          mentees.map((rel) => (
                            <button
                              key={rel._id}
                              onClick={() => handleSelectMentee(rel.mentee._id)}
                              className={`w-full text-left p-3 rounded-lg transition border ${
                                selectedMenteeId === rel.mentee._id
                                  ? "bg-blue-50 border-blue-300"
                                  : "bg-gray-50 border-gray-200 hover:border-gray-300"
                              }`}
                            >
                              <div className="font-semibold text-gray-900">{rel.mentee.name}</div>
                              <div className="text-sm text-gray-600">{rel.mentee.email}</div>
                            </button>
                          ))
                        ) : (
                          <p className="text-sm text-gray-600">No mentees yet.</p>
                        )}
                      </div>
                    </Card>
                  ) : (
                    <Card title="📬 Notifications" subtitle="Latest updates">
                      <div className="space-y-3">
                        {notifications && notifications.length ? (
                          notifications.slice(0, 5).map((n) => (
                            <div
                              key={n._id}
                              className={`p-3 rounded-lg text-sm cursor-pointer transition ${
                                n.read ? "bg-gray-50" : "bg-blue-50 border border-blue-200"
                              }`}
                              onClick={() => !n.read && handleMarkNotificationRead(n._id)}
                            >
                              <p className={n.read ? "text-gray-600" : "font-medium text-gray-900"}>
                                {n.text}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-600">No notifications yet.</p>
                        )}
                      </div>
                    </Card>
                  )}
                </div>

                {/* Mentor: Mentee Resources Management */}
                {user?.role?.toLowerCase() === "mentor" && selectedMenteeId && (
                  <Card title="📚 Resources" subtitle="Manage mentee resources">
                    <div className="space-y-4">
                      {!showResourceForm ? (
                        <button
                          onClick={() => setShowResourceForm(true)}
                          className="btn-primary w-full py-2"
                        >
                          + Add Resource
                        </button>
                      ) : (
                        <div className="border-t pt-4 space-y-3">
                          <div>
                            <label className="label">Title</label>
                            <input
                              type="text"
                              value={newResource.title}
                              onChange={(e) =>
                                setNewResource({ ...newResource, title: e.target.value })
                              }
                              placeholder="e.g., Build Marketing Plan"
                              className="input"
                            />
                          </div>
                          <div>
                            <label className="label">Type</label>
                            <select
                              value={newResource.resourceType}
                              onChange={(e) =>
                                setNewResource({ ...newResource, resourceType: e.target.value })
                              }
                              className="input"
                            >
                              <option value="note">Note</option>
                              <option value="todo">To-Do</option>
                              <option value="link">Link</option>
                              <option value="document">Document</option>
                            </select>
                          </div>
                          <div>
                            <label className="label">Description</label>
                            <textarea
                              value={newResource.description}
                              onChange={(e) =>
                                setNewResource({
                                  ...newResource,
                                  description: e.target.value
                                })
                              }
                              placeholder="Optional details"
                              className="input min-h-20"
                            />
                          </div>
                          {newResource.resourceType === "link" && (
                            <div>
                              <label className="label">URL</label>
                              <input
                                type="url"
                                value={newResource.url}
                                onChange={(e) =>
                                  setNewResource({ ...newResource, url: e.target.value })
                                }
                                placeholder="https://..."
                                className="input"
                              />
                            </div>
                          )}
                          <div>
                            <label className="label">Due Date (optional)</label>
                            <input
                              type="date"
                              value={newResource.dueDate}
                              onChange={(e) =>
                                setNewResource({ ...newResource, dueDate: e.target.value })
                              }
                              className="input"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={handleCreateResource}
                              className="btn-primary flex-1 py-2"
                            >
                              Create
                            </button>
                            <button
                              onClick={() => setShowResourceForm(false)}
                              className="btn-ghost flex-1 py-2"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Mentee Resources List */}
                      <div className="space-y-2 border-t pt-4">
                        {menteeResources && menteeResources.length ? (
                          menteeResources.map((resource) => (
                            <div
                              key={resource._id}
                              className="p-3 border border-gray-200 rounded-lg space-y-2"
                            >
                              <div className="flex justify-between items-start gap-2">
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-900">{resource.title}</p>
                                  <p className="text-xs text-gray-500">
                                    {resource.resourceType.toUpperCase()}
                              </p>
                                </div>
                                <button
                                  onClick={() => handleDeleteResource(resource._id)}
                                  className="text-red-600 hover:text-red-700 text-sm"
                                >
                                  ✕
                                </button>
                              </div>
                              {resource.description && (
                                <p className="text-sm text-gray-600">{resource.description}</p>
                              )}
                              {resource.url && (
                                <a
                                  href={resource.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  {resource.url}
                                </a>
                              )}
                              {resource.dueDate && (
                                <p className="text-xs text-gray-500">
                                  Due: {new Date(resource.dueDate).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-600">No resources added yet.</p>
                        )}
                      </div>
                    </div>
                  </Card>
                )}

                {/* Founder: My Resources */}
                {user?.role?.toLowerCase() === "founder" && resources && resources.length > 0 && (
                  <Card title="📚 Resources from Mentors" subtitle="Guidance and materials from your mentors">
                    <div className="space-y-3">
                      {resources.map((resource) => (
                        <Link
                          key={resource._id}
                          href={`/mentees/${user?._id || user?.id}?resourceId=${resource._id}`}
                        >
                          <div className="p-3 border border-gray-200 rounded-lg space-y-2 cursor-pointer hover:shadow-sm">
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1">
                                <p className="font-semibold text-gray-900">{resource.title}</p>
                                <p className="text-xs text-gray-500">
                                  From {resource.mentor?.name} • {resource.resourceType.toUpperCase()}
                                </p>
                              </div>
                            </div>
                            {resource.description && (
                              <p className="text-sm text-gray-600">{resource.description}</p>
                            )}
                            {resource.url && (
                              <a
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:underline"
                                onClick={(e) => e.stopPropagation()}
                              >
                                View Link →
                              </a>
                            )}
                            {resource.dueDate && (
                              <p className="text-xs text-gray-500">
                                Due: {new Date(resource.dueDate).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Mentor Requests Section (mentors only) */}
                {user?.role?.toLowerCase() === "mentor" && (
                  <Card title="🤝 Incoming Requests" subtitle="Founders want to connect">
                    <div className="space-y-3">
                      {requests && requests.length ? (
                        requests
                          .filter((r) => r.status === "pending")
                          .map((req) => (
                            <div key={req._id} className="border border-gray-200 rounded-lg p-4 space-y-2">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p className="font-semibold text-gray-900">{req.from?.name || "Unknown"}</p>
                                  <p className="text-xs text-gray-500">{req.from?.email}</p>
                                </div>
                                <p className="text-xs text-gray-500">
                                  {new Date(req.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              {req.message && (
                                <p className="text-sm text-gray-600 italic">"{req.message}"</p>
                              )}
                              <div className="flex gap-2 pt-2">
                                <button
                                  onClick={() => handleRespondToRequest(req._id, "accept")}
                                  disabled={respondingTo === req._id}
                                  className="btn-primary text-sm py-1 px-3 flex-1 disabled:opacity-50"
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => handleRespondToRequest(req._id, "reject")}
                                  disabled={respondingTo === req._id}
                                  className="btn-ghost text-sm py-1 px-3 flex-1 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ))
                      ) : (
                        <p className="text-sm text-gray-600">No pending requests.</p>
                      )}
                    </div>
                  </Card>
                )}

                {/* Mentor: Recent Events (mentors only) */}
                {user?.role?.toLowerCase() === "mentor" && (
                  <div className="grid gap-6 md:grid-cols-2">
                    <Card title="📅 Recent Events" subtitle="Upcoming and recent events">
                      <div className="space-y-3">
                        {eventsData && eventsData.length ? (
                          eventsData.slice(0, 6).map((e) => (
                            <div key={e.id || e.title} className="text-sm">
                              <div className="font-semibold text-gray-900">{e.title}</div>
                              <div className="text-gray-600">{e.date || e.when || ''}</div>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-600">No events found.</p>
                        )}
                      </div>
                    </Card>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedClient>
  );
}

export default function DashboardPage() {
  return <DashboardContent />;
}