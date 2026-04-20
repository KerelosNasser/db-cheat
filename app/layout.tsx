import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PGliteProvider } from "@/hooks/use-pglite";
import { SearchCommand } from "@/components/search-command";
import { Database } from "lucide-react";
import { Background } from "@/components/background";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "db-cheat | PostgreSQL Interactive Docs",
  description: "Highly optimized, interactive PostgreSQL documentation platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} antialiased h-screen overflow-hidden flex flex-col bg-black text-white`}
      >
        <Background />
        <PGliteProvider>
          <nav className="h-20 flex items-center justify-between px-8 lg:px-12 shrink-0 z-50">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                <Database className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl tracking-tight leading-none">db-cheat</span>
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em] mt-1">Postgres Docs</span>
              </div>
            </div>
            
            <SearchCommand />
            
            <div className="hidden md:flex items-center gap-6">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                V8 Engine Ready
              </div>
            </div>
          </nav>
          {children}
        </PGliteProvider>
      </body>
    </html>
  );
}
