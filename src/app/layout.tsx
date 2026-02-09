import type { Metadata } from "next";
import "./globals.css";

import { SidebarLayoutShell } from "@/components/sidebar-layout-shell";

export const metadata: Metadata = {
  title: "Meeting AI - AI参加者と会議を自動化",
  description: "AI参加者と会議を自動化し、議論のシミュレーションやアイデア生成を高速化します。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <SidebarLayoutShell>
          {children}
        </SidebarLayoutShell>
      </body>
    </html>
  );
}
