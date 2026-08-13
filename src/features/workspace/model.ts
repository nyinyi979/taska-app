export type Priority = "low" | "medium" | "high" | "urgent";
export type Status = "todo" | "in_progress" | "in_review" | "done";

export interface Member {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  initials: string;
  role: "Admin" | "Member";
  joinedAt: string;
}
export interface Project {
  id: string;
  name: string;
  color: string;
  description: string;
  createdBy: string;
  members: string[];
  createdAt: string;
  updatedAt: string;
  unread?: number;
}
export interface Label {
  id: string;
  projectId: string;
  name: string;
  color: string;
}
export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  done: boolean;
  assigneeId?: string | null;
  dueDate?: string | null;
  createdAt: string;
}
export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  text: string;
  createdAt: string;
}
export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: string;
  uploadedAt: string;
}
export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  assignees: string[];
  labels: string[];
  projectId: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  subtasks: Subtask[];
  comments: Comment[];
  attachments: Attachment[];
  commentCount: number;
  attachmentCount: number;
}
export interface Notification {
  id: string;
  actorId: string;
  type:
    | "mention"
    | "assignment"
    | "update"
    | "comment"
    | "project_invitation";
  text: string;
  projectId: string;
  taskId?: string | null;
  createdAt: string;
  read: boolean;
}
export interface Activity {
  id: string;
  actorId: string;
  text: string;
  projectId: string;
  taskId?: string | null;
  createdAt: string;
}
export interface Workspace {
  currentUser: Member;
  members: Member[];
  projects: Project[];
  labels: Label[];
  tasks: Task[];
  notifications: Notification[];
  activities: Activity[];
}

const guest: Member = {
  id: "",
  name: "Taska user",
  email: "",
  avatarColor: "#7c3aed",
  initials: "TU",
  role: "Member",
  joinedAt: new Date(0).toISOString(),
};
export let currentUser = guest;
export const members: Member[] = [];
export const projects: Project[] = [];
export const labels: Label[] = [];
export const tasks: Task[] = [];
export const notifications: Notification[] = [];
export const activities: Activity[] = [];

export function hydrateWorkspace(workspace: Workspace) {
  hydrateProfile(workspace.currentUser);
  hydrateProjects(workspace);
  hydrateTasks(workspace.tasks);
  hydrateNotifications(workspace.notifications);
  hydrateActivities(workspace.activities);
}

export function hydrateProfile(profile: Member) {
  currentUser = profile;
}

export function hydrateProjects(
  value: Pick<Workspace, "members" | "projects" | "labels">,
) {
  members.splice(0, members.length, ...value.members);
  if (!members.some((member) => member.id === currentUser.id))
    members.unshift(currentUser);
  projects.splice(0, projects.length, ...value.projects);
  labels.splice(0, labels.length, ...value.labels);
}

export function hydrateTasks(value: Task[]) {
  tasks.splice(0, tasks.length, ...value);
}

export function hydrateNotifications(value: Notification[]) {
  notifications.splice(0, notifications.length, ...value);
}

export function hydrateActivities(value: Activity[]) {
  activities.splice(0, activities.length, ...value);
}

export const getMember = (id: string) =>
  members.find((item) => item.id === id) ?? currentUser;
export const getProject = (id: string) =>
  projects.find((item) => item.id === id);
export const getLabel = (id: string) => labels.find((item) => item.id === id);
export const getTask = (id: string) => tasks.find((item) => item.id === id);
export const tasksByProject = (projectId: string) =>
  tasks.filter((item) => item.projectId === projectId);
export const myTasks = () =>
  tasks.filter((item) => item.assignees.includes(currentUser.id));

export const priorityMeta: Record<
  Priority,
  { label: string; color: string; dot: string }
> = {
  low: { label: "Low", color: "text-slate-500", dot: "bg-slate-400" },
  medium: { label: "Medium", color: "text-blue-600", dot: "bg-blue-500" },
  high: { label: "High", color: "text-amber-600", dot: "bg-amber-500" },
  urgent: { label: "Urgent", color: "text-red-600", dot: "bg-red-500" },
};
export const statusMeta: Record<Status, { label: string }> = {
  todo: { label: "Todo" },
  in_progress: { label: "In Progress" },
  in_review: { label: "In Review" },
  done: { label: "Done" },
};
export function formatRelative(value: string | null | undefined) {
  if (!value) return "No date";
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (Math.abs(seconds) < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60)
    return `${Math.abs(minutes)}m ${minutes >= 0 ? "ago" : "from now"}`;
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24)
    return `${Math.abs(hours)}h ${hours >= 0 ? "ago" : "from now"}`;
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7)
    return `${Math.abs(days)}d ${days >= 0 ? "ago" : "from now"}`;
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
export function formatDate(value: string | null | undefined) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : "No due date";
}
