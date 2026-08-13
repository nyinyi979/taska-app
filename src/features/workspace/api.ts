import { apiEventStream, apiRequest } from "@/lib/api-client";
import type {
  Activity,
  Label,
  Member,
  Notification,
  Priority,
  Project,
  Status,
  Task,
} from "./model";

export const workspaceApi = {
  getProfile: () => apiRequest<Member>("/api/workspace/profile"),
  getProjects: () =>
    apiRequest<{ members: Member[]; projects: Project[]; labels: Label[] }>(
      "/api/workspace/projects",
    ),
  getTasks: () => apiRequest<Task[]>("/api/workspace/tasks"),
  getNotifications: () =>
    apiRequest<Notification[]>("/api/workspace/notifications"),
  getActivities: () =>
    apiRequest<Activity[]>("/api/workspace/activities"),
  streamNotifications: (
    signal: AbortSignal,
    onNotification: (notification: Notification) => void,
  ) =>
    apiEventStream("/api/workspace/events", signal, (event, data) => {
      if (event === "notification") onNotification(data as Notification);
    }),
  createProject: (body: {
    name: string;
    description?: string;
    color?: string;
    memberIds?: string[];
    memberEmails?: string[];
  }) =>
    apiRequest("/api/workspace/projects", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  addProjectMember: (projectId: string, email: string) =>
    apiRequest(`/api/workspace/projects/${projectId}/members`, {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  createTask: (body: {
    projectId: string;
    title: string;
    description?: string;
    status?: Status;
    priority?: Priority;
    dueDate?: string | null;
    assigneeIds?: string[];
    labelIds?: string[];
  }) =>
    apiRequest("/api/workspace/tasks", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateTask: (id: string, body: Record<string, unknown>) =>
    apiRequest(`/api/workspace/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deleteTask: (id: string) =>
    apiRequest(`/api/workspace/tasks/${id}`, { method: "DELETE" }),
  comment: (taskId: string, text: string) =>
    apiRequest(`/api/workspace/tasks/${taskId}/comments`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
  uploadAttachment: async (taskId: string, file: File) => {
    const form = new FormData();
    form.append("image", file);
    const temporary = await apiRequest<{ url: string; filename: string }>(
      "/api/file",
      { method: "POST", body: form },
    );
    const permanent = await apiRequest<{ url: string }>("/api/file/upload", {
      method: "POST",
      body: JSON.stringify({ url: temporary.url }),
    });
    return apiRequest(`/api/workspace/tasks/${taskId}/attachments`, {
      method: "POST",
      body: JSON.stringify({
        name: file.name,
        size: file.size,
        url: permanent.url,
      }),
    });
  },
  deleteAttachment: (id: string) =>
    apiRequest(`/api/workspace/attachments/${id}`, { method: "DELETE" }),
  subtask: (taskId: string, title: string) =>
    apiRequest(`/api/workspace/tasks/${taskId}/subtasks`, {
      method: "POST",
      body: JSON.stringify({ title }),
    }),
  updateSubtask: (id: string, body: Record<string, unknown>) =>
    apiRequest(`/api/workspace/subtasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  readNotification: (id: string) =>
    apiRequest(`/api/workspace/notifications/${id}/read`, { method: "PATCH" }),
  readAllNotifications: () =>
    apiRequest("/api/workspace/notifications/read-all", { method: "POST" }),
};
