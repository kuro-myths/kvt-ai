"use client";

import { useState, useRef, useEffect } from "react";

type TermFile = {
  name: string;
  path: string;
  content: string;
  language: string;
};

type TermLine = {
  type: "input" | "output" | "error" | "system";
  text: string;
};

const DEMO_FILES: TermFile[] = [
  {
    name: "main.py",
    path: "/project/main.py",
    content: `from fastapi import FastAPI\nfrom routes import chat, github, project\n\napp = FastAPI(title="KVT-AI")\n\napp.include_router(chat.router)\napp.include_router(github.router)\napp.include_router(project.router)\n\n@app.get("/")\nasync def root():\n    return {"status": "online", "engine": "kvt-ai"}`,
    language: "python",
  },
  {
    name: "index.tsx",
    path: "/project/index.tsx",
    content: `export default function Home() {\n  return (\n    <div className="min-h-screen bg-black">\n      <h1 className="text-4xl font-bold text-purple-500">\n        [KVT]-AI\n      </h1>\n      <p className="text-gray-400">\n        Build Anything with AI\n      </p>\n    </div>\n  );\n}`,
    language: "tsx",
  },
  {
    name: "config.json",
    path: "/project/config.json",
    content: `{\n  "name": "kvt-ai",\n  "version": "1.0.0",\n  "providers": [\n    "ollama",\n    "openai",\n    "anthropic",\n    "github-copilot"\n  ],\n  "privacy": "full"\n}`,
    language: "json",
  },
];

const FILESYSTEM: Record<string, string[]> = {
  "/project": ["main.py", "index.tsx", "config.json", "routes/", "components/", "README.md"],
  "/project/routes": ["chat.py", "github.py", "project.py"],
  "/project/components": ["Sidebar.tsx", "TopBar.tsx", "ChatWindow.tsx"],
};

