"use client";

import { useState, useRef, useCallback } from "react";

type CanvasElement = {
  id: string;
  type: "text" | "rect" | "image" | "code" | "component" | "frame";
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  style: {
    bg: string;
    color: string;
    fontSize: number;
    borderRadius: number;
    border: string;
  };
};

const DEFAULT_ELEMENTS: CanvasElement[] = [
  {
    id: "el-1",
    type: "frame",
    x: 80,
    y: 80,
    width: 380,
    height: 500,
    content: "Desktop - 1440px",
    style: { bg: "#12121a", color: "#e8e8f0", fontSize: 12, borderRadius: 8, border: "1px solid #2a2a3e" },
  },
  {
    id: "el-2",
    type: "rect",
    x: 100,
    y: 120,
    width: 340,
    height: 60,
    content: "Header / Navbar",
    style: { bg: "#1a1a2e", color: "#6c5ce7", fontSize: 14, borderRadius: 8, border: "1px solid #2a2a3e" },
  },
  {
    id: "el-3",
    type: "text",
    x: 100,
    y: 200,
    width: 340,
    height: 100,
    content: "[KVT]-AI\nBuild Anything with AI",
    style: { bg: "transparent", color: "#e8e8f0", fontSize: 24, borderRadius: 0, border: "none" },
  },
  {
    id: "el-4",
    type: "rect",
    x: 100,
    y: 320,
    width: 160,
    height: 44,
    content: "// start now >>",
    style: { bg: "#6c5ce7", color: "#ffffff", fontSize: 13, borderRadius: 8, border: "none" },
  },
  {
    id: "el-5",
    type: "rect",
    x: 275,
    y: 320,
    width: 160,
    height: 44,
    content: "[ dashboard ]",
    style: { bg: "transparent", color: "#e8e8f0", fontSize: 13, borderRadius: 8, border: "1px solid #2a2a3e" },
  },
];

