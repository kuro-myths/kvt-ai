"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { githubLogin, listRepos } from "@/lib/api";

type Repo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  private: boolean;
  html_url: string;
  stargazers_count: number;
  updated_at: string;
};

export default function GitHubPage() {
  const { user, githubToken } = useAppStore();
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [connected, setConnected] = useState(!!githubToken);

  const handleLogin = async () => {
    try {
      const data = await githubLogin();
      window.open(data.url, "_blank");
    } catch {
      // Backend not running
    }
  };

  const handleLoadRepos = async () => {
    if (!githubToken) return;
    setLoadingRepos(true);
    try {
      const data = await listRepos(githubToken);
      setRepos(data.repos as Repo[]);
      setConnected(true);
    } catch {
      // Error loading repos
    } finally {
      setLoadingRepos(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-kvt-text">// github repos</h1>
        <p className="text-kvt-text-dim text-sm">
          Connect GitHub, lihat repos, analisis code, push otomatis.
        </p>
      </div>

      {/* Connection Status */}
      <div className="kvt-card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xl text-kvt-accent">{"{G}"}</span>
            <div>
              <div className="font-semibold text-kvt-text">
                GitHub Integration
              </div>
              <div className="text-xs text-kvt-text-muted">
                {user
                  ? `Connected as @${user.login}`
                  : "Not connected"}
              </div>
            </div>
          </div>
          {!user ? (
            <button onClick={handleLogin} className="kvt-btn-primary text-sm">
              // connect github
            </button>
          ) : (
            <span className="kvt-badge-green">connected</span>
          )}
        </div>
      </div>

      {/* Repos */}
      {user && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono text-kvt-text-muted">
              // repositories
            </h2>
            <button
              onClick={handleLoadRepos}
              disabled={loadingRepos}
              className="text-xs text-kvt-accent hover:text-kvt-accent-hover font-mono"
            >
              {loadingRepos ? "loading..." : "[refresh]"}
            </button>
          </div>

          {repos.length === 0 ? (
            <div className="kvt-card p-8 text-center">
              <div className="text-kvt-text-muted text-sm">
                No repos loaded yet. Click [refresh] to fetch.
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {repos.map((repo) => (
                <div key={repo.id} className="kvt-card p-4 hover:border-kvt-accent/30 transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-kvt-text">
                          {repo.name}
                        </span>
                        {repo.private && (
                          <span className="kvt-badge-yellow text-[10px]">
                            private
                          </span>
                        )}
                      </div>
                      {repo.description && (
                        <p className="text-xs text-kvt-text-dim mt-1">
                          {repo.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-xs text-kvt-text-muted">
                        {repo.language && <span>{repo.language}</span>}
                        <span>* {repo.stargazers_count}</span>
                      </div>
                    </div>
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-kvt-accent hover:text-kvt-accent-hover font-mono"
                    >
                      [open]
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Features */}
      <div>
        <h2 className="text-sm font-mono text-kvt-text-muted mb-3">
          // capabilities
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { title: "Code Analysis", desc: "AI analisis code di repo" },
            { title: "File Generator", desc: "Generate file baru via AI" },
            { title: "Auto Push", desc: "Push file langsung ke repo" },
            { title: "PR Review", desc: "AI review pull request" },
          ].map((cap, i) => (
            <div key={i} className="kvt-card p-4">
              <div className="font-semibold text-kvt-text text-sm">
                {cap.title}
              </div>
              <div className="text-xs text-kvt-text-dim mt-1">{cap.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
