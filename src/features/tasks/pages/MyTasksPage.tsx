import { CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { useAddTask } from "@/features/tasks/components/AddTaskDialog";
import { myTasks, statusMeta, type Status } from "@/features/workspace/model";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWorkspaceSectionPending } from "@/features/workspace/queries";
import { EmptyState, Page, PageHeader, SectionHeader } from "@/components/ui/Page";
const groups: Status[] = ["in_progress", "in_review", "todo", "done"];
export default function MyTasksPage() {
  const addTask = useAddTask();
  const tasks = myTasks();
  const tasksPending = useWorkspaceSectionPending("tasks");
  return (
    <Page>
      <PageHeader
        title="My tasks"
        description="Everything assigned to you across projects, grouped by progress."
        actions={
          <Button onClick={() => addTask.open()}>
            <Plus />
            New task
          </Button>
        }
      />
      {tasksPending ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-32 w-full" />
          ))}
        </div>
      ) : groups.map((status) => {
        const items = tasks.filter((task) => task.status === status);
        return (
          <section key={status}>
            <SectionHeader title={statusMeta[status].label} meta={items.length} />
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {items.map((task) => (
                <TaskCard key={task.id} task={task} showProject />
              ))}
              {!items.length && (
                <EmptyState
                  className="py-7 md:col-span-2 xl:col-span-3"
                  icon={CheckCircle2}
                  title={`No ${statusMeta[status].label.toLowerCase()} tasks`}
                />
              )}
            </div>
          </section>
        );
      })}
    </Page>
  );
}