export default function WorkspacePage() {
  const [elements, setElements] = useState<CanvasElement[]>(DEFAULT_ELEMENTS);
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [tool, setTool] = useState<"select" | "text" | "rect" | "frame" | "code">("select");
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLDivElement>(null);

  const selectedEl = elements.find((e) => e.id === selected);

  const addElement = (type: CanvasElement["type"]) => {
    const newEl: CanvasElement = {
      id: `el-${Date.now()}`,
      type,
      x: 150 + Math.random() * 200,
      y: 150 + Math.random() * 200,
      width: type === "text" ? 200 : type === "frame" ? 400 : type === "code" ? 300 : 180,
      height: type === "text" ? 40 : type === "frame" ? 500 : type === "code" ? 200 : 60,
      content:
        type === "text"
          ? "New Text"
          : type === "frame"
          ? "Frame"
          : type === "code"
          ? '// code block\nconsole.log("hello");'
          : "Component",
      style: {
        bg: type === "frame" ? "#12121a" : type === "code" ? "#0a0a0f" : "#1a1a2e",
        color: type === "code" ? "#00d2a0" : "#e8e8f0",
        fontSize: type === "text" ? 16 : 13,
        borderRadius: 8,
        border: "1px solid #2a2a3e",
      },
    };
    setElements((prev) => [...prev, newEl]);
    setSelected(newEl.id);
  };

  const deleteSelected = () => {
    if (!selected) return;
    setElements((prev) => prev.filter((e) => e.id !== selected));
    setSelected(null);
  };

  const handleMouseDown = (id: string, e: React.MouseEvent) => {
    if (tool !== "select") return;
    e.stopPropagation();
    const el = elements.find((el) => el.id === id);
    if (!el) return;
    setDragging(id);
    setSelected(id);
    setDragOffset({ x: e.clientX - el.x * zoom, y: e.clientY - el.y * zoom });
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging) return;
      setElements((prev) =>
        prev.map((el) =>
          el.id === dragging
            ? { ...el, x: (e.clientX - dragOffset.x) / zoom, y: (e.clientY - dragOffset.y) / zoom }
            : el
        )
      );
    },
    [dragging, dragOffset, zoom]
  );

  const handleMouseUp = () => setDragging(null);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (tool === "select") {
      setSelected(null);
      return;
    }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    addElement(tool === "text" ? "text" : tool === "rect" ? "rect" : tool === "frame" ? "frame" : "code");
    setTool("select");
  };

  const generateCode = () => {
    let html = '<div class="page">\n';
    elements.forEach((el) => {
      html += `  <div style="position:absolute; left:${el.x}px; top:${el.y}px; width:${el.width}px; height:${el.height}px; background:${el.style.bg}; color:${el.style.color}; font-size:${el.style.fontSize}px; border-radius:${el.style.borderRadius}px; border:${el.style.border}; display:flex; align-items:center; justify-content:center;">\n`;
      html += `    ${el.content}\n`;
      html += `  </div>\n`;
    });
    html += "</div>";
    return html;
  };

  const [showCode, setShowCode] = useState(false);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-xl font-bold text-kvt-text">// workspace</h1>
          <p className="text-kvt-text-dim text-xs">
            Visual design canvas. Drag, drop, edit, export code.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(["select", "text", "rect", "frame", "code"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTool(t)}
              className={`px-3 py-1.5 text-xs rounded-md border transition-all ${
                tool === t
                  ? "bg-kvt-accent text-white border-kvt-accent"
                  : "border-kvt-border text-kvt-text-dim hover:border-kvt-accent/30"
              }`}
            >
              {t}
            </button>
          ))}
          <span className="text-kvt-text-muted mx-2">|</span>
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))} className="text-xs text-kvt-text-dim hover:text-kvt-text px-2">
            [-]
          </button>
          <span className="text-xs text-kvt-text-muted">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2, z + 0.1))} className="text-xs text-kvt-text-dim hover:text-kvt-text px-2">
            [+]
          </button>
          <span className="text-kvt-text-muted mx-2">|</span>
          <button
            onClick={() => setShowCode(!showCode)}
            className="kvt-btn-ghost text-xs px-3 py-1.5"
          >
            {showCode ? "canvas" : "code"}
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden">
        {/* Main Canvas / Code View */}
        <div className="flex-1 relative">
          {showCode ? (
            <div className="h-full kvt-card p-4 overflow-auto">
              <div className="text-xs text-kvt-text-muted font-mono mb-2">// exported HTML</div>
              <pre className="text-sm text-kvt-green font-mono whitespace-pre-wrap">{generateCode()}</pre>
            </div>
          ) : (
            <div
              ref={canvasRef}
              className="h-full bg-kvt-bg rounded-xl border border-kvt-border overflow-hidden relative"
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onClick={handleCanvasClick}
              style={{ cursor: tool === "select" ? "default" : "crosshair" }}
            >
              {/* Grid */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <defs>
                  <pattern id="workspace-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="10" cy="10" r="0.5" fill="#1a1a2e" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#workspace-grid)" />
              </svg>

              {/* Elements */}
              <div style={{ transform: `scale(${zoom})`, transformOrigin: "0 0" }}>
                {elements.map((el) => (
                  <div
                    key={el.id}
                    className={`absolute cursor-move transition-shadow ${
                      selected === el.id ? "ring-2 ring-kvt-accent" : ""
                    }`}
                    style={{
                      left: el.x,
                      top: el.y,
                      width: el.width,
                      height: el.height,
                      background: el.style.bg,
                      color: el.style.color,
                      fontSize: el.style.fontSize,
                      borderRadius: el.style.borderRadius,
                      border: el.style.border,
                      display: "flex",
                      alignItems: el.type === "frame" ? "flex-start" : "center",
                      justifyContent: "center",
                      padding: "8px",
                      whiteSpace: "pre-wrap",
                      fontFamily: el.type === "code" ? "JetBrains Mono, monospace" : "inherit",
                    }}
                    onMouseDown={(e) => handleMouseDown(el.id, e)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(el.id);
                    }}
                  >
                    {el.content}
                    {selected === el.id && (
                      <>
                        <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-kvt-accent rounded-sm" />
                        <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-kvt-accent rounded-sm" />
                        <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-kvt-accent rounded-sm" />
                        <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-kvt-accent rounded-sm" />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Properties Panel */}
        <div className="w-56 shrink-0 space-y-3 overflow-y-auto">
          <div className="text-xs text-kvt-text-muted font-mono">// properties</div>
          {selectedEl ? (
            <div className="kvt-card p-4 space-y-3">
              <div>
                <label className="text-[10px] text-kvt-text-muted font-mono block mb-1">content</label>
                <textarea
                  value={selectedEl.content}
                  onChange={(e) =>
                    setElements((prev) =>
                      prev.map((el) =>
                        el.id === selected ? { ...el, content: e.target.value } : el
                      )
                    )
                  }
                  className="kvt-input text-xs min-h-[60px] resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-kvt-text-muted font-mono block mb-1">w</label>
                  <input
                    type="number"
                    value={selectedEl.width}
                    onChange={(e) =>
                      setElements((prev) =>
                        prev.map((el) =>
                          el.id === selected ? { ...el, width: Number(e.target.value) } : el
                        )
                      )
                    }
                    className="kvt-input text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-kvt-text-muted font-mono block mb-1">h</label>
                  <input
                    type="number"
                    value={selectedEl.height}
                    onChange={(e) =>
                      setElements((prev) =>
                        prev.map((el) =>
                          el.id === selected ? { ...el, height: Number(e.target.value) } : el
                        )
                      )
                    }
                    className="kvt-input text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] text-kvt-text-muted font-mono block mb-1">bg</label>
                <input
                  type="text"
                  value={selectedEl.style.bg}
                  onChange={(e) =>
                    setElements((prev) =>
                      prev.map((el) =>
                        el.id === selected ? { ...el, style: { ...el.style, bg: e.target.value } } : el
                      )
                    )
                  }
                  className="kvt-input text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-kvt-text-muted font-mono block mb-1">color</label>
                <input
                  type="text"
                  value={selectedEl.style.color}
                  onChange={(e) =>
                    setElements((prev) =>
                      prev.map((el) =>
                        el.id === selected ? { ...el, style: { ...el.style, color: e.target.value } } : el
                      )
                    )
                  }
                  className="kvt-input text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-kvt-text-muted font-mono block mb-1">font_size</label>
                <input
                  type="number"
                  value={selectedEl.style.fontSize}
                  onChange={(e) =>
                    setElements((prev) =>
                      prev.map((el) =>
                        el.id === selected ? { ...el, style: { ...el.style, fontSize: Number(e.target.value) } } : el
                      )
                    )
                  }
                  className="kvt-input text-xs"
                />
              </div>
              <button
                onClick={deleteSelected}
                className="w-full text-xs text-kvt-red hover:bg-kvt-red/10 kvt-card p-2 transition-all"
              >
                [delete]
              </button>
            </div>
          ) : (
            <div className="kvt-card p-4 text-xs text-kvt-text-muted">
              // click element or use tools to add
            </div>
          )}

          {/* Layers */}
          <div className="text-xs text-kvt-text-muted font-mono">// layers</div>
          <div className="kvt-card p-2 space-y-1 max-h-40 overflow-y-auto">
            {elements.map((el) => (
              <button
                key={el.id}
                onClick={() => setSelected(el.id)}
                className={`w-full text-left px-2 py-1 rounded text-[11px] transition-all ${
                  selected === el.id
                    ? "bg-kvt-accent/10 text-kvt-accent"
                    : "text-kvt-text-dim hover:bg-kvt-card"
                }`}
              >
                [{el.type}] {el.content.slice(0, 20)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
