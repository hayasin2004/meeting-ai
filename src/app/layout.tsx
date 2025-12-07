import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeStyleScript } from "@/components/theme-style-script";

const inter = Inter({ subsets: ["latin"] });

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
    <html lang="ja" className="dark" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeStyleScript />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
