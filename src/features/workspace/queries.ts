import { useEffect } from "react";
import {
  useIsFetching,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { workspaceApi } from "./api";
import {
  hydrateActivities,
  hydrateNotifications,
  hydrateProfile,
  hydrateProjects,
  hydrateTasks,
  type Notification,
} from "./model";

export const workspaceKey = ["workspace"] as const;
export const profileKey = [...workspaceKey, "profile"] as const;
export const projectsKey = [...workspaceKey, "projects"] as const;
export const tasksKey = [...workspaceKey, "tasks"] as const;
export const notificationsKey = [...workspaceKey, "notifications"] as const;
export const activitiesKey = [...workspaceKey, "activities"] as const;

const sectionKeys = {
  profile: profileKey,
  projects: projectsKey,
  tasks: tasksKey,
  notifications: notificationsKey,
  activities: activitiesKey,
} as const;

export function useWorkspaceSectionPending(
  section: keyof typeof sectionKeys,
) {
  const client = useQueryClient();
  const key = sectionKeys[section];
  const fetching = useIsFetching({ queryKey: key });
  return fetching > 0 && client.getQueryData(key) === undefined;
}

export function useWorkspace() {
  const profile = useQuery({
    queryKey: profileKey,
    queryFn: workspaceApi.getProfile,
    retry: 1,
  });
  const projectData = useQuery({
    queryKey: projectsKey,
    queryFn: workspaceApi.getProjects,
    retry: 1,
  });
  const taskData = useQuery({
    queryKey: tasksKey,
    queryFn: workspaceApi.getTasks,
    retry: 1,
  });
  const notificationData = useQuery({
    queryKey: notificationsKey,
    queryFn: workspaceApi.getNotifications,
    retry: 1,
  });
  const activityData = useQuery({
    queryKey: activitiesKey,
    queryFn: workspaceApi.getActivities,
    retry: 1,
  });

  if (profile.data) hydrateProfile(profile.data);
  if (projectData.data) hydrateProjects(projectData.data);
  if (taskData.data) hydrateTasks(taskData.data);
  if (notificationData.data) hydrateNotifications(notificationData.data);
  if (activityData.data) hydrateActivities(activityData.data);

  const coreError = profile.error;
  return {
    isError: Boolean(coreError),
    error: coreError,
  };
}

export function useNotificationEvents() {
  const client = useQueryClient();
  useEffect(() => {
    let retryTimer: number | undefined;
    let stopped = false;
    let controller = new AbortController();

    const connect = async () => {
      try {
        await workspaceApi.streamNotifications(
          controller.signal,
          (notification) => {
            client.setQueryData<Notification[]>(
              notificationsKey,
              (current = []) => [
                notification,
                ...current.filter((item) => item.id !== notification.id),
              ],
            );
            if (notification.type === "project_invitation") {
              void client.invalidateQueries({ queryKey: projectsKey });
              void client.invalidateQueries({ queryKey: tasksKey });
            }
          },
        );
      } catch (error) {
        if (!controller.signal.aborted) console.warn(error);
      } finally {
        if (!stopped) {
          retryTimer = window.setTimeout(() => {
            controller = new AbortController();
            void connect();
          }, 3_000);
        }
      }
    };

    void connect();
    return () => {
      stopped = true;
      controller.abort();
      if (retryTimer) window.clearTimeout(retryTimer);
    };
  }, [client]);
}

export function useRefreshProjects() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: projectsKey }),
      client.invalidateQueries({ queryKey: activitiesKey }),
    ]);
}

export function useRefreshTasks() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: tasksKey }),
      client.invalidateQueries({ queryKey: activitiesKey }),
    ]);
}

export function useRefreshNotifications() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: notificationsKey });
}
