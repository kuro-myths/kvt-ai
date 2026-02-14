"use client";

import { useState } from "react";

type FSNode = {
  name: string;
  type: "file" | "folder";
  children?: FSNode[];
  size?: string;
  modified?: string;
  content?: string;
};

const INITIAL_FS: FSNode[] = [
  {
    name: "backend",
    type: "folder",
    children: [
      { name: "main.py", type: "file", size: "2.1 KB", modified: "2 min ago", content: 'from fastapi import FastAPI\n\napp = FastAPI(title="KVT-AI")\n\n@app.get("/")\nasync def root():\n    return {"status": "online"}' },
      {
        name: "routes",
        type: "folder",
        children: [
          { name: "chat.py", type: "file", size: "3.4 KB", modified: "5 min ago", content: "# Chat routes" },
          { name: "github.py", type: "file", size: "4.2 KB", modified: "5 min ago", content: "# GitHub routes" },
          { name: "project.py", type: "file", size: "5.1 KB", modified: "5 min ago", content: "# Project routes" },
        ],
      },
      {
        name: "providers",
        type: "folder",
        children: [
          { name: "manager.py", type: "file", size: "2.8 KB", modified: "10 min ago", content: "# Provider manager" },
          { name: "local_provider.py", type: "file", size: "1.9 KB", modified: "10 min ago", content: "# Ollama provider" },
          { name: "external_provider.py", type: "file", size: "3.2 KB", modified: "10 min ago", content: "# External providers" },
        ],
      },
      { name: "config.py", type: "file", size: "1.2 KB", modified: "1 hr ago", content: "# Config" },
      { name: "requirements.txt", type: "file", size: "0.4 KB", modified: "1 hr ago", content: "fastapi\nuvicorn\nsqlalchemy" },
    ],
  },
  {
    name: "frontend",
    type: "folder",
    children: [
      {
        name: "src",
        type: "folder",
        children: [
          {
            name: "app",
            type: "folder",
            children: [
              { name: "page.tsx", type: "file", size: "6.8 KB", modified: "15 min ago", content: "// Landing page" },
              { name: "layout.tsx", type: "file", size: "1.1 KB", modified: "1 hr ago", content: "// Root layout" },
              { name: "globals.css", type: "file", size: "2.3 KB", modified: "1 hr ago", content: "/* Global styles */" },
            ],
          },
          {
            name: "components",
            type: "folder",
            children: [
              { name: "Sidebar.tsx", type: "file", size: "3.2 KB", modified: "20 min ago", content: "// Sidebar" },
              { name: "TopBar.tsx", type: "file", size: "2.1 KB", modified: "30 min ago", content: "// TopBar" },
            ],
          },
        ],
      },
      { name: "package.json", type: "file", size: "1.8 KB", modified: "1 hr ago", content: '{\n  "name": "kvt-ai-frontend"\n}' },
      { name: "tailwind.config.ts", type: "file", size: "1.4 KB", modified: "1 hr ago", content: "// Tailwind config" },
    ],
  },
  { name: "docker-compose.yml", type: "file", size: "1.1 KB", modified: "1 hr ago", content: "# Docker compose" },
  { name: "README.md", type: "file", size: "4.2 KB", modified: "30 min ago", content: "# KVT-AI" },
  { name: ".gitignore", type: "file", size: "0.5 KB", modified: "1 hr ago", content: "node_modules\n__pycache__\n.env" },
  { name: ".env.example", type: "file", size: "0.8 KB", modified: "1 hr ago", content: "DATABASE_URL=\nREDIS_URL=" },
];

