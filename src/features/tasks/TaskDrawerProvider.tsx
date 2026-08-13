import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface TaskDrawerCtx {
  openTaskId: string | null;
  open: (id: string) => void;
  close: () => void;
}

const Ctx = createContext<TaskDrawerCtx | null>(null);

export function TaskDrawerProvider({ children }: { children: ReactNode }) {
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const open = useCallback((id: string) => setOpenTaskId(id), []);
  const close = useCallback(() => setOpenTaskId(null), []);
  return (
    <Ctx.Provider value={{ openTaskId, open, close }}>{children}</Ctx.Provider>
  );
}

export function useTaskDrawer() {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error("useTaskDrawer must be used within TaskDrawerProvider");
  return ctx;
}
