"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { sendMessage } from "@/lib/api";

export default function ChatPage() {
  const {
    messages,
    addMessage,
    clearMessages,
    isLoading,
    setLoading,
    activeProvider,
    privacyMode,
  } = useAppStore();

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const prompt = input.trim();
    if (!prompt || isLoading) return;

    setInput("");
    addMessage({ role: "user", content: prompt });
    setLoading(true);

    try {
      const allMessages = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: prompt },
      ];

      const response = (await sendMessage({
        messages: allMessages,
        provider: activeProvider,
        privacy_mode: privacyMode,
      })) as { content: string };

      addMessage({ role: "assistant", content: response.content });
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error ? error.message : "Unknown error occurred";
      addMessage({
        role: "assistant",
        content: `// error: ${errMsg}\n// pastikan backend running di localhost:8000`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-kvt-text">// new chat</h1>
          <p className="text-xs text-kvt-text-muted font-mono">
            provider: {activeProvider} | privacy: {privacyMode}
          </p>
        </div>
        <button
          onClick={clearMessages}
          className="text-xs text-kvt-text-muted hover:text-kvt-red transition-colors font-mono"
        >
          [clear]
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl font-mono text-kvt-accent mb-4">
                {">>"}
              </div>
              <h2 className="text-lg font-semibold text-kvt-text mb-2">
                Start a conversation
              </h2>
              <p className="text-sm text-kvt-text-dim max-w-md">
                Tanya apa saja. Code, website, VTuber concept, video script.
                AI siap bantu.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 justify-center">
                {[
                  "Buatkan landing page Next.js",
                  "Analisis code Python ini",
                  "Generate VTuber character concept",
                  "Buat script video YouTube",
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(suggestion)}
                    className="text-xs kvt-card px-3 py-2 text-kvt-text-dim hover:text-kvt-text hover:border-kvt-accent/30 transition-all"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-kvt-accent/20 text-kvt-text border border-kvt-accent/20"
                  : "bg-kvt-card text-kvt-text border border-kvt-border"
              }`}
            >
              <div className="text-xs text-kvt-text-muted mb-1 font-mono">
                {msg.role === "user" ? "// you" : "// kvt-ai"}
              </div>
              <div className="text-sm whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-kvt-card border border-kvt-border rounded-xl px-4 py-3">
              <div className="text-xs text-kvt-text-muted mb-1 font-mono">
                // kvt-ai
              </div>
              <div className="flex items-center gap-1 text-kvt-accent">
                <span className="animate-glow-pulse">.</span>
                <span
                  className="animate-glow-pulse"
                  style={{ animationDelay: "0.2s" }}
                >
                  .
                </span>
                <span
                  className="animate-glow-pulse"
                  style={{ animationDelay: "0.4s" }}
                >
                  .
                </span>
                <span className="text-xs text-kvt-text-muted ml-2">
                  thinking
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="kvt-card p-4">
        <div className="flex items-end gap-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              autoResize();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ketik pesan... (Enter to send, Shift+Enter for newline)"
            className="flex-1 bg-transparent text-kvt-text placeholder-kvt-text-muted text-sm resize-none focus:outline-none min-h-[40px] max-h-[200px]"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`shrink-0 px-4 py-2 rounded-lg text-sm font-mono transition-all ${
              isLoading || !input.trim()
                ? "bg-kvt-border text-kvt-text-muted cursor-not-allowed"
                : "bg-kvt-accent text-white hover:bg-kvt-accent-hover"
            }`}
          >
            {isLoading ? "..." : "send >>"}
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-kvt-text-muted font-mono">
          <span>
            {privacyMode === "strict"
              ? "// strict mode: nothing saved"
              : `// ${privacyMode} mode`}
          </span>
          <span>{activeProvider}</span>
        </div>
      </div>
    </div>
  );
}
