"use client";

import Link from "next/link";

const QUICK_ACTIONS = [
  {
    icon: ">>",
    title: "New Chat",
    desc: "Mulai percakapan baru dengan AI",
    href: "/dashboard/chat",
    color: "border-kvt-accent hover:bg-kvt-accent/5",
  },
  {
    icon: "[+]",
    title: "New Project",
    desc: "Generate project Laravel, Next.js, atau lainnya",
    href: "/dashboard/project",
    color: "border-kvt-green hover:bg-kvt-green/5",
  },
  {
    icon: "~>",
    title: "Workflow Builder",
    desc: "Buat automation pipeline drag-and-drop",
    href: "/dashboard/workflow",
    color: "border-kvt-accent hover:bg-kvt-accent/5",
  },
  {
    icon: "[W]",
    title: "Workspace",
    desc: "Canvas visual untuk design UI/layout",
    href: "/dashboard/workspace",
    color: "border-kvt-blue hover:bg-kvt-blue/5",
  },
  {
    icon: "</>",
    title: "Terminal + Editor",
    desc: "Code editor dan terminal terintegrasi AI",
    href: "/dashboard/terminal",
    color: "border-kvt-green hover:bg-kvt-green/5",
  },
  {
    icon: "[R]",
    title: "Reports",
    desc: "Generate report, docs, dashboard analytics",
    href: "/dashboard/reports",
    color: "border-kvt-yellow hover:bg-kvt-yellow/5",
  },
  {
    icon: "[=]",
    title: "File Manager",
    desc: "Kelola file project dengan bantuan AI",
    href: "/dashboard/files",
    color: "border-kvt-blue hover:bg-kvt-blue/5",
  },
  {
    icon: "{G}",
    title: "GitHub Repos",
    desc: "Lihat dan kelola repository GitHub",
    href: "/dashboard/github",
    color: "border-kvt-yellow hover:bg-kvt-yellow/5",
  },
];

const STATS = [
  { label: "Chats", value: "0", sub: "sessions" },
  { label: "Projects", value: "0", sub: "created" },
  { label: "Provider", value: "Demo", sub: "active" },
  { label: "Privacy", value: "Local", sub: "mode" },
];

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-kvt-text mb-1">
          // dashboard
        </h1>
        <p className="text-kvt-text-dim">
          Welcome to KVT-AI. Pick an action to get started.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STATS.map((stat, i) => (
          <div key={i} className="kvt-card p-4">
            <div className="text-2xl font-bold text-kvt-text">{stat.value}</div>
            <div className="text-sm text-kvt-text-dim">
              {stat.label}{" "}
              <span className="text-kvt-text-muted">({stat.sub})</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-kvt-text mb-4">
          // quick actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QUICK_ACTIONS.map((action, i) => (
            <Link
              key={i}
              href={action.href}
              className={`kvt-card p-6 border-l-4 ${action.color} transition-all duration-200 group`}
            >
              <div className="flex items-start gap-4">
                <span className="text-xl font-mono text-kvt-accent group-hover:scale-110 transition-transform">
                  {action.icon}
                </span>
                <div>
                  <h3 className="font-semibold text-kvt-text mb-1">
                    {action.title}
                  </h3>
                  <p className="text-sm text-kvt-text-dim">{action.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* AI Providers Status */}
      <div>
        <h2 className="text-lg font-semibold text-kvt-text mb-4">
          // ai providers
        </h2>
        <div className="kvt-card p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-kvt-bg">
              <span className="w-2 h-2 rounded-full bg-kvt-green animate-pulse"></span>
              <div>
                <div className="text-sm font-semibold text-kvt-text">
                  KVT-AI Demo
                </div>
                <div className="text-xs text-kvt-text-muted">
                  Built-in -- Always available
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-kvt-bg">
              <span className="w-2 h-2 rounded-full bg-kvt-text-muted"></span>
              <div>
                <div className="text-sm font-semibold text-kvt-text">
                  Ollama (Local)
                </div>
                <div className="text-xs text-kvt-text-muted">
                  Free -- 100% private
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-kvt-bg">
              <span className="w-2 h-2 rounded-full bg-kvt-text-muted"></span>
              <div>
                <div className="text-sm font-semibold text-kvt-text">
                  GitHub Copilot
                </div>
                <div className="text-xs text-kvt-text-muted">
                  Requires token
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-kvt-bg">
              <span className="w-2 h-2 rounded-full bg-kvt-text-muted"></span>
              <div>
                <div className="text-sm font-semibold text-kvt-text">
                  External APIs
                </div>
                <div className="text-xs text-kvt-text-muted">
                  Claude / OpenAI / Gemini
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
