import { useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, Circle, Pencil } from "lucide-react";
import { EmptyState, Page, PageHeader, SectionHeader } from "@/components/ui/Page";
import { MemberAvatar } from "@/features/tasks/components/MemberAvatar";
import { useTaskDrawer } from "@/features/tasks/TaskDrawerProvider";
import {
  formatDate,
  formatRelative,
  getMember,
  getProject,
  getTask,
  priorityMeta,
  statusMeta,
} from "@/features/workspace/model";
export default function TaskPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const task = getTask(id);
  const drawer = useTaskDrawer();
  if (!task)
    return (
      <EmptyState title="Task not found" description="It may have been deleted or you may no longer have access." />
    );
  return (
    <Page narrow>
      <PageHeader
        title={task.title}
        description={getProject(task.projectId)?.name ?? "Task details"}
        actions={
          <Button onClick={() => drawer.open(task.id)}>
            <Pencil />
            Edit task
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
        <div className="space-y-6">
          <section className="panel border p-5 sm:p-6">
            <SectionHeader title="Description" />
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {task.description || "No description yet."}
            </p>
          </section>
          <section className="panel border p-5 sm:p-6">
            <SectionHeader title="Subtasks" meta={task.subtasks.length} />
            <div className="mt-3 space-y-2">
              {task.subtasks.map((subtask) => (
                <div
                  key={subtask.id}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm"
                >
                  {subtask.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span className={subtask.done ? "text-muted-foreground line-through" : undefined}>{subtask.title}</span>
                </div>
              ))}
              {!task.subtasks.length && (
                <p className="text-sm text-muted-foreground">No subtasks.</p>
              )}
            </div>
          </section>
          <section className="panel border p-5 sm:p-6">
            <SectionHeader title="Comments" meta={task.comments.length} />
            <div className="mt-4 space-y-4">
              {task.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <MemberAvatar memberId={comment.authorId} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                      <span className="font-semibold">{getMember(comment.authorId).name}</span>
                      <span className="text-xs text-muted-foreground">{formatRelative(comment.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))}
              {!task.comments.length && (
                <p className="text-sm text-muted-foreground">No comments.</p>
              )}
            </div>
          </section>
        </div>
        <aside className="panel h-fit space-y-5 border p-5 text-sm lg:sticky lg:top-4">
          <h2 className="section-heading">Details</h2>
          <Row label="Status" value={statusMeta[task.status].label} />
          <Row label="Priority" value={priorityMeta[task.priority].label} />
          <Row label="Due" value={formatDate(task.dueDate)} />
          <Row label="Created by" value={getMember(task.createdBy).name} />
        </aside>
      </div>
    </Page>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}
