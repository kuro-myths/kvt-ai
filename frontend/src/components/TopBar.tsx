"use client";

import { useAppStore } from "@/lib/store";

export default function TopBar() {
  const {
    activeProvider,
    setActiveProvider,
    privacyMode,
    setPrivacyMode,
    user,
  } = useAppStore();

  const providers = [
    { id: "demo", label: "KVT-AI Demo (Built-in)" },
    { id: "ollama", label: "Ollama (Local)" },
    { id: "github_copilot", label: "GitHub Copilot" },
    { id: "openai", label: "OpenAI" },
    { id: "anthropic", label: "Claude" },
    { id: "gemini", label: "Gemini" },
  ];

  const privacyModes = [
    { id: "local", label: "Local", color: "text-kvt-green" },
    { id: "github", label: "GitHub", color: "text-kvt-yellow" },
    { id: "external", label: "External", color: "text-kvt-blue" },
    { id: "strict", label: "Strict", color: "text-kvt-red" },
  ];

  return (
    <header className="h-14 bg-kvt-surface border-b border-kvt-border flex items-center justify-between px-6">
      {/* Left - Model Selector */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-kvt-text-muted font-mono">
            model:
          </span>
          <select
            value={activeProvider}
            onChange={(e) => setActiveProvider(e.target.value)}
            className="bg-kvt-card border border-kvt-border rounded-md px-3 py-1.5 text-sm text-kvt-text focus:outline-none focus:border-kvt-accent cursor-pointer"
          >
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right - Privacy + User */}
      <div className="flex items-center gap-4">
        {/* Privacy Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-kvt-text-muted font-mono">
            privacy:
          </span>
          <div className="flex rounded-md border border-kvt-border overflow-hidden">
            {privacyModes.map((mode) => (
              <button
                key={mode.id}
                onClick={() =>
                  setPrivacyMode(
                    mode.id as "local" | "github" | "external" | "strict"
                  )
                }
                className={`px-3 py-1.5 text-xs transition-all ${
                  privacyMode === mode.id
                    ? `bg-kvt-card ${mode.color} font-semibold`
                    : "text-kvt-text-muted hover:text-kvt-text-dim"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* User */}
        {user ? (
          <div className="flex items-center gap-2 text-sm text-kvt-text-dim">
            <span>@{user.login}</span>
          </div>
        ) : (
          <span className="text-xs text-kvt-text-muted font-mono">
            // not logged in
          </span>
        )}
      </div>
    </header>
  );
}
