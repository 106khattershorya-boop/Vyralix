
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
  report?: {
    metadata?: {
      duration?: number;
    };
    report?: {
      overall_score?: number;
      summary?: string;
    };
    overall_score?: number;
    summary?: string;
  };
  overall_score?: number;
  title?: string;
};

function Icon({
  name,
  size = 20,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const paths: Record<string, React.ReactNode> = {
    video: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m10 9 5 3-5 3V9Z" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z" />
      </>
    ),
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    zap: <path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z" />,
    upload: (
      <>
        <path d="M12 16V4m-5 5 5-5 5 5" />
        <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
      </>
    ),
    lightbulb: (
      <path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.75c.6.4 1 1.1 1 1.75h6c0-.65.4-1.35 1-1.75A7 7 0 0 0 12 2Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
  };

  return <svg {...common}>{paths[name] ?? paths.sparkles}</svg>;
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
    "Your video analysis report is ready to view."
  );
}

function getAnalysisId(record: AnalysisRecord) {
  return record.id || record.analysis_id || "";
}

function getDuration(record: AnalysisRecord) {
  return record.report?.metadata?.duration;
}

function getDate(record: AnalysisRecord) {
  return (
    record.created_at ||
    record.completed_at ||
    record.started_at
  );
}

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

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

function MetricCard({
  title,
  value,
  suffix,
  description,
  icon,
  accent,
}: {
  title: string;
  value: string | number;
  suffix?: string;
  description: string;
  icon: string;
  accent: string;
}) {
  return (
    <div className="glass-panel glass-panel-hover relative overflow-hidden rounded-2xl p-5">
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full opacity-15 blur-3xl"
        style={{ background: accent }}
      />

      <div className="relative flex items-start justify-between">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{
            color: accent,
            background: `${accent}18`,
            boxShadow: `0 0 25px ${accent}12`,
          }}
        >
          <Icon name={icon} size={22} />
        </div>
      </div>

      <div className="relative mt-5">
        <p className="text-sm text-[#9292a8]">{title}</p>

        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-3xl font-semibold tracking-tight text-white">
            {value}
          </span>

          {suffix && (
            <span className="text-sm text-[#9292a8]">{suffix}</span>
          )}
        </div>

        <p className="mt-2 text-xs text-[#77778f]">{description}</p>
      </div>
    </div>
  );
}

