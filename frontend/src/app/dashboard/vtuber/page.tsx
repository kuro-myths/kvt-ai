"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { sendMessage } from "@/lib/api";

export default function VTuberPage() {
  const { activeProvider, privacyMode } = useAppStore();
  const [characterName, setCharacterName] = useState("");
  const [concept, setConcept] = useState("");
  const [outputType, setOutputType] = useState("full_concept");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const OUTPUT_TYPES = [
    { id: "full_concept", label: "Full Concept" },
    { id: "design_spec", label: "Design Spec" },
    { id: "rigging_guide", label: "Rigging Guide" },
    { id: "personality", label: "Personality Profile" },
    { id: "lore", label: "Lore & Backstory" },
  ];

  const handleGenerate = async () => {
    if (!characterName.trim()) return;
    setLoading(true);
    setResult("");

    try {
      const systemPrompt =
        outputType === "full_concept"
          ? "You are a VTuber character designer. Create a complete character concept including: appearance, outfit, accessories, color palette, personality traits, catchphrase, streaming style, and 3D model specifications."
          : outputType === "design_spec"
          ? "You are a 3D character designer. Create a detailed design specification including: model topology, texture maps needed, blend shapes, hair physics, outfit details with technical specs."
          : outputType === "rigging_guide"
          ? "You are a 3D rigging specialist. Create a rigging guide including: bone structure, IK chains, facial blend shapes, lip sync phonemes, physics bones for hair/clothes, toggle expressions."
          : outputType === "personality"
          ? "You are a character writer. Create a detailed personality profile including: traits, speech patterns, reactions, favorite topics, streaming persona, audience interaction style."
          : "You are a world builder. Create lore and backstory including: origin story, world setting, relationships, goals, secrets, character arc progression.";

      const response = (await sendMessage({
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Character Name: ${characterName}\nConcept: ${concept || "Your creative choice"}\nOutput: ${outputType}`,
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
        <h1 className="text-2xl font-bold text-kvt-text">// vtuber ai lab</h1>
        <p className="text-kvt-text-dim text-sm">
          Generate VTuber character concept, design spec, rigging guide.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          value={characterName}
          onChange={(e) => setCharacterName(e.target.value)}
          placeholder="Character name"
          className="kvt-input"
        />
        <input
          type="text"
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
          placeholder="Concept hint (e.g. cyberpunk fox girl)"
          className="kvt-input"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {OUTPUT_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => setOutputType(type.id)}
            className={`px-4 py-2 text-xs rounded-lg border transition-all ${
              outputType === type.id
                ? "bg-kvt-accent text-white border-kvt-accent"
                : "border-kvt-border text-kvt-text-dim hover:border-kvt-accent/30"
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading || !characterName.trim()}
        className={`kvt-btn-primary ${
          loading ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {loading ? "generating..." : "// generate concept >>"}
      </button>

      {result && (
        <div className="kvt-card p-6 animate-slide-up">
          <div className="text-xs text-kvt-text-muted font-mono mb-3">
            // {outputType.replace("_", " ")} -- {characterName}
          </div>
          <div className="text-sm text-kvt-text whitespace-pre-wrap leading-relaxed">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