export default function TerminalPage() {
  const [activeFile, setActiveFile] = useState<TermFile>(DEMO_FILES[0]);
  const [files] = useState<TermFile[]>(DEMO_FILES);
  const [terminalLines, setTerminalLines] = useState<TermLine[]>([
    { type: "system", text: "[KVT-AI Terminal v1.0]" },
    { type: "system", text: "Type 'help' for available commands" },
    { type: "output", text: "" },
  ]);
  const [input, setInput] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState("");
  const termRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const [editorContent, setEditorContent] = useState(DEMO_FILES[0].content);
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeTab, setActiveTab] = useState<"editor" | "terminal">("editor");

  useEffect(() => {
    if (termRef.current) {
      termRef.current.scrollTop = termRef.current.scrollHeight;
    }
  }, [terminalLines]);

  const handleCommand = (cmd: string) => {
    const lines: TermLine[] = [{ type: "input", text: `$ ${cmd}` }];

    const parts = cmd.trim().split(/\s+/);
    const command = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    switch (command) {
      case "help":
        lines.push(
          { type: "output", text: "Available commands:" },
          { type: "output", text: "  ls [dir]          - List directory contents" },
          { type: "output", text: "  cat <file>        - Show file contents" },
          { type: "output", text: "  echo <text>       - Print text" },
          { type: "output", text: "  pwd               - Print working directory" },
          { type: "output", text: "  clear             - Clear terminal" },
          { type: "output", text: "  ai <prompt>       - Ask AI for help" },
          { type: "output", text: "  ai-fix            - AI auto-fix current file" },
          { type: "output", text: "  ai-explain        - AI explain current file" },
          { type: "output", text: "  run <file>        - Simulate running file" },
          { type: "output", text: "  git status        - Show git status" },
          { type: "output", text: "  git log           - Show git log" }
        );
        break;

      case "ls":
        const dir = args[0] || "/project";
        const entries = FILESYSTEM[dir];
        if (entries) {
          entries.forEach((e) =>
            lines.push({
              type: "output",
              text: e.endsWith("/") ? `  [dir]  ${e}` : `  [file] ${e}`,
            })
          );
        } else {
          lines.push({ type: "error", text: `ls: no such directory: ${dir}` });
        }
        break;

      case "cat":
        const file = files.find((f) => f.name === args[0] || f.path === args[0]);
        if (file) {
          file.content.split("\n").forEach((l) => lines.push({ type: "output", text: l }));
        } else {
          lines.push({ type: "error", text: `cat: no such file: ${args[0]}` });
        }
        break;

      case "echo":
        lines.push({ type: "output", text: args.join(" ") });
        break;

      case "pwd":
        lines.push({ type: "output", text: "/project" });
        break;

      case "clear":
        setTerminalLines([]);
        return;

      case "ai":
        if (!args.length) {
          lines.push({ type: "error", text: "Usage: ai <your prompt>" });
        } else {
          lines.push(
            { type: "system", text: "[AI Processing...]" },
            {
              type: "output",
              text: `// AI Response for: "${args.join(" ")}"`,
            },
            {
              type: "output",
              text: "Based on your code, I suggest reviewing the current file structure.",
            },
            {
              type: "output",
              text: "Consider adding error handling and input validation.",
            },
            { type: "system", text: "[AI Complete - Connect backend for live responses]" }
          );
        }
        break;

      case "ai-fix":
        lines.push(
          { type: "system", text: `[AI Analyzing: ${activeFile.name}]` },
          { type: "output", text: "// Scanning for issues..." },
          { type: "output", text: "// Found 0 critical, 1 suggestion" },
          { type: "output", text: ">> Add type annotations for better safety" },
          { type: "system", text: "[Connect backend for real AI analysis]" }
        );
        break;

      case "ai-explain":
        lines.push(
          { type: "system", text: `[AI Explaining: ${activeFile.name}]` },
          { type: "output", text: `// Language: ${activeFile.language}` },
          { type: "output", text: `// Lines: ${activeFile.content.split("\n").length}` },
          {
            type: "output",
            text:
              activeFile.language === "python"
                ? "// This is a FastAPI application entry point with route registration."
                : activeFile.language === "tsx"
                ? "// This is a React component rendering the home page."
                : "// This is a JSON configuration file for the KVT-AI project.",
          },
          { type: "system", text: "[Connect backend for detailed AI explanation]" }
        );
        break;

      case "run":
        const runFile = args[0] || activeFile.name;
        lines.push(
          { type: "system", text: `[Running: ${runFile}]` },
          { type: "output", text: ">> Process started..." },
          { type: "output", text: `>> ${runFile} executed successfully` },
          { type: "output", text: ">> Output: {status: 'ok'}" },
          { type: "system", text: "[Process exited with code 0]" }
        );
        break;

      case "git":
        if (args[0] === "status") {
          lines.push(
            { type: "output", text: "On branch main" },
            { type: "output", text: "Changes not staged for commit:" },
            { type: "output", text: "  modified:   main.py" },
            { type: "output", text: "  modified:   index.tsx" }
          );
        } else if (args[0] === "log") {
          lines.push(
            { type: "output", text: "abc1234 - feat: add AI providers (2 min ago)" },
            { type: "output", text: "def5678 - init: project setup (5 min ago)" },
            { type: "output", text: "ghi9012 - Initial commit (10 min ago)" }
          );
        } else {
          lines.push({ type: "error", text: `git: unknown subcommand '${args[0]}'` });
        }
        break;

      default:
        lines.push({ type: "error", text: `command not found: ${command}` });
    }

    setTerminalLines((prev) => [...prev, ...lines]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (input.trim()) {
        handleCommand(input);
        setInput("");
      }
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const cmds = ["help", "ls", "cat", "echo", "pwd", "clear", "ai", "ai-fix", "ai-explain", "run", "git"];
      const match = cmds.find((c) => c.startsWith(input));
      if (match) setInput(match);
    }
  };

  const getLineNumbers = (content: string) => {
    return content.split("\n").map((_, i) => i + 1);
  };

  const analyzeCode = () => {
    setAiSuggestion(
      `// AI Analysis of ${activeFile.name}\n// Structure looks good.\n// Suggestion: Add error handling for edge cases.\n// Security: Consider input validation.`
    );
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-xl font-bold text-kvt-text">&lt;/&gt; terminal + editor</h1>
          <p className="text-kvt-text-dim text-xs">
            Write code, run commands, get AI suggestions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowSidebar(!showSidebar)} className="kvt-btn-ghost text-xs px-3 py-1.5">
            {showSidebar ? "[-] hide files" : "[+] show files"}
          </button>
          <button onClick={analyzeCode} className="kvt-btn text-xs px-3 py-1.5">
            [ai] analyze
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-3 overflow-hidden">
        {/* File Explorer */}
        {showSidebar && (
          <div className="w-48 shrink-0 kvt-card p-3 overflow-y-auto">
            <div className="text-[10px] text-kvt-text-muted font-mono mb-2">// files</div>
            {files.map((f) => (
              <button
                key={f.path}
                onClick={() => {
                  setActiveFile(f);
                  setEditorContent(f.content);
                  setAiSuggestion("");
                }}
                className={`w-full text-left text-xs px-2 py-1.5 rounded mb-0.5 transition-all ${
                  activeFile.path === f.path
                    ? "bg-kvt-accent/10 text-kvt-accent"
                    : "text-kvt-text-dim hover:bg-kvt-card-hover"
                }`}
              >
                {f.language === "python" ? "[py]" : f.language === "tsx" ? "[tsx]" : "[json]"}{" "}
                {f.name}
              </button>
            ))}
          </div>
        )}

        {/* Main Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-2">
            <button
              onClick={() => setActiveTab("editor")}
              className={`px-3 py-1 text-xs rounded-t transition-all ${
                activeTab === "editor"
                  ? "bg-kvt-card text-kvt-accent border-t border-x border-kvt-accent/30"
                  : "text-kvt-text-muted hover:text-kvt-text"
              }`}
            >
              {activeFile.name}
            </button>
            <button
              onClick={() => setActiveTab("terminal")}
              className={`px-3 py-1 text-xs rounded-t transition-all ${
                activeTab === "terminal"
                  ? "bg-kvt-card text-kvt-accent border-t border-x border-kvt-accent/30"
                  : "text-kvt-text-muted hover:text-kvt-text"
              }`}
            >
              terminal
            </button>
          </div>

          {activeTab === "editor" ? (
            <div className="flex-1 kvt-card flex overflow-hidden">
              {/* Line Numbers */}
              <div className="w-10 shrink-0 bg-kvt-bg/50 border-r border-kvt-border py-3 text-right pr-2">
                {getLineNumbers(editorContent).map((n) => (
                  <div key={n} className="text-[10px] text-kvt-text-muted leading-5 font-mono">
                    {n}
                  </div>
                ))}
              </div>
              {/* Editor */}
              <textarea
                ref={editorRef}
                value={editorContent}
                onChange={(e) => setEditorContent(e.target.value)}
                className="flex-1 bg-transparent text-kvt-text text-sm font-mono p-3 resize-none focus:outline-none leading-5"
                spellCheck={false}
              />
              {/* AI Suggestion Panel */}
              {aiSuggestion && (
                <div className="w-60 shrink-0 border-l border-kvt-border p-3 bg-kvt-bg/50 overflow-y-auto">
                  <div className="text-[10px] text-kvt-text-muted font-mono mb-2">// ai suggestion</div>
                  <pre className="text-xs text-kvt-green font-mono whitespace-pre-wrap">
                    {aiSuggestion}
                  </pre>
                  <button
                    onClick={() => setAiSuggestion("")}
                    className="mt-3 text-[10px] text-kvt-text-muted hover:text-kvt-text"
                  >
                    [dismiss]
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 kvt-card flex flex-col overflow-hidden">
              {/* Terminal Output */}
              <div ref={termRef} className="flex-1 overflow-y-auto p-3 font-mono text-sm">
                {terminalLines.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.type === "input"
                        ? "text-kvt-accent"
                        : line.type === "error"
                        ? "text-kvt-red"
                        : line.type === "system"
                        ? "text-kvt-text-muted"
                        : "text-kvt-text-dim"
                    }
                  >
                    {line.text}
                  </div>
                ))}
              </div>
              {/* Terminal Input */}
              <div className="border-t border-kvt-border flex items-center px-3 py-2">
                <span className="text-kvt-accent text-sm font-mono mr-2">$</span>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 bg-transparent text-kvt-text text-sm font-mono focus:outline-none"
                  placeholder="Type a command..."
                  autoFocus
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
