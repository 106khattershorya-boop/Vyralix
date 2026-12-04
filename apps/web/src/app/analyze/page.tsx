
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { DragEvent, ChangeEvent } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".mp4", ".mov", ".webm"];

type UploadResponse = {
  video_id?: string;
  analysis_id?: string;
  status?: string;
  message?: string;
  error?: string;
};

export default function AnalyzePage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function validateFile(selected: File): boolean {
    const lastDot = selected.name.lastIndexOf(".");
    const extension =
      lastDot >= 0
        ? selected.name.substring(lastDot).toLowerCase()
        : "";

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError("Please select an MP4, MOV, or WebM video.");
      return false;
    }

    if (selected.size === 0) {
      setError("The selected video is empty.");
      return false;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError("Video size must be 100 MB or less.");
      return false;
    }

    setError("");
    setFile(selected);
    return true;
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];

    if (selected) validateFile(selected);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) validateFile(droppedFile);
  }

  async function handleAnalyze() {
    if (!file || loading) return;

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("video", file);

      const response = await fetch(`${API_URL}/api/v1/videos`, {
        method: "POST",
        body: formData,
      });

      const data: UploadResponse = await response
        .json()
        .catch(() => ({} as UploadResponse));

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.message ||
            `Upload failed with status ${response.status}.`
        );
      }

      if (!data.analysis_id) {
        throw new Error(
          "The server did not return an analysis ID. Please try again."
        );
      }

      const HISTORY_KEY = "vyralix_analysis_history";

      const existingHistory = JSON.parse(
        localStorage.getItem(HISTORY_KEY) || "[]"
      ) as string[];

      const updatedHistory = [
        data.analysis_id,
        ...existingHistory.filter((id) => id !== data.analysis_id),
      ];

      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));

      router.push(`/analysis/${data.analysis_id}`);
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Something went wrong while uploading your video."
            );
            setLoading(false);
          }
        }

        function removeFile() {
          if (loading) return;

          setFile(null);
          setError("");

          if (inputRef.current) inputRef.current.value = "";
        }

        function formatSize(bytes: number): string {
          return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        }

  return (
    <main className="app-background relative min-h-screen text-white">
      <div className="ambient-glow ambient-glow-purple" />
      <div className="ambient-glow ambient-glow-blue" />

      <div className="relative z-10 mx-auto min-h-screen max-w-[1100px] px-5 py-8 sm:px-8 lg:py-12">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
              Workspace / Analyze
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Video analysis
            </h1>
          </div>

          <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-1.5 text-xs text-emerald-300">
            AI engine ready
          </span>
        </header>

        <section className="animate-fade-up mb-9 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-violet-300">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]" />
            Multimodal video intelligence
          </div>

          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            Let's analyze your{" "}
            <span className="text-gradient">next video.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#9999ae] sm:text-base">
            Upload your content and let Vyralix uncover the visual,
            audio, and storytelling insights behind every frame.
          </p>
        </section>

        <section className="glass-panel animate-fade-up delay-100 rounded-3xl p-5 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Upload your video</h3>
              <p className="mt-1 text-xs text-[#9292a8]">
                Select a video from your device to begin.
              </p>
            </div>

            <div className="hidden rounded-lg border border-white/[0.08] bg-white/[0.035] px-3 py-2 text-xs text-[#9292a8] sm:block">
              Maximum 100 MB
            </div>
          </div>

          {!file ? (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`group flex min-h-[310px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition-all duration-300 sm:min-h-[350px] ${
                dragging
                  ? "border-violet-400 bg-violet-500/10 shadow-[0_0_40px_rgba(139,92,246,0.12)]"
                  : "border-violet-400/25 bg-gradient-to-br from-violet-500/[0.06] to-cyan-500/[0.025] hover:border-violet-400/50 hover:bg-violet-500/[0.08]"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
                className="hidden"
                onChange={handleFileChange}
              />

              <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 text-violet-300 shadow-[0_0_40px_rgba(139,92,246,0.12)] transition group-hover:scale-105">
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M12 16V4m-5 5 5-5 5 5" />
                  <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                </svg>
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
              </div>

              <h3 className="text-lg font-semibold text-white">
                Drop your video here
              </h3>
              <p className="mt-2 text-sm text-[#9292a8]">
                or click to browse files
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {["MP4", "MOV", "WEBM"].map((format) => (
                  <span
                    key={format}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.035] px-3 py-1.5 text-[10px] font-medium tracking-wider text-[#aaaabe]"
                  >
                    {format}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-[11px] text-[#707087]">
                Maximum file size: 100 MB
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-violet-400/20 bg-[#0b0a17]/70 p-4 sm:p-5">
              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black sm:w-[260px]">
                  {preview && (
                    <video
                      src={preview}
                      controls
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">
                        {file.name}
                      </p>
                      <p className="mt-2 text-xs text-[#9292a8]">
                        {formatSize(file.size)} · Video selected
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={removeFile}
                      disabled={loading}
                      className="shrink-0 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#aaaabe] transition hover:border-red-400/30 hover:text-red-300 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" />
                  </div>

                  <p className="mt-2 text-[11px] text-emerald-400">
                    Ready for analysis
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-6 sm:flex-row">
            <div className="flex items-center gap-2 text-xs text-[#85859c]">
              <span className="text-cyan-300">✦</span>
              Your original video is temporarily processed and not stored.
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!file || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_5px_25px_rgba(124,58,237,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(139,92,246,0.4)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 sm:w-auto"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analyzing video...
                </>
              ) : (
                <>
                  Analyze video
                  <span>→</span>
                </>
              )}
            </button>
          </div>

          {loading && (
            <p className="mt-4 text-center text-xs text-[#9292a8]">
              Processing can take several minutes depending on video length.
              Please keep this page open.
            </p>
          )}
        </section>

        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              number: "01",
              title: "Visual intelligence",
              description: "Scenes, objects, actions and composition.",
            },
            {
              number: "02",
              title: "Audio understanding",
              description: "Speech transcription and audio insights.",
            },
            {
              number: "03",
              title: "Actionable report",
              description: "Content scores and timestamped suggestions.",
            },
          ].map((item) => (
            <div key={item.number} className="glass-panel rounded-2xl p-5">
              <span className="text-xs font-semibold tracking-wider text-violet-400">
                {item.number}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-5 text-[#9292a8]">
                {item.description}
              </p>
            </div>
          ))}
        </section>

        <footer className="mt-10 border-t border-white/[0.06] py-5 text-center text-xs text-[#66667e]">
          © 2026 Vyralix. Video intelligence, reimagined.
        </footer>
      </div>
    </main>
  );
}
