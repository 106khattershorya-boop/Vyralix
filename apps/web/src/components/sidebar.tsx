
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { name: "Overview", href: "/", icon: "⌂" },
  { name: "Analyze", href: "/analyze", icon: "✦" },
  { name: "Trend Radar", href: "/trends", icon: "↗" },
  { name: "History", href: "/history", icon: "◷" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-white/[0.06] bg-[#0b0a16]/90 px-5 py-7">
      <Link href="/" className="mb-12 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xl font-black">
          V
        </div>
        <span className="text-xl font-semibold text-white">
          Vyralix<span className="text-violet-400">.</span>
        </span>
      </Link>

      <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#66667e]">
        Workspace
      </p>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                active
                  ? "border border-violet-400/15 bg-violet-500/10 font-medium text-violet-300"
                  : "text-[#9292a8] hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-violet-400/10 bg-violet-500/[0.05] p-4">
        <p className="text-sm font-semibold text-white">
          Video intelligence
        </p>
        <p className="mt-2 text-xs leading-5 text-[#85859c]">
          Understand your content. Improve every frame.
        </p>
      </div>
    </aside>
  );
}
