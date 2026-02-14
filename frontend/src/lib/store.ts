import { create } from "zustand";

type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
};

type AppState = {
  // User
  user: {
    login: string;
    name: string;
    avatar_url: string;
    email: string;
  } | null;
  githubToken: string | null;
  setUser: (user: AppState["user"], token: string) => void;
  logout: () => void;

  // Privacy
  privacyMode: "local" | "github" | "external" | "strict";
  setPrivacyMode: (mode: AppState["privacyMode"]) => void;

  // Provider
  activeProvider: string;
  setActiveProvider: (provider: string) => void;

  // Chat
  messages: Message[];
  isLoading: boolean;
  addMessage: (msg: Omit<Message, "id" | "timestamp">) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;

  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  activePage: string;
  setActivePage: (page: string) => void;
};

export const useAppStore = create<AppState>((set) => ({
  // User
  user: null,
  githubToken: null,
  setUser: (user, token) => set({ user, githubToken: token }),
  logout: () => set({ user: null, githubToken: null }),

  // Privacy
  privacyMode: "local",
  setPrivacyMode: (mode) => set({ privacyMode: mode }),

  // Provider
  activeProvider: "ollama",
  setActiveProvider: (provider) => set({ activeProvider: provider }),

  // Chat
  messages: [],
  isLoading: false,
  addMessage: (msg) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...msg,
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          timestamp: Date.now(),
        },
      ],
    })),
  clearMessages: () => set({ messages: [] }),
  setLoading: (loading) => set({ isLoading: loading }),

  // Sidebar
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  activePage: "chat",
  setActivePage: (page) => set({ activePage: page }),
}));
