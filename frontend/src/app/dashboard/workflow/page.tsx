"use client";

import { useState, useCallback, useRef, useEffect } from "react";

// ---- Types ----
type NodeType =
  | "ai_chat"
  | "ai_code"
  | "ai_image"
  | "github_push"
  | "github_pull"
  | "file_create"
  | "file_read"
  | "http_request"
  | "transform"
  | "condition"
  | "output"
  | "trigger";

type WorkflowNode = {
  id: string;
  type: NodeType;
  label: string;
  x: number;
  y: number;
  config: Record<string, string>;
  outputs: string[];
};

type Connection = {
  id: string;
  from: string;
  to: string;
};

const NODE_TEMPLATES: { type: NodeType; label: string; color: string; icon: string }[] = [
  { type: "trigger", label: "Trigger", color: "#00d2a0", icon: "[>]" },
  { type: "ai_chat", label: "AI Chat", color: "#6c5ce7", icon: ">>" },
  { type: "ai_code", label: "AI Code", color: "#0984e3", icon: "</>" },
  { type: "ai_image", label: "AI Image", color: "#e17055", icon: "[I]" },
  { type: "github_push", label: "GitHub Push", color: "#ffc312", icon: "{G}" },
  { type: "github_pull", label: "GitHub Pull", color: "#ffc312", icon: "{g}" },
  { type: "file_create", label: "File Create", color: "#00d2a0", icon: "[+]" },
  { type: "file_read", label: "File Read", color: "#00d2a0", icon: "[R]" },
  { type: "http_request", label: "HTTP Request", color: "#fd79a8", icon: "[@]" },
  { type: "transform", label: "Transform", color: "#a29bfe", icon: "[T]" },
  { type: "condition", label: "Condition", color: "#fdcb6e", icon: "[?]" },
  { type: "output", label: "Output", color: "#55efc4", icon: "[O]" },
];

