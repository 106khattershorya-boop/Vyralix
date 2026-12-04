
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type Trend = {
  video_id: string;
  title: string;
  description: string;
  channel_title: string;
  published_at: string;
  thumbnail: string;
  duration: string;
  view_count: string;
  like_count: string;
  comment_count: string;
  url: string;
};

type TrendsResponse = {
  platform: string;
  region: string;
  count: number;
  fetched_at: string;
  trends: Trend[];
};

const categories = [
  { label: "All", value: "" },
  { label: "Music", value: "10" },
  { label: "Gaming", value: "20" },
  { label: "Sports", value: "17" },
  { label: "Entertainment", value: "24" },
];

function formatCount(value?: string) {
  const number = Number(value || 0);

  if (!Number.isFinite(number)) return "0";

  return Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(number);
}

function formatDate(value?: string) {
  if (!value) return "Recently published";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently published";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TrendsPage() {
  const [data, setData] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchTrends = useCallback(async (categoryId: string, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params = new URLSearchParams({
        maxResults: "30",
      });

      if (categoryId) {
        params.set("categoryId", categoryId);
      }

      const response = await fetch(
        `${API_URL}/api/v1/trends/youtube?${params.toString()}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Unable to load YouTube trends."
        );
      }

      const payload = result as TrendsResponse;

      setData(payload.trends || []);
      setLastUpdated(payload.fetched_at || new Date().toISOString());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading trends."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTrends(category);
  }, [category, fetchTrends]);

  const filteredTrends = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return data;

    return data.filter(
      (trend) =>
        trend.title.toLowerCase().includes(query) ||
        trend.channel_title.toLowerCase().includes(query) ||
        trend.description.toLowerCase().includes(query)
    );
  }, [data, search]);

  return (
    <main className="app-background relative min-h-screen text-white">
      <div className="ambient-glow ambient-glow-purple" />
      <div className="ambient-glow ambient-glow-blue" />

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:py-12">

        {/* Header */}
        <header className="mb-10">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
            Workspace / Trend Radar
          </p>

          <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Trend <span className="text-gradient">Radar.</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#9292a8]">
                Discover what's gaining attention in India's creator
                ecosystem. Find inspiration for your next video.
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchTrends(category, true)}
              disabled={loading || refreshing}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-violet-400/20 bg-violet-400/10 px-5 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-400/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={refreshing ? "animate-spin" : ""}>↻</span>
              {refreshing ? "Refreshing..." : "Refresh trends"}
            </button>
          </div>
        </header>

        {/* Platform cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="glass-panel relative overflow-hidden rounded-2xl border border-red-400/15 p-5">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-red-500/[0.07] blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9292a8]">Platform source</p>
                <h2 className="mt-2 text-xl font-semibold text-white">
                  YouTube India
                </h2>
                <p className="mt-2 text-xs text-emerald-300">
                  ● Connected
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-xl text-red-400">
                ▶
              </div>
            </div>
          </div>

          <div className="glass-panel relative overflow-hidden rounded-2xl border border-white/[0.07] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9292a8]">Platform source</p>
                <h2 className="mt-2 text-xl font-semibold text-white">
                  Instagram
                </h2>
                <p className="mt-2 text-xs text-amber-300">
                  Coming soon
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/15 to-pink-500/15 text-xl text-pink-300">
                ◎
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Videos discovered",
              value: loading ? "—" : data.length,
              icon: "▤",
            },
            {
              label: "Region",
              value: "India 🇮🇳",
              icon: "⌖",
            },
            {
              label: "Categories",
              value: "5",
              icon: "◈",
            },
          ].map((item) => (
            <div key={item.label} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#9292a8]">{item.label}</p>
                <span className="text-lg text-violet-300">{item.icon}</span>
              </div>

              <p className="mt-4 text-2xl font-semibold text-white">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* Filters */}
        <section className="glass-panel mb-7 rounded-2xl p-4">
          <div className="flex flex-col gap-4">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#77778e]">
                ⌕
              </span>

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search trending videos or creators..."
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-[#66667e] focus:border-violet-400/40"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item.value || "all"}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-medium transition ${
                    category === item.value
                      ? "border border-violet-400/25 bg-violet-500/15 text-violet-300"
                      : "border border-white/[0.07] bg-white/[0.025] text-[#9292a8] hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Trending videos */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Popular on YouTube India
              </h2>
              <p className="mt-1 text-xs text-[#77778e]">
                Videos returned by YouTube's most popular chart.
              </p>
            </div>

            <span className="text-xs text-[#77778e]">
              {filteredTrends.length} results
            </span>
          </div>

          {lastUpdated && !loading && (
            <p className="mb-4 text-[10px] text-[#686880]">
              Last fetched: {formatDate(lastUpdated)} ·{" "}
              {new Date(lastUpdated).toLocaleTimeString("en-IN")}
            </p>
          )}

          {loading ? (
            <div className="glass-panel rounded-2xl py-20 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-violet-400" />
              <p className="mt-5 text-sm text-[#9292a8]">
                Discovering popular videos in India...
              </p>
            </div>
          ) : error ? (
            <div className="glass-panel rounded-2xl p-8 text-center">
              <p className="text-sm text-red-300">{error}</p>
              <button
                type="button"
                onClick={() => fetchTrends(category, true)}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Try again
              </button>
            </div>
          ) : filteredTrends.length === 0 ? (
            <div className="glass-panel rounded-2xl px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-2xl text-violet-300">
                ◈
              </div>

              <h3 className="mt-6 text-xl font-semibold text-white">
                No videos found
              </h3>

              <p className="mt-3 text-sm text-[#9292a8]">
                Try another category or search term.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredTrends.map((trend, index) => (
                <article
                  key={trend.video_id}
                  className="glass-panel group overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:border-violet-400/25"
                >
                  <a
                    href={trend.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <div className="relative aspect-video overflow-hidden bg-[#151323]">
                      {trend.thumbnail ? (
                        <img
                          src={trend.thumbnail}
                          alt={trend.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-3xl text-[#77778e]">
                          ▶
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-lg border border-white/10 bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                        #{index + 1} Popular
                      </span>

                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/20">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-lg text-black opacity-0 transition group-hover:opacity-100">
                          ▶
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <h3 className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-white transition group-hover:text-violet-300">
                        {trend.title}
                      </h3>

                      <p className="mt-2 truncate text-xs text-[#9292a8]">
                        {trend.channel_title}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/[0.06] pt-4">
                        <span className="text-xs text-[#a5a5ba]">
                          ◉ {formatCount(trend.view_count)} views
                        </span>

                        <span className="text-xs text-[#a5a5ba]">
                          ♡ {formatCount(trend.like_count)} likes
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[10px] text-[#686880]">
                        <span>{formatDate(trend.published_at)}</span>
                        <span className="text-violet-300">
                          Watch video ↗
                        </span>
                      </div>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Data note */}
        <div className="mt-9 flex items-start gap-3 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] p-4">
          <span className="mt-0.5 text-cyan-300">✦</span>
          <p className="text-xs leading-5 text-[#9292a8]">
            Data is retrieved from the YouTube Data API for India.
            This is YouTube's most popular chart, not a dedicated
            ranking of trending Shorts or a measure of video growth.
          </p>
        </div>

        <footer className="mt-10 border-t border-white/[0.06] py-5 text-center text-xs text-[#66667e]">
          © 2026 Vyralix. Video intelligence, reimagined.
        </footer>
      </div>
    </main>
  );
}
