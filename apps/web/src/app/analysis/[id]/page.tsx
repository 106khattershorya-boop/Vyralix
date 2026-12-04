
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type ScoreDetail = {
  score?: number;
  reason?: string;
};

type Recommendation = {
  issue?: string;
  priority?: string;
  timestamp?: number;
  suggestion?: string;
};

type Scene = {
  scene?: number;
  start?: number;
  end?: number;
  duration?: number;
};

type VisualScene = {
  scene?: number;
  start?: number;
  end?: number;
  purpose?: string;
  visual_description?: string;
  visual_quality?: string;
  actions?: string[];
  objects?: string[];
  on_screen_text?: string[];
};

type ReportContent = {
  scores?: {
    content_clarity?: ScoreDetail;
    audio_and_speech?: ScoreDetail;
    hook_effectiveness?: ScoreDetail;
    visual_storytelling?: ScoreDetail;
    engagement_potential?: ScoreDetail;
  };
  summary?: string;
  strengths?: string[];
  weaknesses?: string[];
  limitations?: string[];
  final_verdict?: string;
  overall_score?: number;
  recommendations?: Recommendation[];
};

type AnalysisReport = {
  id?: string;
  video_id?: string;
  status?: string;
  transcript?: string;
  started_at?: string;
  completed_at?: string;
  created_at?: string;
  report?: {
    report?: ReportContent;
    scenes?: Scene[];
    metadata?: {
      duration?: number;
      width?: number;
      height?: number;
      size_bytes?: number;
      video_codec?: string;
      format?: string;
      fps?: string;
    };
    frame_count?: number;
    scene_count?: number;
    transcription?: {
      full_text?: string;
      language?: string;
    };
    visual_analysis?: VisualScene[];
    visual_analysis_errors?: string[];
  };
};

const scoreItems = [
  {
    key: "hook_effectiveness",
    label: "Hook effectiveness",
    description: "How effectively the video captures attention.",
  },
  {
    key: "visual_storytelling",
    label: "Visual storytelling",
    description: "How well the visuals communicate a story.",
  },
  {
    key: "content_clarity",
    label: "Content clarity",
    description: "How clearly the message is communicated.",
  },
  {
    key: "audio_and_speech",
    label: "Audio & speech",
    description: "Speech and audio contribution.",
  },
  {
    key: "engagement_potential",
    label: "Engagement potential",
    description: "Potential to hold audience interest.",
  },
] as const;

