"use client";

import { useAppStore } from "@/lib/store";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { id: "chat", label: "+ New Chat", href: "/dashboard/chat", icon: ">>" },
  { id: "project", label: "+ New Project", href: "/dashboard/project", icon: "[+]" },
  { id: "workflow", label: "Workflow", href: "/dashboard/workflow", icon: "~>" },
  { id: "workspace", label: "Workspace", href: "/dashboard/workspace", icon: "[W]" },
  { id: "terminal", label: "Terminal", href: "/dashboard/terminal", icon: "</>" },
  { id: "reports", label: "Reports", href: "/dashboard/reports", icon: "[R]" },
  { id: "files", label: "Files", href: "/dashboard/files", icon: "[=]" },
  { id: "github", label: "GitHub", href: "/dashboard/github", icon: "{G}" },
  { id: "code", label: "Code AI", href: "/dashboard/code", icon: "c/" },
  { id: "image", label: "Image AI", href: "/dashboard/image", icon: "[I]" },
  { id: "vtuber", label: "VTuber AI", href: "/dashboard/vtuber", icon: "[V]" },
  { id: "video", label: "Video AI", href: "/dashboard/video", icon: "[~]" },
  { id: "settings", label: "Settings", href: "/dashboard/settings", icon: "[S]" },
];

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar, user, privacyMode } = useAppStore();
  const pathname = usePathname();

  const privacyColors: Record<string, string> = {
    local: "kvt-badge-green",
    github: "kvt-badge-yellow",
    external: "kvt-badge-blue",
    strict: "kvt-badge-red",
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-kvt-surface border-r border-kvt-border z-40 transition-all duration-300 flex flex-col ${
        sidebarOpen ? "w-64" : "w-16"
      }`}
    >
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-kvt-border">
        {sidebarOpen && (
          <Link href="/" className="flex items-center gap-1.5">
            <span className="text-lg font-bold text-kvt-accent">[KVT]</span>
            <span className="text-lg font-bold text-kvt-text">AI</span>
          </Link>
        )}
        <button
          onClick={toggleSidebar}
          className="text-kvt-text-dim hover:text-kvt-text transition-colors p-1"
          title="Toggle sidebar"
        >
          {sidebarOpen ? "<<" : ">>"}
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <div className="space-y-1 px-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                  isActive
                    ? "bg-kvt-accent/10 text-kvt-accent border border-kvt-accent/20"
                    : "text-kvt-text-dim hover:text-kvt-text hover:bg-kvt-card"
                }`}
                title={item.label}
              >
                <span className="font-mono text-xs shrink-0 w-6 text-center">
                  {item.icon}
                </span>
                {sidebarOpen && (
                  <span className="truncate animate-slide-in-left">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-kvt-border space-y-3">
        {/* Privacy Badge */}
        {sidebarOpen && (
          <div className="flex items-center gap-2">
            <span className={privacyColors[privacyMode] || "kvt-badge-green"}>
              {privacyMode}
            </span>
            <span className="text-xs text-kvt-text-muted">mode</span>
          </div>
        )}

        {/* User */}
        {user && sidebarOpen && (
          <div className="flex items-center gap-2 text-sm">
            {user.avatar_url && (
              <img
                src={user.avatar_url}
                alt={user.login}
                className="w-6 h-6 rounded-full"
              />
            )}
            <span className="text-kvt-text-dim truncate">@{user.login}</span>
          </div>
        )}
      </div>
    </aside>
  );
}
