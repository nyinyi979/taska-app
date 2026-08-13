import { useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  X,
  ExternalLink,
  MoreHorizontal,
  Bold,
  Italic,
  List,
  Code,
  Upload,
  Download,
  Trash2,
  Paperclip,
  LoaderCircle,
} from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/Sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { useTaskDrawer } from "@/features/tasks/TaskDrawerProvider";
import {
  getTask,
  getMember,
  getProject,
  getLabel,
  statusMeta,
  members,
  formatDate,
  formatRelative,
} from "@/features/workspace/model";
import {
  MemberAvatar,
  AvatarStack,
} from "@/features/tasks/components/MemberAvatar";
import { cn } from "@/lib/utils";
import { workspaceApi } from "@/features/workspace/api";
import { useRefreshTasks } from "@/features/workspace/queries";
import { toast } from "sonner";
import {
  currentUser,
  type Priority,
  type Status,
} from "@/features/workspace/model";

export function TaskDrawer() {
  const { openTaskId, close } = useTaskDrawer();
  const task = openTaskId ? getTask(openTaskId) : null;
  const navigate = useNavigate();
  const refresh = useRefreshTasks();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newSubtask, setNewSubtask] = useState("");
  const [comment, setComment] = useState("");
  const [pendingAction, setPendingAction] = useState<
    "duplicate" | "delete" | "subtask" | "upload" | "comment" | null
  >(null);
  const [savingChanges, setSavingChanges] = useState(0);
  const [updatingSubtasks, setUpdatingSubtasks] = useState<Set<string>>(
    () => new Set(),
  );
  const [deletingAttachmentId, setDeletingAttachmentId] = useState<
    string | null
  >(null);
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setNewSubtask("");
      setComment("");
    }
  }, [task]);

  const update = async (body: Record<string, unknown>) => {
    if (!task) return;
    setSavingChanges((count) => count + 1);
    try {
      await workspaceApi.updateTask(task.id, body);
      await refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update task",
      );
    } finally {
      setSavingChanges((count) => Math.max(0, count - 1));
    }
  };

  const duplicateTask = async () => {
    if (pendingAction || !task) return;
    setPendingAction("duplicate");
    const toastId = toast.loading("Duplicating task…");
    try {
      await workspaceApi.createTask({
        projectId: task.projectId,
        title: `${task.title} (copy)`,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        assigneeIds: task.assignees,
        labelIds: task.labels,
      });
      await refresh();
      toast.success("Task duplicated", { id: toastId });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not duplicate task",
        { id: toastId },
      );
    } finally {
      setPendingAction(null);
    }
  };

  const deleteTask = async () => {
    if (pendingAction || !task) return;
    setPendingAction("delete");
    const toastId = toast.loading("Deleting task…");
    try {
      await workspaceApi.deleteTask(task.id);
      await refresh();
      close();
      toast.success("Task deleted", { id: toastId });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete task",
        { id: toastId },
      );
    } finally {
      setPendingAction(null);
    }
  };

  if (!task) {
    return (
      <Sheet open={false} onOpenChange={(o) => !o && close()}>
        <SheetContent />
      </Sheet>
    );
  }

  const project = getProject(task.projectId);
  const creator = getMember(task.createdBy);

  return (
    <Sheet open={!!openTaskId} onOpenChange={(o) => !o && close()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-[720px]"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center gap-1 border-b border-border bg-background px-4 py-2.5">
          <button
            onClick={close}
            className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              close();
              navigate({ to: "/tasks/$id", params: { id: task.id } });
            }}
            className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Open full page"
          >
            <ExternalLink className="h-4 w-4" />
          </button>
          <div className="ml-auto text-xs text-muted-foreground">
            {savingChanges > 0 ? (
              <span className="inline-flex items-center gap-1.5" role="status">
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                Saving changes…
              </span>
            ) : project ? (
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: project.color }}
                />
                {project.name}
              </span>
            ) : null}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                disabled={pendingAction !== null}
                onClick={duplicateTask}
              >
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  navigator.clipboard.writeText(
                    `${location.origin}/tasks/${task.id}`,
                  );
                  toast.success("Link copied");
                }}
              >
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                disabled={pendingAction !== null}
                onClick={deleteTask}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Body */}
        <div className="grid gap-6 px-6 py-5 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0 space-y-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                const value = title.trim();
                if (value && value !== task.title) update({ title: value });
              }}
              className="w-full border-0 bg-transparent p-0 text-2xl font-semibold tracking-tight text-foreground outline-none placeholder:text-muted-foreground/50 focus:ring-0"
            />

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={task.status}
                onChange={(event) =>
                  update({ status: event.target.value as Status })
                }
                className="rounded-md border border-border bg-background px-2 py-1 text-xs"
              >
                <option value="todo">{statusMeta.todo.label}</option>
                <option value="in_progress">
                  {statusMeta.in_progress.label}
                </option>
                <option value="in_review">{statusMeta.in_review.label}</option>
                <option value="done">{statusMeta.done.label}</option>
              </select>
              <select
                value={task.priority}
                onChange={(event) =>
                  update({ priority: event.target.value as Priority })
                }
                className="rounded-md border border-border bg-background px-2 py-1 text-xs"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              <MetaChip
                label={
                  <span className="flex items-center gap-1.5">
                    <AvatarStack memberIds={task.assignees} /> Assignees
                  </span>
                }
              />
              <MetaChip label={formatDate(task.dueDate)} />
              <MetaChip label={`${task.labels.length} labels`} />
            </div>

            {/* Description */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Description
              </h3>
              <div className="rounded-md border border-border">
                <div className="flex items-center gap-0.5 border-b border-border px-2 py-1">
                  {[Bold, Italic, List, Code].map((I, i) => (
                    <button
                      key={i}
                      className="rounded p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                      <I className="h-3.5 w-3.5" />
                    </button>
                  ))}
                </div>
                <textarea
                  value={description}
                  placeholder="Add a description…"
                  onChange={(event) => setDescription(event.target.value)}
                  onBlur={() => {
                    if (description !== task.description)
                      update({ description });
                  }}
                  className="min-h-[120px] w-full resize-y bg-transparent p-3 text-sm outline-none focus:ring-0"
                />
              </div>
            </section>

            {/* Subtasks */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Subtasks
              </h3>
              <ul className="divide-y divide-border rounded-md border border-border">
                {task.subtasks.length === 0 && (
                  <li className="px-3 py-2 text-xs text-muted-foreground">
                    No subtasks yet
                  </li>
                )}
                {task.subtasks.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-3 px-3 py-2 text-sm"
                  >
                    <Checkbox
                      checked={s.done}
                      disabled={updatingSubtasks.has(s.id)}
                      onCheckedChange={async (checked) => {
                        setUpdatingSubtasks((ids) => new Set(ids).add(s.id));
                        try {
                          await workspaceApi.updateSubtask(s.id, {
                            done: checked === true,
                          });
                          await refresh();
                        } catch (error) {
                          toast.error(
                            error instanceof Error
                              ? error.message
                              : "Could not update subtask",
                          );
                        } finally {
                          setUpdatingSubtasks((ids) => {
                            const next = new Set(ids);
                            next.delete(s.id);
                            return next;
                          });
                        }
                      }}
                    />
                    <span
                      className={cn(
                        "flex-1 truncate",
                        s.done && "text-muted-foreground line-through",
                      )}
                    >
                      {s.title}
                    </span>
                    {s.assigneeId && (
                      <MemberAvatar memberId={s.assigneeId} size="xs" />
                    )}
                    {s.dueDate && (
                      <span className="text-xs text-muted-foreground">
                        {formatDate(s.dueDate)}
                      </span>
                    )}
                  </li>
                ))}
                <li className="flex items-center gap-3 px-3 py-2">
                  <div className="h-4 w-4 rounded border border-dashed border-border" />
                  <input
                    placeholder="Add subtask…"
                    value={newSubtask}
                    disabled={pendingAction !== null}
                    onChange={(event) => setNewSubtask(event.target.value)}
                    onKeyDown={async (event) => {
                      if (
                        event.key !== "Enter" ||
                        !newSubtask.trim() ||
                        pendingAction
                      )
                        return;
                      setPendingAction("subtask");
                      try {
                        await workspaceApi.subtask(task.id, newSubtask.trim());
                        setNewSubtask("");
                        await refresh();
                      } catch (error) {
                        toast.error(
                          error instanceof Error
                            ? error.message
                            : "Could not add subtask",
                        );
                      } finally {
                        setPendingAction(null);
                      }
                    }}
                    className="flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
                  />
                  {pendingAction === "subtask" && (
                    <LoaderCircle
                      className="h-4 w-4 animate-spin text-muted-foreground"
                      aria-label="Adding subtask"
                    />
                  )}
                </li>
              </ul>
            </section>

            {/* Attachments */}
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Attachments
              </h3>
              <label
                className={cn(
                  "flex cursor-pointer items-center justify-center rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground",
                  pendingAction !== null && "pointer-events-none opacity-60",
                )}
                aria-busy={pendingAction === "upload" || undefined}
              >
                {pendingAction === "upload" ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                {pendingAction === "upload"
                  ? "Uploading attachment…"
                  : "Click to upload a file"}
                <input
                  type="file"
                  disabled={pendingAction !== null}
                  className="sr-only"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    setPendingAction("upload");
                    try {
                      await workspaceApi.uploadAttachment(task.id, file);
                      await refresh();
                      toast.success("Attachment uploaded");
                    } catch (error) {
                      toast.error(
                        error instanceof Error
                          ? error.message
                          : "Upload failed",
                      );
                    } finally {
                      setPendingAction(null);
                      event.target.value = "";
                    }
                  }}
                />
              </label>
              {task.attachments.length > 0 && (
                <ul className="mt-2 divide-y divide-border rounded-md border border-border">
                  {task.attachments.map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center gap-3 px-3 py-2 text-sm"
                    >
                      <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="flex-1 truncate">{a.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {a.size}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(a.uploadedAt)}
                      </span>
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label={`Download ${a.name}`}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                      <button
                        disabled={deletingAttachmentId === a.id}
                        onClick={async () => {
                          setDeletingAttachmentId(a.id);
                          try {
                            await workspaceApi.deleteAttachment(a.id);
                            await refresh();
                            toast.success("Attachment deleted");
                          } catch (error) {
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : "Could not delete attachment",
                            );
                          } finally {
                            setDeletingAttachmentId(null);
                          }
                        }}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive disabled:pointer-events-none disabled:opacity-50"
                        aria-label={`Delete ${a.name}`}
                      >
                        {deletingAttachmentId === a.id ? (
                          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Comments */}
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Comments
                </h3>
                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  3 people viewing
                </span>
              </div>
              <ul className="space-y-4">
                {task.comments.map((c) => {
                  const author = getMember(c.authorId);
                  return (
                    <li key={c.id} className="flex gap-3">
                      <MemberAvatar memberId={c.authorId} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2 text-xs">
                          <span className="font-medium text-foreground">
                            {author.name}
                          </span>
                          <span className="text-muted-foreground">
                            {formatRelative(c.createdAt)}
                          </span>
                        </div>
                        <p
                          className="mt-1 text-sm leading-relaxed text-foreground"
                          dangerouslySetInnerHTML={{ __html: renderMd(c.text) }}
                        />
                      </div>
                    </li>
                  );
                })}
                {task.comments.length === 0 && (
                  <li className="text-xs text-muted-foreground">
                    No comments yet
                  </li>
                )}
              </ul>
              <div className="mt-4 flex gap-3">
                <MemberAvatar memberId={currentUser.id} size="md" />
                <div className="flex-1 rounded-md border border-border">
                  <textarea
                    placeholder="Leave a comment…"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    className="w-full resize-none bg-transparent p-3 text-sm outline-none focus:ring-0"
                    rows={2}
                  />
                  <div className="flex items-center justify-between border-t border-border px-2 py-1.5">
                    <span className="text-[11px] text-muted-foreground">
                      Markdown supported
                    </span>
                    <Button
                      size="sm"
                      disabled={!comment.trim() || pendingAction !== null}
                      loading={pendingAction === "comment"}
                      loadingText="Posting…"
                      onClick={async () => {
                        if (pendingAction) return;
                        setPendingAction("comment");
                        try {
                          await workspaceApi.comment(task.id, comment.trim());
                          setComment("");
                          await refresh();
                        } catch (error) {
                          toast.error(
                            error instanceof Error
                              ? error.message
                              : "Could not post comment",
                          );
                        } finally {
                          setPendingAction(null);
                        }
                      }}
                    >
                      Comment
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Side panel */}
          <aside className="space-y-4 text-sm lg:border-l lg:border-border lg:pl-6">
            <SidePanelRow
              label="Project"
              value={
                project ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    {project.name}
                  </span>
                ) : (
                  "—"
                )
              }
            />
            <SidePanelRow
              label="Created by"
              value={
                <span className="inline-flex items-center gap-1.5">
                  <MemberAvatar memberId={creator.id} size="xs" />
                  {creator.name}
                </span>
              }
            />
            <SidePanelRow label="Created" value={formatDate(task.createdAt)} />
            <SidePanelRow
              label="Updated"
              value={formatRelative(task.updatedAt)}
            />
            <SidePanelRow
              label="Members"
              value={
                <div className="flex -space-x-1.5">
                  {members.slice(0, 4).map((m) => (
                    <MemberAvatar key={m.id} memberId={m.id} size="xs" />
                  ))}
                </div>
              }
            />
            {task.labels.length > 0 && (
              <SidePanelRow
                label="Labels"
                value={
                  <div className="flex flex-wrap gap-1">
                    {task.labels.map((lid) => {
                      const l = getLabel(lid);
                      if (!l) return null;
                      return (
                        <span
                          key={lid}
                          className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: `${l.color}18`,
                            color: l.color,
                          }}
                        >
                          {l.name}
                        </span>
                      );
                    })}
                  </div>
                }
              />
            )}
          </aside>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function MetaChip({ label }: { label: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground transition hover:bg-muted">
      {label}
    </span>
  );
}

function SidePanelRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm text-foreground">{value}</div>
    </div>
  );
}

function renderMd(text: string) {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(
      /`([^`]+)`/g,
      '<code class="rounded bg-muted px-1 py-0.5 font-mono text-xs">$1</code>',
    );
}
