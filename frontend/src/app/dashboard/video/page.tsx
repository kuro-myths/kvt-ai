"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { sendMessage } from "@/lib/api";

export default function VideoPage() {
  const { activeProvider, privacyMode } = useAppStore();
  const [topic, setTopic] = useState("");
  const [format, setFormat] = useState("youtube");
  const [duration, setDuration] = useState("10min");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const FORMATS = [
    { id: "youtube", label: "YouTube" },
    { id: "tiktok", label: "TikTok/Shorts" },
    { id: "podcast", label: "Podcast" },
    { id: "tutorial", label: "Tutorial" },
    { id: "documentary", label: "Documentary" },
  ];

  const DURATIONS = ["1min", "3min", "5min", "10min", "15min", "30min"];

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setResult("");

    try {
      const response = (await sendMessage({
        messages: [
          {
            role: "system",
            content: `You are a video script writer for ${format} format. Create a complete script including: hook, intro, main content with timestamps, transitions, CTAs, and outro. Format: ${format}. Target duration: ${duration}.`,
          },
          { role: "user", content: `Topic: ${topic}` },
        ],
        provider: activeProvider,
        privacy_mode: privacyMode,
        max_tokens: 4096,
      })) as { content: string };

      setResult(response.content);
    } catch (err: unknown) {
      setResult(
        `// error: ${err instanceof Error ? err.message : "Unknown"}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-kvt-text">// video ai</h1>
        <p className="text-kvt-text-dim text-sm">
          Generate video script, storyboard, voiceover text.
        </p>
      </div>

      <input
        type="text"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Video topic (e.g. How to build AI apps in 2026)"
        className="kvt-input"
      />

      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-kvt-text-muted font-mono">
            format:
          </span>
          <div className="flex rounded-md border border-kvt-border overflow-hidden">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFormat(f.id)}
                className={`px-3 py-1.5 text-xs transition-all ${
                  format === f.id
                    ? "bg-kvt-accent text-white"
                    : "text-kvt-text-muted hover:text-kvt-text bg-kvt-card"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-kvt-text-muted font-mono">
            duration:
          </span>
          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="bg-kvt-card border border-kvt-border rounded-md px-3 py-1.5 text-sm text-kvt-text focus:outline-none focus:border-kvt-accent"
          >
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading || !topic.trim()}
        className={`kvt-btn-primary ${
          loading ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {loading ? "generating..." : "// generate script >>"}
      </button>

      {result && (
        <div className="kvt-card p-6 animate-slide-up">
          <div className="text-xs text-kvt-text-muted font-mono mb-3">
            // {format} script -- {duration}
          </div>
          <div className="text-sm text-kvt-text whitespace-pre-wrap leading-relaxed">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
