"use client";

import Link from "next/link";

const FEATURES = [
  {
    icon: ">>",
    title: "Chat AI",
    desc: "Multi-provider chat. Ollama, Copilot, Claude, OpenAI, Gemini. Switch kapan aja.",
    color: "text-kvt-accent",
  },
  {
    icon: "</>",
    title: "Code AI",
    desc: "Analisis, generate, refactor code. Push langsung ke GitHub repository.",
    color: "text-kvt-green",
  },
  {
    icon: "[W]",
    title: "Website Generator",
    desc: "Bikin project Laravel, Next.js, Fullstack, AI SaaS. Auto-structure.",
    color: "text-kvt-blue",
  },
  {
    icon: "[V]",
    title: "VTuber 3D Lab",
    desc: "Generate konsep karakter VTuber, design spec, rigging guide.",
    color: "text-kvt-yellow",
  },
  {
    icon: "[~]",
    title: "Video Script AI",
    desc: "Generate script video, storyboard, voiceover text. Multi-format.",
    color: "text-kvt-red",
  },
  {
    icon: "{G}",
    title: "GitHub Integrated",
    desc: "OAuth login, repo sync, auto push, pull request review, commit message AI.",
    color: "text-kvt-accent",
  },
];

const PRIVACY_MODES = [
  {
    color: "border-kvt-green",
    badge: "kvt-badge-green",
    label: "Local",
    title: "100% Private",
    desc: "Pakai Ollama. Data tidak pernah keluar dari device kamu. Zero tracking.",
  },
  {
    color: "border-kvt-yellow",
    badge: "kvt-badge-yellow",
    label: "GitHub",
    title: "Copilot Processed",
    desc: "Data diproses GitHub server. Tidak disimpan permanen di KVT-AI.",
  },
  {
    color: "border-kvt-blue",
    badge: "kvt-badge-blue",
    label: "External",
    title: "Stateless Request",
    desc: "Claude / OpenAI / Gemini. Request only, tidak ada data tersimpan.",
  },
  {
    color: "border-kvt-red",
    badge: "kvt-badge-red",
    label: "Strict",
    title: "Zero Storage",
    desc: "Tidak simpan prompt, response, atau history. Metadata minimal only.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-kvt-bg">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-kvt-bg/80 backdrop-blur-xl border-b border-kvt-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-kvt-accent">[KVT]</span>
            <span className="text-xl font-bold text-kvt-text">AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-kvt-text-dim">
            <a href="#features" className="hover:text-kvt-text transition-colors">
              Features
            </a>
            <a href="#github" className="hover:text-kvt-text transition-colors">
              GitHub
            </a>
            <a href="#privacy" className="hover:text-kvt-text transition-colors">
              Privacy
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="kvt-btn-ghost text-sm px-4 py-2"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/chat"
              className="kvt-btn-primary text-sm px-4 py-2"
            >
              Start Chat --&gt;
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center animate-fade-in">
          <div className="inline-flex items-center gap-2 kvt-badge-green mb-6">
            <span>// free & open source</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6">
            <span className="text-kvt-accent">[KVT]</span>
            <span className="text-kvt-text">-AI</span>
          </h1>
          <p className="text-xl md:text-2xl text-kvt-text-dim mb-4 font-light">
            Build Anything with AI
          </p>
          <p className="text-lg text-kvt-text-muted mb-10 max-w-2xl mx-auto">
            Chat . Code . Website Generator . VTuber 3D . Video Script . GitHub
            Integrated . Privacy First
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard/chat"
              className="kvt-btn-primary text-lg px-8 py-4 kvt-glow-strong"
            >
              // mulai sekarang --&gt;
            </Link>
            <Link
              href="/dashboard"
              className="kvt-btn-ghost text-lg px-8 py-4"
            >
              [ lihat dashboard ]
            </Link>
          </div>
          <div className="mt-12 flex justify-center gap-6 text-sm text-kvt-text-muted">
            <span>-- ollama</span>
            <span>-- copilot</span>
            <span>-- claude</span>
            <span>-- openai</span>
            <span>-- gemini</span>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-kvt-text mb-4">
              // fitur unggulan
            </h2>
            <p className="text-kvt-text-dim max-w-xl mx-auto">
              Semua gratis. Semua open-source. Semua konsisten.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="kvt-card p-6 hover:border-kvt-accent/30 transition-all duration-300 group animate-slide-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div
                  className={`text-2xl font-mono font-bold mb-4 ${f.color} group-hover:scale-110 transition-transform inline-block`}
                >
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-kvt-text mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-kvt-text-dim leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GITHUB INTEGRATION */}
      <section id="github" className="py-20 px-6 bg-kvt-surface/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-kvt-text mb-4">
              // github integration
            </h2>
            <p className="text-kvt-text-dim">
              Login. Pilih repo. AI analisis dan generate. Push otomatis.
            </p>
          </div>
          <div className="kvt-card p-8">
            <div className="font-mono text-sm space-y-4">
              <div className="text-kvt-text-muted">
                {"// alur integrasi github"}
              </div>
              <div className="space-y-2">
                <div>
                  <span className="text-kvt-accent">user</span>
                  <span className="text-kvt-text-dim">.login</span>
                  <span className="text-kvt-text">(</span>
                  <span className="text-kvt-green">&quot;github_oauth&quot;</span>
                  <span className="text-kvt-text">)</span>
                </div>
                <div className="text-kvt-text-muted pl-4">|</div>
                <div>
                  <span className="text-kvt-accent">kvt</span>
                  <span className="text-kvt-text-dim">.fetch</span>
                  <span className="text-kvt-text">(</span>
                  <span className="text-kvt-green">&quot;repositories&quot;</span>
                  <span className="text-kvt-text">)</span>
                </div>
                <div className="text-kvt-text-muted pl-4">|</div>
                <div>
                  <span className="text-kvt-accent">ai</span>
                  <span className="text-kvt-text-dim">.analyze</span>
                  <span className="text-kvt-text">(</span>
                  <span className="text-kvt-green">&quot;code&quot;</span>
                  <span className="text-kvt-text">)</span>
                </div>
                <div className="text-kvt-text-muted pl-4">|</div>
                <div>
                  <span className="text-kvt-accent">ai</span>
                  <span className="text-kvt-text-dim">.generate</span>
                  <span className="text-kvt-text">(</span>
                  <span className="text-kvt-green">&quot;new_files&quot;</span>
                  <span className="text-kvt-text">)</span>
                </div>
                <div className="text-kvt-text-muted pl-4">|</div>
                <div>
                  <span className="text-kvt-accent">git</span>
                  <span className="text-kvt-text-dim">.push</span>
                  <span className="text-kvt-text">(</span>
                  <span className="text-kvt-green">&quot;auto&quot;</span>
                  <span className="text-kvt-text">)</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {["OAuth Login", "Repo Sync", "Code Analysis", "Auto Push"].map(
              (item, i) => (
                <div key={i} className="kvt-card p-4">
                  <div className="text-sm font-semibold text-kvt-text">
                    {item}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* PRIVACY */}
      <section id="privacy" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-kvt-text mb-4">
              // privacy mode
            </h2>
            <p className="text-kvt-text-dim">
              Kamu kontrol penuh. Pilih level privasi yang kamu mau.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PRIVACY_MODES.map((mode, i) => (
              <div
                key={i}
                className={`kvt-card p-6 border-l-4 ${mode.color}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className={mode.badge}>{mode.label}</span>
                  <span className="text-lg font-semibold text-kvt-text">
                    {mode.title}
                  </span>
                </div>
                <p className="text-sm text-kvt-text-dim">{mode.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 kvt-card p-6">
            <div className="font-mono text-sm text-kvt-text-muted">
              <div>{"if (privacy_mode === 'strict') {"}</div>
              <div className="pl-4 text-kvt-red">
                {"do_not_save_prompt();"}
              </div>
              <div className="pl-4 text-kvt-red">
                {"do_not_save_response();"}
              </div>
              <div className="pl-4 text-kvt-green">
                {"save_metadata_only(); // project_name, model_used, timestamp"}
              </div>
              <div>{"}"}</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-kvt-surface/50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-kvt-text mb-4">
            // ready?
          </h2>
          <p className="text-kvt-text-dim mb-8">
            Free. Open Source. Privacy First. Start building with AI now.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard/chat"
              className="kvt-btn-primary text-lg px-8 py-4 kvt-glow-strong"
            >
              // new chat --&gt;
            </Link>
            <Link
              href="/dashboard/project"
              className="kvt-btn-ghost text-lg px-8 py-4"
            >
              [ new project ]
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 px-6 border-t border-kvt-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-kvt-accent font-bold">[KVT]</span>
            <span className="text-kvt-text font-bold">AI</span>
            <span className="text-kvt-text-muted text-sm ml-2">
              v1.0.0
            </span>
          </div>
          <div className="text-sm text-kvt-text-muted">
            Free & Open Source -- MIT License
          </div>
        </div>
      </footer>
    </div>
  );
}
