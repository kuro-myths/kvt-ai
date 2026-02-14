"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";

export default function SettingsPage() {
  const {
    privacyMode,
    setPrivacyMode,
    activeProvider,
    setActiveProvider,
    user,
    logout,
  } = useAppStore();

  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");
  const [ollamaModel, setOllamaModel] = useState("llama3");
  const [openaiKey, setOpenaiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [copilotToken, setCopilotToken] = useState("");

  const PRIVACY_MODES = [
    {
      id: "local" as const,
      label: "Local (Ollama)",
      color: "border-kvt-green",
      badge: "kvt-badge-green",
      desc: "100% private. Data tidak pernah keluar dari device.",
    },
    {
      id: "github" as const,
      label: "GitHub Copilot",
      color: "border-kvt-yellow",
      badge: "kvt-badge-yellow",
      desc: "Data diproses GitHub server. Tidak disimpan permanen.",
    },
    {
      id: "external" as const,
      label: "External API",
      color: "border-kvt-blue",
      badge: "kvt-badge-blue",
      desc: "Claude / OpenAI / Gemini. Stateless request only.",
    },
    {
      id: "strict" as const,
      label: "Strict Privacy",
      color: "border-kvt-red",
      badge: "kvt-badge-red",
      desc: "Tidak simpan apapun. Metadata minimal only.",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-kvt-text">// settings</h1>
        <p className="text-kvt-text-dim text-sm">
          Privacy mode, API keys, provider config.
        </p>
      </div>

      {/* Privacy Mode */}
      <div className="space-y-4">
        <h2 className="text-sm font-mono text-kvt-text-muted">
          // privacy mode
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PRIVACY_MODES.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setPrivacyMode(mode.id)}
              className={`kvt-card p-4 text-left border-l-4 ${
                mode.color
              } transition-all ${
                privacyMode === mode.id
                  ? "ring-1 ring-kvt-accent bg-kvt-accent/5"
                  : ""
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={mode.badge}>{mode.id}</span>
                <span className="text-sm font-semibold text-kvt-text">
                  {mode.label}
                </span>
              </div>
              <p className="text-xs text-kvt-text-dim">{mode.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Ollama Config */}
      <div className="space-y-4">
        <h2 className="text-sm font-mono text-kvt-text-muted">
          // ollama (local ai)
        </h2>
        <div className="kvt-card p-6 space-y-4">
          <div>
            <label className="text-xs text-kvt-text-muted font-mono block mb-1">
              base_url
            </label>
            <input
              type="text"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              className="kvt-input"
            />
          </div>
          <div>
            <label className="text-xs text-kvt-text-muted font-mono block mb-1">
              model
            </label>
            <input
              type="text"
              value={ollamaModel}
              onChange={(e) => setOllamaModel(e.target.value)}
              placeholder="llama3, codellama, mistral, etc."
              className="kvt-input"
            />
          </div>
        </div>
      </div>

      {/* API Keys */}
      <div className="space-y-4">
        <h2 className="text-sm font-mono text-kvt-text-muted">
          // api keys (optional)
        </h2>
        <div className="kvt-card p-6 space-y-4">
          <div>
            <label className="text-xs text-kvt-text-muted font-mono block mb-1">
              github_copilot_token
            </label>
            <input
              type="password"
              value={copilotToken}
              onChange={(e) => setCopilotToken(e.target.value)}
              placeholder="Free untuk student & OSS maintainer"
              className="kvt-input"
            />
          </div>
          <div>
            <label className="text-xs text-kvt-text-muted font-mono block mb-1">
              openai_api_key
            </label>
            <input
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="sk-..."
              className="kvt-input"
            />
          </div>
          <div>
            <label className="text-xs text-kvt-text-muted font-mono block mb-1">
              anthropic_api_key
            </label>
            <input
              type="password"
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
              placeholder="sk-ant-..."
              className="kvt-input"
            />
          </div>
          <div>
            <label className="text-xs text-kvt-text-muted font-mono block mb-1">
              gemini_api_key
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIza..."
              className="kvt-input"
            />
          </div>
          <div className="text-xs text-kvt-text-muted font-mono p-3 bg-kvt-bg rounded-lg">
            {"// api keys disimpan di browser session only"}
            <br />
            {"// tidak dikirim ke server KVT-AI"}
            <br />
            {"// hanya dipakai untuk request langsung ke provider"}
          </div>
        </div>
      </div>

      {/* Account */}
      <div className="space-y-4">
        <h2 className="text-sm font-mono text-kvt-text-muted">// account</h2>
        <div className="kvt-card p-6">
          {user ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {user.avatar_url && (
                  <img
                    src={user.avatar_url}
                    alt={user.login}
                    className="w-10 h-10 rounded-full"
                  />
                )}
                <div>
                  <div className="font-semibold text-kvt-text">
                    @{user.login}
                  </div>
                  <div className="text-xs text-kvt-text-dim">{user.email}</div>
                </div>
              </div>
              <button
                onClick={logout}
                className="text-xs text-kvt-red hover:text-kvt-red/80 font-mono"
              >
                [logout]
              </button>
            </div>
          ) : (
            <div className="text-sm text-kvt-text-muted">
              // not logged in -- connect via GitHub di sidebar
            </div>
          )}
        </div>
      </div>

      {/* App Info */}
      <div className="kvt-card p-6">
        <div className="text-xs font-mono text-kvt-text-muted space-y-1">
          <div>app: KVT-AI v1.0.0</div>
          <div>privacy: {privacyMode}</div>
          <div>provider: {activeProvider}</div>
          <div>license: MIT -- free & open source</div>
        </div>
      </div>
    </div>
  );
}
