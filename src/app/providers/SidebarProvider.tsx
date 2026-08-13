import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useIsMobile } from "@/hooks/useMobile";

interface SidebarCtx {
  /** Desktop collapsed (mini rail) state. */
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  /** Mobile drawer open state. */
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  /** Do the right thing for the current viewport. */
  toggle: () => void;
  isMobile: boolean;
}

const Ctx = createContext<SidebarCtx | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Auto-close mobile drawer when growing to desktop.
  useEffect(() => {
    if (!isMobile) setMobileOpen(false);
  }, [isMobile]);

  return (
    <Ctx.Provider
      value={{
        collapsed,
        setCollapsed,
        mobileOpen,
        setMobileOpen,
        isMobile,
        toggle: () => {
          if (isMobile) setMobileOpen(!mobileOpen);
          else setCollapsed(!collapsed);
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useSidebarState() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSidebarState must be inside SidebarProvider");
  return v;
}