export default function WorkflowPage() {
  const [nodes, setNodes] = useState<WorkflowNode[]>([
    { id: "node-1", type: "trigger", label: "Start", x: 100, y: 200, config: {}, outputs: ["node-2"] },
    { id: "node-2", type: "ai_chat", label: "AI Process", x: 400, y: 200, config: { prompt: "" }, outputs: ["node-3"] },
    { id: "node-3", type: "output", label: "Result", x: 700, y: 200, config: {}, outputs: [] },
  ]);
  const [connections, setConnections] = useState<Connection[]>([
    { id: "conn-1", from: "node-1", to: "node-2" },
    { id: "conn-2", from: "node-2", to: "node-3" },
  ]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [running, setRunning] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);

  const addNode = (type: NodeType) => {
    const template = NODE_TEMPLATES.find((t) => t.type === type);
    if (!template) return;
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type,
      label: template.label,
      x: 200 + Math.random() * 300,
      y: 100 + Math.random() * 300,
      config: {},
      outputs: [],
    };
    setNodes((prev) => [...prev, newNode]);
  };

  const deleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setConnections((prev) => prev.filter((c) => c.from !== id && c.to !== id));
    if (selectedNode === id) setSelectedNode(null);
  };

  const handleMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const node = nodes.find((n) => n.id === id);
    if (!node) return;
    setDragging(id);
    setSelectedNode(id);
    setDragOffset({ x: e.clientX - node.x, y: e.clientY - node.y });
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging) return;
      setNodes((prev) =>
        prev.map((n) =>
          n.id === dragging
            ? { ...n, x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y }
            : n
        )
      );
    },
    [dragging, dragOffset]
  );

  const handleMouseUp = () => setDragging(null);

  const runWorkflow = async () => {
    setRunning(true);
    setLogs([]);
    for (const node of nodes) {
      setActiveNodeId(node.id);
      setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Running: ${node.label} (${node.type})`]);
      await new Promise((r) => setTimeout(r, 800));
      setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Done: ${node.label}`]);
    }
    setActiveNodeId(null);
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Workflow complete!`]);
    setRunning(false);
  };

  const selectedNodeData = nodes.find((n) => n.id === selectedNode);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-kvt-text">// workflow builder</h1>
          <p className="text-kvt-text-dim text-sm">
            Drag & drop nodes. Connect AI, GitHub, Files. Run otomatis.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={runWorkflow}
            disabled={running}
            className={`kvt-btn-primary text-sm ${running ? "opacity-50" : ""}`}
          >
            {running ? "running..." : "// run workflow >>"}
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden">
        {/* Node Palette */}
        <div className="w-48 shrink-0 space-y-2 overflow-y-auto">
          <div className="text-xs text-kvt-text-muted font-mono mb-2">// nodes</div>
          {NODE_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.type}
              onClick={() => addNode(tmpl.type)}
              className="w-full kvt-card p-3 text-left hover:border-kvt-accent/30 transition-all group"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs" style={{ color: tmpl.color }}>
                  {tmpl.icon}
                </span>
                <span className="text-xs text-kvt-text group-hover:text-kvt-accent transition-colors">
                  {tmpl.label}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Canvas */}
        <div
          ref={canvasRef}
          className="flex-1 bg-kvt-bg rounded-xl border border-kvt-border relative overflow-hidden cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={() => setSelectedNode(null)}
        >
          {/* Grid Pattern */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1a1a2e" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          {/* Connections */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {connections.map((conn) => {
              const fromNode = nodes.find((n) => n.id === conn.from);
              const toNode = nodes.find((n) => n.id === conn.to);
              if (!fromNode || !toNode) return null;
              const x1 = fromNode.x + 140;
              const y1 = fromNode.y + 30;
              const x2 = toNode.x;
              const y2 = toNode.y + 30;
              const cx = (x1 + x2) / 2;
              return (
                <g key={conn.id}>
                  <path
                    d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    stroke={activeNodeId === conn.from ? "#6c5ce7" : "#2a2a3e"}
                    strokeWidth="2"
                    strokeDasharray={activeNodeId === conn.from ? "5,5" : "none"}
                  />
                  <circle cx={x2} cy={y2} r="4" fill={activeNodeId === conn.to ? "#6c5ce7" : "#2a2a3e"} />
                </g>
              );
            })}
          </svg>

          {/* Nodes */}
          {nodes.map((node) => {
            const tmpl = NODE_TEMPLATES.find((t) => t.type === node.type);
            const isActive = activeNodeId === node.id;
            const isSelected = selectedNode === node.id;
            return (
              <div
                key={node.id}
                className={`absolute w-[140px] kvt-card p-3 cursor-grab active:cursor-grabbing transition-shadow ${
                  isActive ? "kvt-glow-strong border-kvt-accent" : ""
                } ${isSelected ? "border-kvt-accent" : ""}`}
                style={{ left: node.x, top: node.y }}
                onMouseDown={(e) => handleMouseDown(node.id, e)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNode(node.id);
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs" style={{ color: tmpl?.color }}>
                    {tmpl?.icon}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNode(node.id);
                    }}
                    className="text-kvt-text-muted hover:text-kvt-red text-xs"
                  >
                    x
                  </button>
                </div>
                <div className="text-xs font-semibold text-kvt-text truncate">
                  {node.label}
                </div>
                {isActive && (
                  <div className="mt-1 text-[10px] text-kvt-accent animate-glow-pulse font-mono">
                    running...
                  </div>
                )}
                {/* Connection port */}
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-kvt-border border-2 border-kvt-card hover:bg-kvt-accent transition-colors" />
                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-kvt-border border-2 border-kvt-card hover:bg-kvt-accent transition-colors" />
              </div>
            );
          })}
        </div>

        {/* Properties Panel */}
        <div className="w-64 shrink-0 space-y-4 overflow-y-auto">
          <div className="text-xs text-kvt-text-muted font-mono">// properties</div>
          {selectedNodeData ? (
            <div className="kvt-card p-4 space-y-3">
              <div>
                <label className="text-xs text-kvt-text-muted font-mono block mb-1">
                  label
                </label>
                <input
                  type="text"
                  value={selectedNodeData.label}
                  onChange={(e) =>
                    setNodes((prev) =>
                      prev.map((n) =>
                        n.id === selectedNode ? { ...n, label: e.target.value } : n
                      )
                    )
                  }
                  className="kvt-input text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-kvt-text-muted font-mono block mb-1">
                  type
                </label>
                <div className="text-sm text-kvt-text font-mono kvt-card p-2">
                  {selectedNodeData.type}
                </div>
              </div>
              <div>
                <label className="text-xs text-kvt-text-muted font-mono block mb-1">
                  connect_to
                </label>
                <select
                  className="kvt-input text-sm"
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const newConn: Connection = {
                      id: `conn-${Date.now()}`,
                      from: selectedNodeData.id,
                      to: e.target.value,
                    };
                    setConnections((prev) => [...prev, newConn]);
                  }}
                  value=""
                >
                  <option value="">-- select node --</option>
                  {nodes
                    .filter((n) => n.id !== selectedNode)
                    .map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                </select>
              </div>
              <button
                onClick={() => deleteNode(selectedNodeData.id)}
                className="w-full text-xs text-kvt-red hover:bg-kvt-red/10 kvt-card p-2 transition-all"
              >
                [delete node]
              </button>
            </div>
          ) : (
            <div className="kvt-card p-4 text-xs text-kvt-text-muted">
              // click a node to edit properties
            </div>
          )}

          {/* Execution Log */}
          <div className="text-xs text-kvt-text-muted font-mono">// execution log</div>
          <div className="kvt-card p-3 max-h-60 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="text-xs text-kvt-text-muted">// no logs yet</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="text-[11px] text-kvt-text-dim font-mono py-0.5">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
