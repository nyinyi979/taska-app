import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FolderKanban,
  ListTodo,
  Plus,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  activities,
  currentUser,
  formatRelative,
  getMember,
  getProject,
  myTasks,
  tasks,
} from "@/features/workspace/model";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWorkspaceSectionPending } from "@/features/workspace/queries";
import { Button } from "@/components/ui/Button";
import { EmptyState, Page, PageHeader, SectionHeader } from "@/components/ui/Page";
import { useAddTask } from "@/features/tasks/components/AddTaskDialog";

export default function HomePage() {
  const addTask = useAddTask();
  const profilePending = useWorkspaceSectionPending("profile");
  const tasksPending = useWorkspaceSectionPending("tasks");
  const activitiesPending = useWorkspaceSectionPending("activities");
  const mine = myTasks();
  const dueSoon = mine.filter(
    (task) =>
      task.status !== "done" &&
      task.dueDate &&
      new Date(task.dueDate).getTime() < Date.now() + 7 * 86400000,
  );
  const stats = [
    {
      label: "My open tasks",
      value: mine.filter((task) => task.status !== "done").length,
      icon: ListTodo,
    },
    { label: "Due this week", value: dueSoon.length, icon: Clock3 },
    {
      label: "Completed",
      value: mine.filter((task) => task.status === "done").length,
      icon: CheckCircle2,
    },
    {
      label: "Active projects",
      value: new Set(tasks.map((task) => task.projectId)).size,
      icon: FolderKanban,
    },
  ];
  return (
    <Page>
      {profilePending ? (
        <div className="space-y-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-5 w-80 max-w-full" />
        </div>
      ) : (
        <PageHeader
          title={`Good to see you, ${currentUser.name.split(" ")[0]}`}
          description="A focused view of your work, deadlines, and recent team activity."
          actions={
            <Button onClick={() => addTask.open()}>
              <Plus />
              New task
            </Button>
          }
        />
      )}

      <section aria-label="Workspace overview" className="panel grid overflow-hidden border sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="border-b border-border p-4 last:border-b-0 sm:border-r sm:last:border-r-0 sm:[&:nth-child(2)]:border-r-0 sm:[&:nth-child(3)]:border-b-0 xl:border-b-0 xl:[&:nth-child(2)]:border-r xl:[&:nth-child(3)]:border-r"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </div>
            {tasksPending ? (
              <Skeleton className="mt-3 h-8 w-12" />
            ) : (
              <div className="mt-2 text-2xl font-semibold tabular-nums tracking-[-0.03em]">{value}</div>
            )}
          </div>
        ))}
      </section>

      <div className="grid gap-7 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <section>
          <SectionHeader
            title="Upcoming tasks"
            meta={tasksPending ? undefined : `${dueSoon.length} due soon`}
            action={
              <Link to="/my-tasks" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid gap-3 md:grid-cols-2">
            {tasksPending &&
              [0, 1].map((item) => (
                <Skeleton key={item} className="h-32 w-full" />
              ))}
            {!tasksPending && dueSoon.slice(0, 6).map((task) => (
              <TaskCard key={task.id} task={task} showProject />
            ))}
            {!tasksPending && !dueSoon.length && (
              <EmptyState
                className="md:col-span-2"
                icon={CheckCircle2}
                title="Your week is clear"
                description="You have no open tasks due in the next seven days."
              />
            )}
          </div>
        </section>
        <section>
          <SectionHeader title="Recent activity" />
          <div className="panel overflow-hidden border">
            {activitiesPending &&
              [0, 1, 2, 3].map((item) => (
                <div key={item} className="space-y-2 border-b p-3 last:border-0">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
              ))}
            {!activitiesPending && activities.slice(0, 8).map((activity) => (
              <div
                key={activity.id}
                className="border-b border-border px-4 py-3.5 last:border-0"
              >
                <p className="text-sm">
                  <span className="font-medium">
                    {getMember(activity.actorId).name}
                  </span>{" "}
                  {activity.text}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {getProject(activity.projectId)?.name} ·{" "}
                  {formatRelative(activity.createdAt)}
                </p>
              </div>
            ))}
            {!activitiesPending && !activities.length && (
              <EmptyState
                className="border-0 bg-transparent"
                title="No activity yet"
                description="Project updates will appear here as your team works."
              />
            )}
          </div>
        </section>
      </div>
    </Page>
  );
}