function AnalysisRow({ item }: { item: AnalysisRecord }) {
  const analysisId = getAnalysisId(item);
  const score = getScore(item);

  return (
    <div className="flex items-center gap-3 border-b border-white/[0.055] py-4 last:border-0">
      <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/10 text-violet-300">
        <Icon name="video" size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-medium text-white">
          {item.title || "Video analysis"}
        </h3>

        <p className="mt-1 text-xs text-[#9292a8]">
          {formatDate(getDate(item))}
          {getDuration(item) !== undefined &&
            ` · ${formatDuration(getDuration(item))}`}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-sm font-semibold text-white">
          {score === null ? "—" : `${score}/100`}
        </span>

        {analysisId && (
          <Link
            href={`/analysis/${encodeURIComponent(analysisId)}`}
            className="text-xs font-medium text-violet-300 transition hover:text-white"
          >
            View report →
          </Link>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDashboardData() {
      try {
        setLoading(true);
        setError("");

        const saved = localStorage.getItem(HISTORY_KEY);
        const parsed: unknown = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(parsed) || parsed.length === 0) {
          setRecords([]);
          return;
        }

        const ids = [
          ...new Set(
            parsed.filter(
              (id): id is string =>
                typeof id === "string" && id.trim().length > 0
            )
          ),
        ];

        const results = await Promise.all(
          ids.map(async (id) => {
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
              if (
                err instanceof Error &&
                err.name === "AbortError"
              ) {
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

          const validIds = validRecords
            .map(getAnalysisId)
            .filter(Boolean);

          localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(validIds)
          );

          setRecords(validRecords);
        }
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        setError("Unable to load your dashboard data.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDashboardData();

    return () => controller.abort();
  }, []);

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      const dateA = new Date(getDate(a) || 0).getTime();
      const dateB = new Date(getDate(b) || 0).getTime();

      return dateB - dateA;
    });
  }, [records]);

  const completedRecords = records.filter(
    (record) => record.status?.toLowerCase() === "completed"
  );

  const scores = completedRecords
    .map(getScore)
    .filter((score): score is number => score !== null);

  const averageScore = scores.length
    ? (
        scores.reduce((total, score) => total + score, 0) /
        scores.length
      ).toFixed(1)
    : null;

  const highPotentialCount = scores.filter(
    (score) => score >= 75
  ).length;

  const durations = completedRecords
    .map(getDuration)
    .filter(
      (duration): duration is number =>
        typeof duration === "number" &&
        Number.isFinite(duration)
    );

  const averageDuration = durations.length
    ? durations.reduce((total, duration) => total + duration, 0) /
      durations.length
    : null;

  return (
    <div className="app-background min-h-screen text-white">
      <div className="ambient-glow ambient-glow-purple" />
      <div className="ambient-glow ambient-glow-blue" />

      <div className="relative z-10 min-h-screen">
        <div className="min-w-0">
          <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            <section className="animate-fade-up mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />

                  <span className="text-[11px] font-medium uppercase tracking-[0.17em] text-[#9292a8]">
                    Your creative workspace
                  </span>
                </div>

                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Welcome back<span className="text-gradient">.</span>
                </h1>

                <p className="mt-2 text-sm text-[#9999ae] sm:text-base">
                  Every frame tells a story. Let&apos;s understand yours.
                </p>
              </div>

              <Link
                href="/analyze"
                className="group flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 text-sm font-semibold text-white shadow-[0_5px_25px_rgba(124,58,237,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(139,92,246,0.4)]"
              >
                <Icon name="upload" size={18} />
                Analyze new video
                <Icon name="arrow" size={17} />
              </Link>
            </section>

            <section className="animate-fade-up delay-100 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Videos analyzed"
                value={records.length}
                description="Reports in your history"
                icon="video"
                accent="#a78bfa"
              />

              <MetricCard
                title="Average content score"
                value={averageScore ?? "—"}
                suffix={averageScore ? "/100" : ""}
                description="Across scored reports"
                icon="sparkles"
                accent="#c084fc"
              />

              <MetricCard
                title="High-potential videos"
                value={
                  scores.length
                    ? `${highPotentialCount}/${scores.length}`
                    : "—"
                }
                description="Content score of 75 or higher"
                icon="zap"
                accent="#fb7185"
              />

              <MetricCard
                title="Average video length"
                value={
                  averageDuration === null
                    ? "—"
                    : formatDuration(averageDuration)
                }
                description="Across completed analyses"
                icon="clock"
                accent="#22d3ee"
              />
            </section>

            <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
              <div className="glass-panel animate-fade-up delay-200 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Your analysis activity
                    </h2>

                    <p className="mt-1 text-sm text-[#9292a8]">
                      A snapshot of your video analysis workspace
                    </p>
                  </div>

                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs text-violet-300">
                    {completedRecords.length} completed
                  </span>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                    <p className="text-xs text-[#9292a8]">
                      Completed reports
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-white">
                      {completedRecords.length}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                    <p className="text-xs text-[#9292a8]">
                      Scored reports
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-white">
                      {scores.length}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className="text-xs text-[#77778f]">
                    Metrics update from your saved reports
                  </span>

                  <Link
                    href="/history"
                    className="flex items-center gap-1 text-xs font-medium text-violet-300 transition hover:text-white"
                  >
                    View history <Icon name="arrow" size={14} />
                  </Link>
                </div>
              </div>

              <div className="glass-panel animate-fade-up delay-200 rounded-2xl p-5 sm:p-6">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Recent analyses
                    </h2>

                    <p className="mt-1 text-xs text-[#9292a8]">
                      Your latest video reports
                    </p>
                  </div>

                  <Link
                    href="/history"
                    className="flex items-center gap-1 text-xs font-medium text-violet-300 transition hover:text-violet-200"
                  >
                    View all <Icon name="arrow" size={14} />
                  </Link>
                </div>

                {loading ? (
                  <div className="py-12 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-violet-400" />
                    <p className="mt-4 text-xs text-[#9292a8]">
                      Loading reports...
                    </p>
                  </div>
                ) : error ? (
                  <p className="py-10 text-center text-sm text-red-300">
                    {error}
                  </p>
                ) : sortedRecords.length === 0 ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/10 text-violet-300">
                      <Icon name="video" size={22} />
                    </div>

                    <p className="mt-4 text-sm font-medium text-white">
                      No analyses yet
                    </p>

                    <p className="mt-2 text-xs text-[#9292a8]">
                      Your reports will appear here after analysis.
                    </p>

                    <Link
                      href="/analyze"
                      className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-violet-300 hover:text-white"
                    >
                      Analyze your first video →
                    </Link>
                  </div>
                ) : (
                  <div className="mt-3">
                    {sortedRecords.slice(0, 4).map((item) => (
                      <AnalysisRow
                        key={getAnalysisId(item)}
                        item={item}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.25fr]">
              <div className="glass-panel glass-panel-hover animate-fade-up delay-300 rounded-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                    <Icon name="lightbulb" size={19} />
                  </div>

                  <h2 className="font-semibold text-white">
                    Creator tip
                  </h2>
                </div>

                <div className="mt-5 flex gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 text-violet-300">
                    <Icon name="sparkles" size={27} />
                  </div>

                  <div>
                    <h3 className="text-sm font-medium leading-6 text-white">
                      Strong openings can make a difference.
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-[#9292a8]">
                      Review your first few seconds for visual movement,
                      a clear message, and an immediate reason to keep watching.
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-white/[0.06] pt-4">
                  <span className="text-xs text-[#77778f]">
                    A general content creation tip
                  </span>
                </div>
              </div>

              <div className="gradient-border relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#20133c] via-[#151329] to-[#0e1c2b] p-6 sm:p-7">
                <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-[80px]" />
                <div className="pointer-events-none absolute -bottom-28 right-1/4 h-52 w-52 rounded-full bg-cyan-500/10 blur-[80px]" />

                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div className="max-w-md">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-violet-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                      Your next creative move
                    </div>

                    <h2 className="text-2xl font-semibold leading-tight text-white sm:text-3xl">
                      Make every second{" "}
                      <span className="text-gradient">count.</span>
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-[#b0aec7]">
                      Discover what works in your videos. Get meaningful
                      analysis and practical ways to improve your content.
                    </p>

                    <Link
                      href="/analyze"
                      className="mt-5 flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#171329] transition hover:bg-violet-100"
                    >
                      <Icon name="upload" size={17} />
                      Start analyzing
                      <Icon name="arrow" size={16} />
                    </Link>
                  </div>

                  <div className="animate-float relative hidden h-36 w-36 shrink-0 items-center justify-center sm:flex">
                    <div className="absolute inset-3 rounded-full border border-violet-300/20" />
                    <div className="absolute inset-7 rounded-full border border-violet-300/20" />
                    <div className="absolute inset-11 rounded-full bg-violet-400/15 blur-md" />

                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/30 bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-[0_0_40px_rgba(168,85,247,0.45)]">
                      <Icon name="zap" size={32} />
                    </div>

                    <div className="absolute right-2 top-5 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
                    <div className="absolute bottom-5 left-3 h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_12px_#a78bfa]" />
                  </div>
                </div>
              </div>
            </section>

            <footer className="mt-9 flex flex-col items-center justify-between gap-2 border-t border-white/[0.06] py-5 text-xs text-[#66667e] sm:flex-row">
              <span>© 2026 Vyralix. Video intelligence, reimagined.</span>

              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                AI workspace
              </span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
