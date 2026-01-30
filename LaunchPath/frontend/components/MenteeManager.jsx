"use client";

import { useEffect, useState } from "react";
import Card from "./Card";
import { menteeContentAPI, resourcesAPI } from "../lib/api";

export default function MenteeManager({ menteeId, isMentor = false, highlightResourceId = null }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newTodo, setNewTodo] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newResTitle, setNewResTitle] = useState("");
  const [newResUrl, setNewResUrl] = useState("");
  const [newResNote, setNewResNote] = useState("");
  const [founderResources, setFounderResources] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await menteeContentAPI.getMenteeContent(menteeId);
      // data.content (mentor) or data.contents (founder array)
      if (data.content) setContent(data.content);
      else if (Array.isArray(data.contents)) setContent({ merged: true, entries: data.contents });
      else setContent(null);
      // If founder view (not mentor), also load resources stored under the MenteeResource model
      if (!isMentor) {
        try {
          const myResources = await resourcesAPI.getMyResources();
          setFounderResources(Array.isArray(myResources) ? myResources : myResources || []);
        } catch (e) {
          setFounderResources([]);
        }
      }
    } catch (err) {
      console.error("Could not load mentee content:", err.message);
      setContent(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!menteeId) return;
    load();
  }, [menteeId]);

  // Auto-scroll to highlighted resource when it appears
  useEffect(() => {
    if (highlightResourceId && typeof window !== "undefined") {
      setTimeout(() => {
        const element = document.getElementById(`resource-${highlightResourceId}`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
          element.classList.add("highlight-flash");
        }
      }, 300);
    }
  }, [highlightResourceId]);

  const handleAddTodo = async () => {
    if (!newTodo.trim()) return;
    try {
      const updated = await menteeContentAPI.addTodo(menteeId, newTodo.trim(), newDueDate || null);
      setContent(updated);
      setNewTodo("");
      setNewDueDate("");
    } catch (err) {
      alert("Failed to add todo: " + err.message);
    }
  };

  const handleToggleTodo = async (todo) => {
    try {
      const updated = await menteeContentAPI.updateTodo(menteeId, todo._id, { done: !todo.done });
      setContent(updated);
    } catch (err) {
      console.error("Toggle failed:", err.message);
    }
  };

  const handleDeleteTodo = async (todoId) => {
    if (!confirm("Delete this todo?")) return;
    try {
      const updated = await menteeContentAPI.deleteTodo(menteeId, todoId);
      setContent(updated);
    } catch (err) {
      alert("Failed to delete todo");
    }
  };

  const handleAddResource = async () => {
    if (!newResTitle.trim()) return;
    try {
      const updated = await menteeContentAPI.addMenteeResource(menteeId, {
        title: newResTitle.trim(),
        url: newResUrl || null,
        note: newResNote || ""
      });
      setContent(updated);
      setNewResTitle("");
      setNewResUrl("");
      setNewResNote("");
    } catch (err) {
      alert("Failed to add resource");
    }
  };

  const handleDeleteResource = async (resourceId) => {
    if (!confirm("Delete this resource?")) return;
    try {
      const updated = await menteeContentAPI.deleteMenteeResource(menteeId, resourceId);
      setContent(updated);
    } catch (err) {
      alert("Failed to delete resource");
    }
  };

  const displayTodos = () => {
    const todosFromContent = (() => {
      if (!content) return [];
      if (content.merged && Array.isArray(content.entries)) {
        return content.entries.flatMap((c) => (c.todos || []).map((t) => ({ ...t, mentor: c.mentor })));
      }
      return content.todos || [];
    })();

    // Also include TODOs that were stored as MenteeResource entries of type 'todo' (founderResources)
    const todosFromResources = (founderResources || []).filter((r) => r.resourceType === "todo").map((r) => ({
      _id: r._id,
      text: r.title,
      done: !!r.isCompleted,
      dueDate: r.dueDate,
      mentor: r.mentor
    }));

    return [...todosFromContent, ...todosFromResources];
  };

  const displayResources = () => {
    const resourcesFromContent = (() => {
      if (!content) return [];
      if (content.merged && Array.isArray(content.entries)) {
        return content.entries.flatMap((c) => (c.resources || []).map((r) => ({ ...r, mentor: c.mentor })));
      }
      return content.resources || [];
    })();

    // Include founderResources (MenteeResource model) which may contain links/notes
    const resourcesFromResources = (founderResources || []).filter((r) => r.resourceType !== "todo").map((r) => ({
      _id: r._id,
      title: r.title,
      url: r.url,
      note: r.note || r.description || "",
      mentor: r.mentor,
      createdAt: r.createdAt,
      dueDate: r.dueDate
    }));

    return [...resourcesFromContent, ...resourcesFromResources];
  };

  return (
    <div className="space-y-4">
      <Card title="Todos" subtitle="Action items for this mentee">
        <div className="space-y-3">
          {isMentor && (
            <div className="space-y-2">
              <input
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                placeholder="New todo"
                className="input w-full"
              />
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="input w-full"
              />
              <div className="flex gap-2">
                <button className="btn-primary" onClick={handleAddTodo}>Add Todo</button>
              </div>
            </div>
          )}

          {loading && <div className="text-sm text-gray-600">Loading…</div>}

          {!loading && displayTodos().length === 0 && <div className="text-sm text-gray-600">No todos.</div>}

          {!loading && displayTodos().map((t) => (
            <div key={t._id} className="flex items-center justify-between p-2 border rounded">
              <div>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={!!t.done} onChange={() => handleToggleTodo(t)} />
                  <span className={t.done ? "line-through text-gray-500" : ""}>{t.text}</span>
                </label>
                {t.mentor && t.mentor.name && (
                  <div className="text-xs text-gray-500">From: {t.mentor.name}</div>
                )}
                {t.dueDate && <div className="text-xs text-gray-500">Due: {new Date(t.dueDate).toLocaleDateString()}</div>}
              </div>
              {isMentor && (
                <button className="text-red-600" onClick={() => handleDeleteTodo(t._id)}>Delete</button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card title="Resources" subtitle="Links and notes">
        <div className="space-y-3">
          {isMentor && (
            <div className="space-y-2">
              <input value={newResTitle} onChange={(e) => setNewResTitle(e.target.value)} placeholder="Title" className="input w-full" />
              <input value={newResUrl} onChange={(e) => setNewResUrl(e.target.value)} placeholder="https://..." className="input w-full" />
              <textarea value={newResNote} onChange={(e) => setNewResNote(e.target.value)} className="input w-full" placeholder="Optional note" />
              <div className="flex gap-2">
                <button className="btn-primary" onClick={handleAddResource}>Add Resource</button>
              </div>
            </div>
          )}

          {loading && <div className="text-sm text-gray-600">Loading…</div>}

          {!loading && displayResources().length === 0 && <div className="text-sm text-gray-600">No resources.</div>}

          {!loading && displayResources().map((r) => (
            <div key={r._id} className="p-2 border rounded" id={`resource-${r._id}`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold">{r.title}</div>
                  {r.mentor && r.mentor.name && <div className="text-xs text-gray-500">From: {r.mentor.name}</div>}
                  {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="text-sm text-blue-600">Open</a>}
                  {r.note && <div className="text-sm text-gray-600">{r.note}</div>}
                </div>
                {isMentor && <button className="text-red-600" onClick={() => handleDeleteResource(r._id)}>Delete</button>}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
