"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { sendMessage } from "@/lib/api";

export default function ImagePage() {
  const { activeProvider, privacyMode } = useAppStore();
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [style, setStyle] = useState("realistic");

  const STYLES = [
    "realistic",
    "anime",
    "pixel-art",
    "watercolor",
    "3d-render",
    "sketch",
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult("");

    try {
      const response = (await sendMessage({
        messages: [
          {
            role: "system",
            content:
              "You are an image prompt engineer. Generate a detailed, optimized image generation prompt based on the user's description. Include composition, lighting, colors, style details. Output ONLY the optimized prompt.",
          },
          {
            role: "user",
            content: `Style: ${style}\nDescription: ${prompt}`,
          },
        ],
        provider: activeProvider,
        privacy_mode: privacyMode,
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
        <h1 className="text-2xl font-bold text-kvt-text">// image ai</h1>
        <p className="text-kvt-text-dim text-sm">
          Generate optimized image prompts. Describe what you want.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STYLES.map((s) => (
          <button
            key={s}
            onClick={() => setStyle(s)}
            className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${
              style === s
                ? "bg-kvt-accent text-white border-kvt-accent"
                : "border-kvt-border text-kvt-text-dim hover:border-kvt-accent/30"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Describe the image you want to create..."
        className="kvt-input min-h-[120px] resize-none"
        rows={4}
      />

      <button
        onClick={handleGenerate}
        disabled={loading || !prompt.trim()}
        className={`kvt-btn-primary ${
          loading ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {loading ? "generating..." : "// generate prompt >>"}
      </button>

      {result && (
        <div className="kvt-card p-6 animate-slide-up">
          <div className="text-xs text-kvt-text-muted font-mono mb-2">
            // optimized prompt
          </div>
          <div className="text-sm text-kvt-text whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
