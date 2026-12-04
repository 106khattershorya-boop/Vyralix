
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Sidebar from "@/components/sidebar";

export const metadata: Metadata = {
  title: "Vyralix — Video Intelligence",
  description: "AI-powered short-form video analysis.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="app-background min-h-screen text-white antialiased">
        <div className="flex min-h-screen">
          <aside className="fixed inset-y-0 left-0 z-40 hidden md:block">
            <Sidebar />
          </aside>

          <main className="min-h-screen w-full md:ml-64">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
