import axios from "axios";

const baseURL =
  (typeof process !== "undefined" &&
    process.env.NEXT_PUBLIC_API_URL) ||
  "http://localhost:5000";

const api = axios.create({
  baseURL: `${baseURL.replace(/\/$/, "")}/api`
});

// Attach token from localStorage on client
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("lp_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// User/Mentor lookup helpers
export const userAPI = {
  getMentors: async () => {
    const { data } = await api.get("/users/mentors");
    return data.mentors || [];
  },
  getMentorByName: async (name) => {
    try {
      const { data } = await api.get(`/users/mentor/${encodeURIComponent(name)}`);
      return data.mentor;
    } catch (err) {
      return null;
    }
  }
};

// Mentorship API helpers
export const mentorshipAPI = {
  postRequest: async (mentorId, message, mentorName = null) => {
    const payload = { message };
    if (mentorId) payload.mentorId = mentorId;
    if (mentorName) payload.mentorName = mentorName;
    const { data } = await api.post("/mentorship/request", payload);
    return data;
  },
  getRequests: async () => {
    const { data } = await api.get("/mentorship/requests");
    return data.requests || [];
  },
  getRequest: async (id) => {
    const { data } = await api.get(`/mentorship/requests/${id}`);
    return data.request;
  },
  respondToRequest: async (id, action) => {
    const { data } = await api.post(`/mentorship/requests/${id}/respond`, { action });
    return data;
  }
};

// Notifications API helpers
export const notificationsAPI = {
  getNotifications: async () => {
    const { data } = await api.get("/notifications");
    return {
      notifications: data.notifications || [],
      unreadCount: data.unreadCount || 0
    };
  },
  markAsRead: async (notificationIds) => {
    const { data } = await api.post("/notifications/mark-read", { notificationIds });
    return data;
  }
};

// Resources API helpers
export const resourcesAPI = {
  getMentees: async () => {
    const { data } = await api.get("/resources/mentees");
    return data.mentees || [];
  },
  getMenteeResources: async (menteeId) => {
    const { data } = await api.get(`/resources/mentee/${menteeId}`);
    return data.resources || [];
  },
  getMyResources: async () => {
    const { data } = await api.get("/resources/my-resources");
    return data.resources || [];
  },
  createResource: async (menteeId, title, description, resourceType, url, content, dueDate) => {
    const { data } = await api.post("/resources", {
      menteeId,
      title,
      description,
      resourceType,
      url,
      content,
      dueDate
    });
    return data.resource;
  },
  updateResource: async (resourceId, updates) => {
    const { data } = await api.put(`/resources/${resourceId}`, updates);
    return data.resource;
  },
  deleteResource: async (resourceId) => {
    await api.delete(`/resources/${resourceId}`);
  }
};

// Mentee content API (todos & resources per mentor-mentee pair)
export const menteeContentAPI = {
  // If you're a mentor, this returns your MenteeContent doc for the mentee.
  // If you're a founder, this returns an array of contents from all mentors.
  getMenteeContent: async (menteeId) => {
    const { data } = await api.get(`/mentee-content/${menteeId}`);
    return data;
  },
  addTodo: async (menteeId, text, dueDate = null) => {
    const { data } = await api.post(`/mentee-content/${menteeId}/todos`, { text, dueDate });
    return data.content;
  },
  updateTodo: async (menteeId, todoId, updates) => {
    const { data } = await api.patch(`/mentee-content/${menteeId}/todos/${todoId}`, updates);
    return data.content;
  },
  deleteTodo: async (menteeId, todoId) => {
    const { data } = await api.delete(`/mentee-content/${menteeId}/todos/${todoId}`);
    return data.content;
  },
  addMenteeResource: async (menteeId, { title, url = null, note = "" }) => {
    const { data } = await api.post(`/mentee-content/${menteeId}/resources`, { title, url, note });
    return data.content;
  },
  deleteMenteeResource: async (menteeId, resourceId) => {
    const { data } = await api.delete(`/mentee-content/${menteeId}/resources/${resourceId}`);
    return data.content;
  }
};

export default api;


