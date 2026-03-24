import { create } from "zustand";
import { persist } from "zustand/middleware";

type ViewMode = "grid" | "list" | "kanban";

interface UIState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  agentViewMode: ViewMode;
  setAgentViewMode: (mode: ViewMode) => void;

  taskViewMode: "kanban" | "list";
  setTaskViewMode: (mode: "kanban" | "list") => void;

  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  activeModal: string | null;
  setActiveModal: (modal: string | null) => void;

  theme: "light" | "dark" | "system";
  setTheme: (theme: "light" | "dark" | "system") => void;

  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  toggleMobileSidebar: () => void;

  accent: string;
  setAccent: (accent: string) => void;

  sidebarPosition: "left" | "right";
  setSidebarPosition: (pos: "left" | "right") => void;

  compactMode: boolean;
  setCompactMode: (compact: boolean) => void;

  animationSpeed: "normal" | "fast" | "reduced";
  setAnimationSpeed: (speed: "normal" | "fast" | "reduced") => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      agentViewMode: "grid",
      setAgentViewMode: (mode) => set({ agentViewMode: mode }),

      taskViewMode: "kanban",
      setTaskViewMode: (mode) => set({ taskViewMode: mode }),

      commandPaletteOpen: false,
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

      activeModal: null,
      setActiveModal: (modal) => set({ activeModal: modal }),

      theme: "dark",
      setTheme: (theme) => set({ theme }),

      mobileSidebarOpen: false,
      setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
      toggleMobileSidebar: () => set((s) => ({ mobileSidebarOpen: !s.mobileSidebarOpen })),

      accent: "violet",
      setAccent: (accent) => set({ accent }),

      sidebarPosition: "left",
      setSidebarPosition: (sidebarPosition) => set({ sidebarPosition }),

      compactMode: false,
      setCompactMode: (compactMode) => set({ compactMode }),

      animationSpeed: "normal",
      setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
    }),
    {
      name: "vanna-ui",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        agentViewMode: state.agentViewMode,
        taskViewMode: state.taskViewMode,
        theme: state.theme,
        accent: state.accent,
        sidebarPosition: state.sidebarPosition,
        compactMode: state.compactMode,
        animationSpeed: state.animationSpeed,
      }),
    }
  )
);
