
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".mp4", ".mov", ".webm"];

type UploadResult = {
  video_id?: string;
  analysis_id?: string;
  status?: string;
  message?: string;
};

export default function AnalyzePage() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<UploadResult | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function validateFile(selected: File) {
    const extension = selected.name
      .substring(selected.name.lastIndexOf("."))
      .toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError("Please select an MP4, MOV, or WebM video.");
      return false;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError("Video size must be 100 MB or less.");
      return false;
    }

    if (selected.size === 0) {
      setError("The selected video is empty.");
      return false;
    }

    setError("");
    setResult(null);
    setFile(selected);
    return true;
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files[0];

    if (droppedFile) validateFile(droppedFile);
  }

  async function handleAnalyze() {
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("video", file);

      const response = await fetch(`${API_URL}/api/v1/videos`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Video analysis failed."
        );
      }

      setResult(data as UploadResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while uploading your video."
      );
    } finally {
      setLoading(false);
    }
  }

  function removeFile() {
    setFile(null);
    setResult(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function formatSize(bytes: number) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <main className="app-background min-h-screen text-white">
      <div className="ambient-glow ambient-glow-purple" />
      <div className="ambient-glow ambient-glow-blue" />

      <div className="relative z-10 mx-auto min-h-screen max-w-[1100px] px-5 py-7 sm:px-8 lg:py-10">

        {/* Header */}
        <header className="mb-12 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xl font-black shadow-[0_0_25px_rgba(139,92,246,0.35)]">
              V
            </div>
            <span className="text-xl font-semibold">
              Vyralix<span className="text-violet-400">.</span>
            </span>
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm text-[#aaaabe] transition hover:border-violet-400/30 hover:text-white"
          >
            ← Back to overview
          </Link>
        </header>

        {/* Page heading */}
        <section className="animate-fade-up mb-9 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.15em] text-violet-300">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]" />
            Multimodal video intelligence
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            Let's analyze your{" "}
            <span className="text-gradient">next video.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#9999ae] sm:text-base">
            Upload your content and let Vyralix uncover the visual,
            audio, and storytelling insights behind every frame.
          </p>
        </section>

        {/* Main upload panel */}
        <section className="glass-panel animate-fade-up delay-100 rounded-3xl p-5 sm:p-8">

          {!result ? (
            <>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    Upload your video
                  </h2>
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
                    onChange={(event) => {
                      const selected = event.target.files?.[0];
                      if (selected) validateFile(selected);
                    }}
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
                  Your original video is temporarily processed.
                </div>

                <button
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
            </>
          ) : (
            <div className="py-8 text-center sm:py-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-3xl text-emerald-300 shadow-[0_0_35px_rgba(52,211,153,0.12)]">
                ✓
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
                Analysis completed
              </p>

              <h2 className="mt-3 text-2xl font-semibold">
                Your video has been analyzed.
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#9292a8]">
                Vyralix has processed your video and saved its analysis.
                Your report is ready to retrieve.
              </p>

              <div className="mx-auto mt-7 max-w-lg rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left">
                <p className="text-xs text-[#9292a8]">Analysis ID</p>
                <p className="mt-1 break-all text-sm text-violet-300">
                  {result.analysis_id || "Not provided"}
                </p>
                <p className="mt-4 text-xs text-[#9292a8]">Video ID</p>
                <p className="mt-1 break-all text-sm text-violet-300">
                  {result.video_id || "Not provided"}
                </p>
                <p className="mt-4 text-xs text-[#9292a8]">Status</p>
                <p className="mt-1 text-sm capitalize text-emerald-400">
                  {result.status || "Completed"}
                </p>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  onClick={() => {
                    removeFile();
                  }}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Analyze another video
                </button>
                <Link
                  href="/"
                  className="rounded-xl border border-white/10 px-6 py-3 text-sm text-[#c0c0d0] transition hover:border-violet-400/30 hover:text-white"
                >
                  Back to overview
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Analysis information */}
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
            <div
              key={item.number}
              className="glass-panel rounded-2xl p-5"
            >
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
