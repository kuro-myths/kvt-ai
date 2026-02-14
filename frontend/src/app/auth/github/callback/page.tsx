"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { githubCallback } from "@/lib/api";

export default function GitHubCallbackPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setUser } = useAppStore();
  const [status, setStatus] = useState("processing...");

  useEffect(() => {
    const code = searchParams.get("code");
    if (!code) {
      setStatus("// error: no code received");
      return;
    }

    (async () => {
      try {
        const data = await githubCallback(code);
        const userData = data.user as {
          login: string;
          name: string;
          avatar_url: string;
          email: string;
        };
        setUser(
          {
            login: userData.login,
            name: userData.name,
            avatar_url: userData.avatar_url,
            email: userData.email,
          },
          data.access_token
        );
        setStatus("// connected! redirecting...");
        setTimeout(() => router.push("/dashboard"), 1500);
      } catch (err: unknown) {
        setStatus(
          `// error: ${err instanceof Error ? err.message : "OAuth failed"}`
        );
      }
    })();
  }, [searchParams, router, setUser]);

  return (
    <div className="min-h-screen bg-kvt-bg flex items-center justify-center">
      <div className="kvt-card p-8 text-center max-w-md">
        <div className="text-2xl font-mono text-kvt-accent mb-4">{"{G}"}</div>
        <div className="text-sm text-kvt-text font-mono">{status}</div>
      </div>
    </div>
  );
}
