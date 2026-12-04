"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const HISTORY_KEY = "vyralix_analysis_history";

type AnalysisRecord = {
  id?: string;
  analysis_id?: string;
  video_id?: string;
  status?: string;
  created_at?: string;
  completed_at?: string;
  started_at?: string;
  duration?: number;
  metadata?: {
    duration?: number;
    size_bytes?: number;
  };
  report?: {
    overall_score?: number;
    metadata?: {
      duration?: number;
      size_bytes?: number;
    };
    report?: {
      overall_score?: number;
      summary?: string;
    };
    summary?: string;
  };
  overall_score?: number;
  title?: string;
};

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDuration(seconds?: number) {
  if (seconds === undefined || !Number.isFinite(seconds)) {
    return "N/A";
  }

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return minutes > 0
    ? `${minutes}m ${remaining}s`
    : `${remaining}s`;
}

function getStatus(status?: string) {
  const value = status?.toLowerCase() || "unknown";

  if (value === "completed" || value === "complete") {
    return {
      label: "Completed",
      classes:
        "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    };
  }

  if (value === "processing" || value === "pending") {
    return {
      label: "Processing",
      classes:
        "border-amber-400/20 bg-amber-400/10 text-amber-300",
    };
  }

  if (value === "failed" || value === "error") {
    return {
      label: "Failed",
      classes: "border-red-400/20 bg-red-400/10 text-red-300",
    };
  }

  return {
    label: status || "Unknown",
    classes: "border-white/10 bg-white/[0.04] text-[#aaaabe]",
  };
}

function getScore(record: AnalysisRecord): number | null {
  const score =
    record.overall_score ??
    record.report?.overall_score ??
    record.report?.report?.overall_score;

  return typeof score === "number" && Number.isFinite(score)
    ? score
    : null;
}

function getSummary(record: AnalysisRecord) {
  return (
    record.report?.summary ||
    record.report?.report?.summary ||
    "Your video analysis report is saved and ready to view."
  );
}

export default function HistoryPage() {
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchHistory() {
      try {
        setLoading(true);
        setError("");

        const saved = localStorage.getItem(HISTORY_KEY);
        const parsed: unknown = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(parsed) || parsed.length === 0) {
          setRecords([]);
          return;
        }

        const validIds = parsed.filter(
          (id): id is string =>
            typeof id === "string" && id.trim().length > 0
        );

        const results = await Promise.all(
          validIds.map(async (id) => {
            try {
              const response = await fetch(
                `${API_URL}/api/v1/analyses/${encodeURIComponent(id)}`,
                {
                  signal: controller.signal,
                  cache: "no-store",
                }
              );

              if (!response.ok) return null;

              return (await response.json()) as AnalysisRecord;
            } catch (err) {
              if (err instanceof Error && err.name === "AbortError") {
                throw err;
              }

              return null;
            }
          })
        );

        if (!controller.signal.aborted) {
          const validRecords = results.filter(
            (record): record is AnalysisRecord => record !== null
          );

          const validRecordIds = validRecords
            .map((record) => record.id || record.analysis_id)
            .filter((id): id is string => Boolean(id));

          localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(validRecordIds)
          );

          setRecords(validRecords);
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError("Unable to load your saved analysis history.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => controller.abort();
  }, []);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = records.filter((record) => {
      const id = record.id || record.analysis_id || "";
      const videoId = record.video_id || "";
      const summary = getSummary(record);

      return (
        !query ||
        id.toLowerCase().includes(query) ||
        videoId.toLowerCase().includes(query) ||
        summary.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "highest") {
        return (getScore(b) ?? -1) - (getScore(a) ?? -1);
      }

      if (sortBy === "lowest") {
        return (getScore(a) ?? 101) - (getScore(b) ?? 101);
      }

      const dateA = new Date(
        a.created_at || a.completed_at || a.started_at || 0
      ).getTime();

      const dateB = new Date(
        b.created_at || b.completed_at || b.started_at || 0
      ).getTime();

      return sortBy === "oldest" ? dateA - dateB : dateB - dateA;
    });
  }, [records, search, sortBy]);

  const completedCount = records.filter(
    (record) => getStatus(record.status).label === "Completed"
  ).length;

  const averageScore = (() => {
    const scores = records
      .map(getScore)
      .filter((score): score is number => score !== null);

    if (!scores.length) return null;

    return Math.round(
      scores.reduce((total, score) => total + score, 0) / scores.length
    );
  })();

  return (
    <main className="app-background relative min-h-screen text-white">
      <div className="ambient-glow ambient-glow-purple" />
      <div className="ambient-glow ambient-glow-blue" />

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:py-12">
        <header className="mb-10">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
            Workspace / History
          </p>

          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Analysis <span className="text-gradient">history.</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#9292a8]">
                Access your previous video analysis reports, scores, and
                recommendations.
              </p>
            </div>

            <Link
              href="/analyze"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-110"
            >
              <span>＋</span>
              New analysis
            </Link>
          </div>
        </header>

        <section className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total analyses",
              value: records.length,
              icon: "▤",
            },
            {
              label: "Completed reports",
              value: completedCount,
              icon: "✓",
            },
            {
              label: "Average score",
              value: averageScore === null ? "—" : `${averageScore}/100`,
              icon: "✦",
            },
          ].map((item) => (
            <div key={item.label} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#9292a8]">{item.label}</p>
                <span className="text-lg text-violet-300">
                  {item.icon}
                </span>
              </div>

              <p className="mt-4 text-3xl font-semibold text-white">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="glass-panel mb-6 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#77778e]">
              ⌕
            </span>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by analysis ID or report..."
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#66667e] focus:border-violet-400/40"
            />
          </div>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="rounded-xl border border-white/[0.08] bg-[#151323] px-4 py-3 text-sm text-[#c0c0d0] outline-none focus:border-violet-400/40"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="highest">Highest score</option>
            <option value="lowest">Lowest score</option>
          </select>
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Previous analyses
            </h2>

            <span className="text-xs text-[#77778e]">
              {filteredRecords.length}{" "}
              {filteredRecords.length === 1 ? "result" : "results"}
            </span>
          </div>

          {loading ? (
            <div className="glass-panel rounded-2xl py-20 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-violet-400" />

              <p className="mt-5 text-sm text-[#9292a8]">
                Loading your analysis history...
              </p>
            </div>
          ) : error ? (
            <div className="glass-panel rounded-2xl p-8 text-center">
              <p className="text-sm text-red-300">{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Try again
              </button>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="glass-panel rounded-3xl px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-2xl text-violet-300">
                ◈
              </div>

              <h3 className="mt-6 text-xl font-semibold text-white">
                {search ? "No matching analyses" : "Your history starts here"}
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#9292a8]">
                {search
                  ? "Try another search term to find your saved reports."
                  : "Once you analyze a video, its report will appear here. Your original video is not stored."}
              </p>

              {!search && (
                <Link
                  href="/analyze"
                  className="mt-7 inline-flex rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Analyze your first video →
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRecords.map((record, index) => {
                const analysisId = record.id || record.analysis_id;
                const score = getScore(record);
                const status = getStatus(record.status);

                const date =
                  record.created_at ||
                  record.completed_at ||
                  record.started_at;

                const duration =
                  record.report?.metadata?.duration ??
                  record.metadata?.duration ??
                  record.duration;

                return (
                  <article
                    key={analysisId || `${record.video_id}-${index}`}
                    className="glass-panel group rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-violet-400/25 sm:p-6"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-sm font-semibold text-white">
                            Analysis #{index + 1}
                          </span>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status.classes}`}
                          >
                            {status.label}
                          </span>
                        </div>

                        <p className="mt-3 text-xs text-[#77778e]">
                          {formatDate(date)}
                          {duration !== undefined &&
                            ` · ${formatDuration(duration)}`}
                        </p>

                        <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-6 text-[#a5a5ba]">
                          {getSummary(record)}
                        </p>

                        <p className="mt-3 break-all text-[10px] text-[#686880]">
                          Analysis ID: {analysisId || "Unavailable"}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-5 border-t border-white/[0.06] pt-4 lg:min-w-[220px] lg:justify-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#77778e]">
                            Overall score
                          </p>

                          <p className="mt-1 text-3xl font-bold text-white">
                            {score === null ? "—" : score}

                            {score !== null && (
                              <span className="text-sm font-normal text-[#77778e]">
                                /100
                              </span>
                            )}
                          </p>
                        </div>

                        {analysisId && (
                          <Link
                            href={`/analysis/${encodeURIComponent(analysisId)}`}
                            className="shrink-0 rounded-xl border border-violet-400/20 bg-violet-400/10 px-4 py-3 text-xs font-semibold text-violet-300 transition hover:border-violet-400/40 hover:bg-violet-400/15 hover:text-white"
                          >
                            View report →
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] p-4">
          <span className="mt-0.5 text-cyan-300">✦</span>

          <p className="text-xs leading-5 text-[#9292a8]">
            Your analysis reports are saved in the database. Original videos,
            extracted frames, and audio files are temporary processing assets
            and are not retained.
          </p>
        </div>

        <footer className="mt-10 border-t border-white/[0.06] py-5 text-center text-xs text-[#66667e]">
          © 2026 Vyralix. Video intelligence, reimagined.
        </footer>
      </div>
    </main>
  );
}