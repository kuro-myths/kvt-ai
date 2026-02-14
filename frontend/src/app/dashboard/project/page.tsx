"use client";

import { useState } from "react";
import { createProject } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const PROJECT_TYPES = [
  {
    id: "laravel",
    icon: "[L]",
    name: "Laravel",
    desc: "Full Laravel app with auth, API, admin panel",
    color: "border-kvt-red",
  },
  {
    id: "nextjs",
    icon: "[N]",
    name: "Next.js",
    desc: "Next.js + TailwindCSS, dark theme, API routes",
    color: "border-kvt-blue",
  },
  {
    id: "fullstack",
    icon: "[F]",
    name: "Fullstack",
    desc: "Next.js frontend + FastAPI backend + Docker",
    color: "border-kvt-accent",
  },
  {
    id: "vtuber",
    icon: "[V]",
    name: "VTuber Concept",
    desc: "Character concept, design spec, rigging guide",
    color: "border-kvt-yellow",
  },
  {
    id: "ai_saas",
    icon: "[S]",
    name: "AI SaaS Starter",
    desc: "SaaS boilerplate with AI, auth, billing",
    color: "border-kvt-green",
  },
];

export default function ProjectPage() {
  const { activeProvider } = useAppStore();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async () => {
    if (!selectedType || !projectName.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await createProject({
        name: projectName,
        project_type: selectedType,
        description: description || undefined,
        provider: activeProvider,
      });
      setResult(res as Record<string, unknown>);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to create project"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-kvt-text">// new project</h1>
        <p className="text-kvt-text-dim text-sm">
          Pilih template, beri nama, dan AI akan generate structure + README.
        </p>
      </div>

      {/* Project Types */}
      <div>
        <h2 className="text-sm font-mono text-kvt-text-muted mb-3">
          // pilih template
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROJECT_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`kvt-card p-5 text-left border-l-4 ${
                type.color
              } transition-all ${
                selectedType === type.id
                  ? "ring-1 ring-kvt-accent bg-kvt-accent/5"
                  : "hover:bg-kvt-card/80"
              }`}
            >
              <div className="font-mono text-lg text-kvt-accent mb-2">
                {type.icon}
              </div>
              <div className="font-semibold text-kvt-text mb-1">
                {type.name}
              </div>
              <div className="text-xs text-kvt-text-dim">{type.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Project Details */}
      {selectedType && (
        <div className="space-y-4 animate-slide-up">
          <h2 className="text-sm font-mono text-kvt-text-muted">
            // detail project
          </h2>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Nama project (contoh: my-awesome-app)"
            className="kvt-input"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi project (opsional)"
            className="kvt-input min-h-[80px] resize-none"
            rows={3}
          />
          <div className="flex items-center gap-4">
            <button
              onClick={handleCreate}
              disabled={loading || !projectName.trim()}
              className={`kvt-btn-primary ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "generating..." : "// create project >>"}
            </button>
            <span className="text-xs text-kvt-text-muted font-mono">
              provider: {activeProvider}
            </span>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="kvt-card p-4 border-l-4 border-kvt-red">
          <div className="text-sm text-kvt-red font-mono">// error</div>
          <div className="text-sm text-kvt-text-dim mt-1">{error}</div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-4 animate-slide-up">
          <h2 className="text-sm font-mono text-kvt-text-muted">
            // project generated
          </h2>
          <div className="kvt-card p-6">
            <pre className="text-sm text-kvt-text-dim overflow-x-auto whitespace-pre-wrap font-mono">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
