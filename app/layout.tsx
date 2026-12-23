import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SyncUp Dashboard — Prove it. Apply. Get hired.",
  description: "SyncUp Dashboard built with Next.js: prove your skills, apply once, get hired.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