export default function FilesPage() {
  const [fs, setFs] = useState<FSNode[]>(INITIAL_FS);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["backend", "frontend"]));
  const [selectedFile, setSelectedFile] = useState<FSNode | null>(null);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [creating, setCreating] = useState<"file" | "folder" | null>(null);
  const [newName, setNewName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const toggleExpand = (name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  const getPathStr = (path: string[], name: string) => [...path, name].join("/");

  const selectFile = (node: FSNode, path: string[]) => {
    if (node.type === "file") {
      setSelectedFile(node);
      setCurrentPath(path);
    } else {
      toggleExpand(getPathStr(path, node.name));
    }
  };

  const handleCreate = () => {
    if (!newName.trim()) return;
    const newNode: FSNode = creating === "folder"
      ? { name: newName, type: "folder", children: [] }
      : { name: newName, type: "file", size: "0 KB", modified: "just now", content: "" };
    setFs((prev) => [...prev, newNode]);
    setCreating(null);
    setNewName("");
  };

  const handleAiAction = () => {
    if (!aiPrompt.trim()) return;
    setAiResult(
      `// AI Response for: "${aiPrompt}"\n\n` +
        (aiPrompt.toLowerCase().includes("create")
          ? "I'll create the requested files. Here's the structure:\n\n" +
            "  [new] src/utils/helpers.ts\n  [new] src/types/index.ts\n  [new] tests/helpers.test.ts\n\n" +
            "// Connect backend for actual file generation."
          : aiPrompt.toLowerCase().includes("explain")
          ? `File: ${selectedFile?.name || "none selected"}\n\n` +
            "This file contains application logic for the KVT-AI platform.\n" +
            "Key patterns: modular architecture, async operations"
          : aiPrompt.toLowerCase().includes("refactor")
          ? "Suggested refactoring:\n\n" +
            "1. Extract shared logic into utils/\n" +
            "2. Add TypeScript interfaces\n" +
            "3. Implement error boundaries"
          : "Based on your request, I recommend:\n\n" +
            "1. Review current file structure\n" +
            "2. Implement suggested changes\n" +
            "3. Run tests to verify\n\n" +
            "// Connect backend for live AI responses")
    );
    setAiPrompt("");
  };

  const filterNodes = (nodes: FSNode[], query: string): FSNode[] => {
    if (!query) return nodes;
    return nodes.reduce<FSNode[]>((acc, node) => {
      if (node.name.toLowerCase().includes(query.toLowerCase())) {
        acc.push(node);
      } else if (node.type === "folder" && node.children) {
        const filtered = filterNodes(node.children, query);
        if (filtered.length > 0) acc.push({ ...node, children: filtered });
      }
      return acc;
    }, []);
  };

  const renderTree = (nodes: FSNode[], path: string[] = [], depth = 0) => {
    const filtered = filterNodes(nodes, searchQuery);
    return filtered.map((node) => {
      const fullPath = getPathStr(path, node.name);
      const isExpanded = expanded.has(fullPath);
      const isSelected = selectedFile?.name === node.name;

      return (
        <div key={fullPath}>
          <button
            onClick={() => selectFile(node, path)}
            className={`w-full text-left flex items-center gap-1.5 px-2 py-1 text-xs rounded transition-all ${
              isSelected
                ? "bg-kvt-accent/10 text-kvt-accent"
                : "text-kvt-text-dim hover:bg-kvt-card-hover"
            }`}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
          >
            <span className="text-[10px] shrink-0 w-4">
              {node.type === "folder" ? (isExpanded ? "[-]" : "[+]") : ""}
            </span>
            <span className="text-kvt-text-muted text-[10px] shrink-0">
              {node.type === "folder" ? ">>" : node.name.endsWith(".py") ? "py" : node.name.endsWith(".tsx") || node.name.endsWith(".ts") ? "ts" : node.name.endsWith(".json") ? "{}" : ".."}
            </span>
            <span className="truncate">{node.name}</span>
            {node.size && <span className="ml-auto text-[9px] text-kvt-text-muted shrink-0">{node.size}</span>}
          </button>
          {node.type === "folder" && isExpanded && node.children && (
            <div>{renderTree(node.children, [...path, node.name], depth + 1)}</div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-xl font-bold text-kvt-text">[=] file manager</h1>
          <p className="text-kvt-text-dim text-xs">
            Browse, edit, and AI-manage your project files.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCreating("file")} className="kvt-btn-ghost text-xs px-3 py-1.5">
            [+] file
          </button>
          <button onClick={() => setCreating("folder")} className="kvt-btn-ghost text-xs px-3 py-1.5">
            [+] folder
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden">
        {/* File Tree */}
        <div className="w-56 shrink-0 flex flex-col overflow-hidden">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="search files..."
            className="kvt-input text-xs mb-2"
          />
          {creating && (
            <div className="flex gap-1 mb-2">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                placeholder={`new ${creating} name...`}
                className="kvt-input text-xs flex-1"
                autoFocus
              />
              <button onClick={handleCreate} className="kvt-btn text-xs px-2">ok</button>
              <button onClick={() => setCreating(null)} className="kvt-btn-ghost text-xs px-2">x</button>
            </div>
          )}
          <div className="flex-1 overflow-y-auto kvt-card p-1 space-y-0.5">
            {renderTree(fs)}
          </div>
        </div>

        {/* File Viewer / Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedFile ? (
            <>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs text-kvt-accent font-mono">
                  {[...currentPath, selectedFile.name].join("/")}
                </span>
                <span className="text-[10px] text-kvt-text-muted">{selectedFile.size}</span>
                <span className="text-[10px] text-kvt-text-muted">{selectedFile.modified}</span>
              </div>
              <div className="flex-1 kvt-card p-4 overflow-auto">
                <pre className="text-sm font-mono text-kvt-text whitespace-pre-wrap">
                  {selectedFile.content}
                </pre>
              </div>
            </>
          ) : (
            <div className="flex-1 kvt-card flex items-center justify-center">
              <div className="text-center text-kvt-text-muted text-sm">
                <div className="text-2xl mb-2">[=]</div>
                <div>Select a file to view</div>
              </div>
            </div>
          )}
        </div>

        {/* AI Assistant Panel */}
        <div className="w-64 shrink-0 flex flex-col overflow-hidden">
          <div className="text-xs text-kvt-text-muted font-mono mb-2">// ai file assistant</div>
          <div className="flex gap-1 mb-2">
            <input
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAiAction()}
              placeholder="Ask AI about files..."
              className="kvt-input text-xs flex-1"
            />
            <button onClick={handleAiAction} className="kvt-btn text-xs px-3">
              [ai]
            </button>
          </div>
          <div className="flex flex-wrap gap-1 mb-2">
            {["create files", "explain", "refactor", "find bugs"].map((q) => (
              <button
                key={q}
                onClick={() => setAiPrompt(q)}
                className="text-[10px] text-kvt-text-muted hover:text-kvt-accent px-2 py-0.5 rounded border border-kvt-border hover:border-kvt-accent/30 transition-all"
              >
                {q}
              </button>
            ))}
          </div>
          {aiResult ? (
            <div className="flex-1 kvt-card p-3 overflow-y-auto">
              <pre className="text-xs text-kvt-green font-mono whitespace-pre-wrap">{aiResult}</pre>
            </div>
          ) : (
            <div className="flex-1 kvt-card p-3 flex items-center justify-center">
              <div className="text-xs text-kvt-text-muted text-center">
                Ask AI to create, explain, or refactor files
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
