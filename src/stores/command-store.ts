import { create } from "zustand";

interface CommandState {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  recentCommands: string[];
  addRecentCommand: (cmd: string) => void;
}

export const useCommandStore = create<CommandState>((set) => ({
  isOpen: false,
  setOpen: (open) => set({ isOpen: open }),
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  recentCommands: [],
  addRecentCommand: (cmd) =>
    set((state) => ({
      recentCommands: [cmd, ...state.recentCommands.filter((c) => c !== cmd)].slice(0, 20),
    })),
}));
