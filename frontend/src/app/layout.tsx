import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KVT-AI | Build Anything with AI",
  description:
    "AI Studio + GitHub Copilot + Website Builder + VTuber Lab + Privacy Mode",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body className="antialiased min-h-screen bg-kvt-bg">{children}</body>
    </html>
  );
}
