"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { sendMessage } from "@/lib/api";

export default function CodePage() {
  const { activeProvider, privacyMode } = useAppStore();
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [action, setAction] = useState("analyze");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const ACTIONS = [
    { id: "analyze", label: "Analyze" },
    { id: "refactor", label: "Refactor" },
    { id: "explain", label: "Explain" },
    { id: "fix_bugs", label: "Fix Bugs" },
    { id: "add_tests", label: "Add Tests" },
    { id: "optimize", label: "Optimize" },
  ];

  const LANGUAGES = [
    "python",
    "javascript",
    "typescript",
    "php",
    "java",
    "go",
    "rust",
    "cpp",
  ];

  const handleSubmit = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setResult("");

    try {
      const response = (await sendMessage({
        messages: [
          {
            role: "system",
            content: `You are a code ${action} expert for ${language}. ${
              action === "analyze"
                ? "Analyze the code and provide insights."
                : action === "refactor"
                ? "Refactor the code for better readability and performance."
                : action === "explain"
                ? "Explain the code step by step."
                : action === "fix_bugs"
                ? "Find and fix bugs in the code."
                : action === "add_tests"
                ? "Write unit tests for the code."
                : "Optimize the code for performance."
            }`,
          },
          {
            role: "user",
            content: `\`\`\`${language}\n${code}\n\`\`\``,
          },
        ],
        provider: activeProvider,
        privacy_mode: privacyMode,
      })) as { content: string };

      setResult(response.content);
    } catch (err: unknown) {
      setResult(
        `// error: ${err instanceof Error ? err.message : "Unknown error"}\n// pastikan backend running`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-kvt-text">// code ai</h1>
        <p className="text-kvt-text-dim text-sm">
          Paste code, pilih action, AI proses sesuai kebutuhan.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-kvt-text-muted font-mono">lang:</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-kvt-card border border-kvt-border rounded-md px-3 py-1.5 text-sm text-kvt-text focus:outline-none focus:border-kvt-accent"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="flex rounded-md border border-kvt-border overflow-hidden">
          {ACTIONS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAction(a.id)}
              className={`px-3 py-1.5 text-xs transition-all ${
                action === a.id
                  ? "bg-kvt-accent text-white"
                  : "text-kvt-text-muted hover:text-kvt-text bg-kvt-card"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs text-kvt-text-muted font-mono">// input</div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={`Paste your ${language} code here...`}
            className="kvt-input font-mono text-sm min-h-[400px] resize-none"
          />
        </div>
        <div className="space-y-2">
          <div className="text-xs text-kvt-text-muted font-mono">
            // output
          </div>
          <div className="kvt-card p-4 font-mono text-sm min-h-[400px] overflow-auto whitespace-pre-wrap">
            {loading ? (
              <span className="text-kvt-accent animate-glow-pulse">
                processing...
              </span>
            ) : result ? (
              <span className="text-kvt-text-dim">{result}</span>
            ) : (
              <span className="text-kvt-text-muted">
                {"// result will appear here"}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || !code.trim()}
        className={`kvt-btn-primary ${
          loading ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {loading ? "processing..." : `// ${action} code >>`}
      </button>
    </div>
  );
}