function formatTime(seconds?: number): string {
  if (seconds === undefined || !Number.isFinite(seconds)) {
    return "00:00";
  }

  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

function formatDuration(seconds?: number): string {
  if (seconds === undefined || !Number.isFinite(seconds)) {
    return "N/A";
  }

  return `${seconds.toFixed(1)} sec`;
}

function formatFileSize(bytes?: number): string {
  if (bytes === undefined || !Number.isFinite(bytes)) {
    return "N/A";
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getScoreColor(score?: number): string {
  if (score === undefined) return "text-[#9292a8]";
  if (score >= 8) return "text-emerald-400";
  if (score >= 6) return "text-cyan-300";
  if (score >= 4) return "text-amber-300";
  return "text-red-400";
}

function getPriorityColor(priority?: string): string {
  const value = priority?.toLowerCase();

  if (value === "high") {
    return "border-red-400/20 bg-red-400/10 text-red-300";
  }

  if (value === "low") {
    return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
  }

  return "border-amber-400/20 bg-amber-400/10 text-amber-300";
}

function getStatusStyle(status?: string) {
  switch (status?.toLowerCase()) {
    case "completed":
    case "complete":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

    case "processing":
    case "pending":
      return "border-amber-400/20 bg-amber-400/10 text-amber-300";

    case "failed":
    case "error":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    default:
      return "border-white/10 bg-white/[0.04] text-[#aaaabe]";
  }
}

function ScoreCard({
  label,
  description,
  score,
  reason,
}: {
  label: string;
  description: string;
  score?: number;
  reason?: string;
}) {
  const validScore =
    score !== undefined && Number.isFinite(score)
      ? Math.min(10, Math.max(0, score))
      : undefined;

  return (
    <div className="glass-panel rounded-2xl p-5 transition hover:-translate-y-1 hover:border-violet-400/20">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">{label}</h3>
          <p className="mt-1 text-xs leading-5 text-[#85859c]">
            {description}
          </p>
        </div>

        <span
          className={`shrink-0 text-2xl font-bold ${getScoreColor(
            validScore
          )}`}
        >
          {validScore !== undefined ? `${validScore}/10` : "N/A"}
        </span>
      </div>

      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-700"
          style={{
            width: `${validScore !== undefined ? validScore * 10 : 0}%`,
          }}
        />
      </div>

      {reason && (
        <p className="mt-4 text-xs leading-5 text-[#a2a2b6]">
          {reason}
        </p>
      )}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-400">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm text-[#9292a8]">{description}</p>
      )}
    </div>
  );
}

export default function AnalysisPage() {
  const params = useParams<{ id: string }>();
  const analysisId = params.id;

  const [analysis, setAnalysis] = useState<AnalysisReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!analysisId) return;

    const controller = new AbortController();

    async function fetchAnalysis() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/v1/analyses/${encodeURIComponent(analysisId)}`,
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.error ||
              data?.message ||
              "Unable to retrieve this analysis."
          );
        }

        if (!data || typeof data !== "object") {
          throw new Error("The server returned an invalid analysis report.");
        }

        setAnalysis(data as AnalysisReport);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading the report."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchAnalysis();

    return () => controller.abort();
  }, [analysisId]);

  const report = analysis?.report?.report;
  const scores = report?.scores;
  const metadata = analysis?.report?.metadata;
  const visualScenes = analysis?.report?.visual_analysis ?? [];
  const scenes = analysis?.report?.scenes ?? [];
  const recommendations = report?.recommendations ?? [];
  const strengths = report?.strengths ?? [];
  const weaknesses = report?.weaknesses ?? [];
  const limitations = report?.limitations ?? [];

  const transcript =
    analysis?.report?.transcription?.full_text ||
    analysis?.transcript ||
    "";

  const overallScore = report?.overall_score;

  // Loading state
  if (loading) {
    return (
      <main className="app-background flex min-h-screen items-center justify-center px-5 text-white">
        <div className="ambient-glow ambient-glow-purple" />
        <div className="relative z-10 text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-violet-400" />
          <h1 className="mt-6 text-xl font-semibold">
            Preparing your report
          </h1>
          <p className="mt-2 text-sm text-[#9292a8]">
            Vyralix is retrieving your video insights...
          </p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !analysis) {
    return (
      <main className="app-background flex min-h-screen items-center justify-center px-5 text-white">
        <div className="glass-panel relative z-10 w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/10 text-2xl text-red-300">
            !
          </div>

          <h1 className="mt-5 text-xl font-semibold">
            Couldn't load your report
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#9292a8]">
            {error || "The requested analysis could not be found."}
          </p>

          <div className="mt-7 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Try again
            </button>

            <Link
              href="/analyze"
              className="rounded-xl border border-white/10 px-5 py-3 text-sm text-[#c0c0d0] transition hover:border-violet-400/30 hover:text-white"
            >
              Upload video
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="app-background min-h-screen text-white">
      <div className="ambient-glow ambient-glow-purple" />
      <div className="ambient-glow ambient-glow-blue" />

      <div className="relative z-10 mx-auto max-w-[1250px] px-5 py-7 sm:px-8 lg:py-10">
        {/* Header */}
        {/* Header */}
        <header className="mb-10 flex justify-end gap-3">
         <Link
              href="/"
               className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-[#aaaabe] transition hover:border-violet-400/30 hover:text-white"
                  >
              ← Overview
           </Link>

                 <Link
                href="/analyze"
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                      >
                    + New analysis
                   </Link>
                    </header>

        {/* Page heading */}
        <section className="animate-fade-up mb-9">
          <div className="flex flex-wrap items-center gap-3">
            <span
                className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${getStatusStyle(
                  analysis.status
                  )}`}
                  >
                  {analysis.status || "Analysis report"}
              </span>

            <span className="text-xs text-[#77778e]">
              Analysis ID: {analysis.id || analysisId}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
            Your video{" "}
            <span className="text-gradient">intelligence report.</span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#9292a8]">
            Here's what Vyralix discovered about your video's visuals,
            storytelling, audio, and engagement potential.
          </p>
        </section>

        {/* Overall score and video stats */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-1">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

            <p className="relative text-xs font-medium uppercase tracking-[0.15em] text-[#9292a8]">
              Overall performance
            </p>

            <div className="relative mt-5 flex items-end gap-2">
              <span className="text-6xl font-bold tracking-tight text-white">
                {overallScore ?? "—"}
              </span>
              <span className="mb-2 text-lg text-[#85859c]">/100</span>
            </div>

            <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-400 to-cyan-400"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, overallScore ?? 0)
                  )}%`,
                }}
              />
            </div>

            <p className="relative mt-4 text-xs leading-5 text-[#9292a8]">
              {report?.final_verdict ||
                "Your overall video performance assessment."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-2">
            {[
              {
                label: "Video duration",
                value: formatDuration(metadata?.duration),
                icon: "◷",
              },
              {
                label: "Scenes detected",
                value: analysis.report?.scene_count ?? scenes.length,
                icon: "▤",
              },
              {
                label: "Frames analyzed",
                value: analysis.report?.frame_count ?? "N/A",
                icon: "▧",
              },
              {
                label: "File size",
                value: formatFileSize(metadata?.size_bytes),
                icon: "◈",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="glass-panel rounded-2xl p-5 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#9292a8]">
                    {item.label}
                  </span>
                  <span className="text-lg text-violet-300">
                    {item.icon}
                  </span>
                </div>

                <p className="mt-4 text-2xl font-semibold text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Performance breakdown */}
        <section className="mt-12">
          <SectionHeading
            eyebrow="Performance breakdown"
            title="What makes up your score?"
            description="A closer look at the five dimensions of your video."
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {scoreItems.map((item) => {
              const score = scores?.[item.key];

              return (
                <ScoreCard
                  key={item.key}
                  label={item.label}
                  description={item.description}
                  score={score?.score}
                  reason={score?.reason}
                />
              );
            })}
          </div>
        </section>

        {/* AI summary */}
        {report?.summary && (
          <section className="mt-12">
            <SectionHeading
              eyebrow="AI overview"
              title="The bigger picture"
              description="Vyralix's understanding of your content."
            />

            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-400/10 text-lg text-violet-300">
                  ✦
                </div>
                <span className="text-sm font-semibold text-white">
                  AI-generated summary
                </span>
              </div>

              <p className="text-sm leading-7 text-[#b7b7c8]">
                {report.summary}
              </p>
            </div>
          </section>
        )}

        {/* Strengths and weaknesses */}
        <section className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="What's working"
              title="Strengths"
              description="Elements that contribute positively to your video."
            />

            <div className="glass-panel h-full rounded-2xl p-5">
              {strengths.length > 0 ? (
                <ul className="space-y-4">
                  {strengths.map((item, index) => (
                    <li key={`${index}-${item}`} className="flex gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-xs text-emerald-300">
                        ✓
                      </span>
                      <p className="text-sm leading-6 text-[#b7b7c8]">
                        {item}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#9292a8]">
                  No strengths were provided in this report.
                </p>
              )}
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Room to improve"
              title="Weaknesses"
              description="Areas that could benefit from improvement."
            />

            <div className="glass-panel h-full rounded-2xl p-5">
              {weaknesses.length > 0 ? (
                <ul className="space-y-4">
                  {weaknesses.map((item, index) => (
                    <li key={`${index}-${item}`} className="flex gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 text-xs text-amber-300">
                        !
                      </span>
                      <p className="text-sm leading-6 text-[#b7b7c8]">
                        {item}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#9292a8]">
                  No weaknesses were provided in this report.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Recommendations */}
        <section className="mt-12">
          <SectionHeading
            eyebrow="Next steps"
            title="AI recommendations"
            description="Actionable suggestions to improve your next video."
          />

          {recommendations.length > 0 ? (
            <div className="space-y-4">
              {recommendations.map((item, index) => (
                <div
                  key={`${index}-${item.issue || "recommendation"}`}
                  className="glass-panel rounded-2xl p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                        Recommendation {index + 1}
                      </span>

                      {item.timestamp !== undefined && (
                        <span className="rounded-lg border border-white/10 bg-white/[0.035] px-2.5 py-1 text-[11px] text-[#aaaabe]">
                          {formatTime(item.timestamp)}
                        </span>
                      )}
                    </div>

                    <span
                      className={`rounded-lg border px-2.5 py-1 text-[10px] font-semibold uppercase ${getPriorityColor(
                        item.priority
                      )}`}
                    >
                      {item.priority || "Medium"} priority
                    </span>
                  </div>

                  {item.issue && (
                    <h3 className="mt-4 text-sm font-semibold text-white">
                      {item.issue}
                    </h3>
                  )}

                  {item.suggestion && (
                    <p className="mt-2 text-sm leading-6 text-[#a5a5ba]">
                      {item.suggestion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-6 text-sm text-[#9292a8]">
              No recommendations were provided for this video.
            </div>
          )}
        </section>

        {/* Scene breakdown */}
        <section className="mt-12">
          <SectionHeading
            eyebrow="Visual intelligence"
            title="Scene-by-scene breakdown"
            description="Explore what Vyralix identified throughout your video."
          />

          {visualScenes.length > 0 ? (
            <div className="space-y-4">
              {visualScenes.map((scene, index) => (
                <div
                  key={`${scene.scene ?? index}-${scene.start ?? index}`}
                  className="glass-panel rounded-2xl p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold text-white">
                      Scene {scene.scene ?? index + 1}
                    </h3>

                    <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs text-violet-300">
                      {formatTime(scene.start)} – {formatTime(scene.end)}
                    </span>
                  </div>

                  {scene.visual_description && (
                    <p className="mt-4 text-sm leading-6 text-[#b7b7c8]">
                      {scene.visual_description}
                    </p>
                  )}

                  {scene.purpose && (
                    <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                        Scene purpose
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#a5a5ba]">
                        {scene.purpose}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {scene.objects && scene.objects.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#77778e]">
                          Objects detected
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {scene.objects.map((object, objectIndex) => (
                            <span
                              key={`${objectIndex}-${object}`}
                              className="rounded-lg border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 text-xs text-[#b7b7c8]"
                            >
                              {object}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {scene.actions && scene.actions.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#77778e]">
                          Actions detected
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {scene.actions.map((action, actionIndex) => (
                            <span
                              key={`${actionIndex}-${action}`}
                              className="rounded-lg border border-cyan-400/10 bg-cyan-400/[0.05] px-2.5 py-1 text-xs text-cyan-200"
                            >
                              {action}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {scene.on_screen_text &&
                    scene.on_screen_text.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#77778e]">
                          On-screen text
                        </p>
                        <p className="mt-2 text-sm text-[#a5a5ba]">
                          {scene.on_screen_text.join(" · ")}
                        </p>
                      </div>
                    )}

                  {scene.visual_quality && (
                    <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs leading-5 text-[#85859c]">
                      Visual quality: {scene.visual_quality}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : scenes.length > 0 ? (
            <div className="glass-panel rounded-2xl p-5">
              <div className="space-y-4">
                {scenes.map((scene, index) => (
                  <div
                    key={`${scene.scene ?? index}-${scene.start ?? index}`}
                    className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-4 last:border-0 last:pb-0"
                  >
                    <span className="text-sm text-white">
                      Scene {scene.scene ?? index + 1}
                    </span>

                    <span className="text-xs text-[#9292a8]">
                      {formatTime(scene.start)} – {formatTime(scene.end)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-6 text-sm text-[#9292a8]">
              No scene information is available for this analysis.
            </div>
          )}
        </section>

        {/* Transcript */}
        <section className="mt-12">
          <SectionHeading
            eyebrow="Audio intelligence"
            title="Speech transcript"
            description="Recognized speech extracted from your video."
          />

          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-white">
                Transcription
              </span>

              <span className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                {analysis.report?.transcription?.language || "Audio"}
              </span>
            </div>

            {transcript ? (
              <p className="mt-5 text-sm leading-7 text-[#b7b7c8]">
                "{transcript}"
              </p>
            ) : (
              <p className="mt-5 text-sm text-[#9292a8]">
                No speech transcript is available for this video.
              </p>
            )}
          </div>
        </section>

        {/* Limitations */}
        {limitations.length > 0 && (
          <section className="mt-12">
            <SectionHeading
              eyebrow="Transparency"
              title="Analysis limitations"
              description="Important context about this report."
            />

            <div className="rounded-2xl border border-amber-400/15 bg-amber-400/[0.04] p-5">
              <ul className="space-y-3">
                {limitations.map((item, index) => (
                  <li
                    key={`${index}-${item}`}
                    className="flex gap-3 text-sm leading-6 text-[#b7b7c8]"
                  >
                    <span className="text-amber-300">!</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Metadata */}
        <section className="mt-12">
          <SectionHeading
            eyebrow="Technical details"
            title="Video metadata"
          />

          <div className="glass-panel grid grid-cols-2 gap-5 rounded-2xl p-5 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { label: "Resolution", value: metadata?.width && metadata?.height ? `${metadata.width} × ${metadata.height}` : "N/A" },
              { label: "Video codec", value: metadata?.video_codec || "N/A" },
              { label: "Frame rate", value: metadata?.fps || "N/A" },
              { label: "Format", value: metadata?.format || "N/A" },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[10px] uppercase tracking-wider text-[#77778e]">
                  {item.label}
                </p>
                <p className="mt-2 break-words text-sm font-medium text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[#66667e]">
            © 2026 Vyralix. Video intelligence, reimagined.
          </p>

          <Link
            href="/analyze"
            className="text-xs font-medium text-violet-300 transition hover:text-white"
          >
            Analyze another video →
          </Link>
        </footer>
      </div>
    </main>
  );
}
