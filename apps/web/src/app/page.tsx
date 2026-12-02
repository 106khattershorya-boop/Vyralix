
const navigation = [
  { label: "Overview", icon: "grid", active: true },
  { label: "Analyze Video", icon: "scan" },
  { label: "My Videos", icon: "video" },
  { label: "Insights", icon: "sparkles" },
  { label: "Settings", icon: "settings" },
];

const analyses = [
  {
    title: "Summer Vibes",
    category: "Lifestyle",
    date: "2 hours ago",
    duration: "00:42",
    score: 92,
    color: "green",
    thumbnail: "linear-gradient(135deg, #315c64, #e7a66c, #332d4f)",
    symbol: "☀",
  },
  {
    title: "City After Dark",
    category: "Cinematic",
    date: "Yesterday",
    duration: "00:38",
    score: 84,
    color: "purple",
    thumbnail: "linear-gradient(135deg, #152b4d, #7555a7, #d58a72)",
    symbol: "◈",
  },
  {
    title: "A Day With My Dog",
    category: "Lifestyle",
    date: "2 days ago",
    duration: "00:56",
    score: 76,
    color: "cyan",
    thumbnail: "linear-gradient(135deg, #b77c45, #d9c4a2, #49634b)",
    symbol: "✦",
  },
];

const performance = [
  { day: "Mon", viral: 42, engagement: 32 },
  { day: "Tue", viral: 55, engagement: 39 },
  { day: "Wed", viral: 49, engagement: 64 },
  { day: "Thu", viral: 61, engagement: 43 },
  { day: "Fri", viral: 78, engagement: 66 },
  { day: "Sat", viral: 67, engagement: 53 },
  { day: "Sun", viral: 84, engagement: 62 },
];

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
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    scan: (
      <>
        <path d="M4 8V5a1 1 0 0 1 1-1h3" />
        <path d="M16 4h3a1 1 0 0 1 1 1v3" />
        <path d="M20 16v3a1 1 0 0 1-1 1h-3" />
        <path d="M8 20H5a1 1 0 0 1-1-1v-3" />
        <path d="m10 8 6 4-6 4V8Z" />
      </>
    ),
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
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.3a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9h-.3a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2v-.3a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.3a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    play: <path d="m9 6 10 6-10 6V6Z" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    trend: (
      <>
        <path d="m3 17 6-6 4 4 8-9" />
        <path d="M15 6h6v6" />
      </>
    ),
    zap: <path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    upload: (
      <>
        <path d="M12 16V4m-5 5 5-5 5 5" />
        <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </>
    ),
    lightbulb: (
      <>
        <path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.75c.6.4 1 1.1 1 1.75h6c0-.65.4-1.35 1-1.75A7 7 0 0 0 12 2Z" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] ?? paths.sparkles}</svg>;
}

function MetricCard({
  title,
  value,
  suffix,
  change,
  icon,
  accent,
  data,
}: {
  title: string;
  value: string;
  suffix?: string;
  change: string;
  icon: string;
  accent: string;
  data: number[];
}) {
  const points = data
    .map((point, index) => `${index * 25},${36 - point * 0.32}`)
    .join(" ");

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

        <span className="flex items-center gap-1 rounded-full border border-emerald-400/10 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
          <Icon name="trend" size={13} />
          {change}
        </span>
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
      </div>

      <svg
        className="pointer-events-none absolute bottom-0 right-0 h-16 w-32 opacity-75"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={`metric-${title.replace(/\s/g, "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity=".35" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline
          points={points}
          fill="none"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

function PerformanceChart() {
  const chartWidth = 700;
  const chartHeight = 220;
  const x = (index: number) => 10 + index * 110;
  const y = (value: number) => chartHeight - value * 1.9;

  const viralPath = performance
    .map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(point.viral)}`)
    .join(" ");

  const engagementPath = performance
    .map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(point.engagement)}`)
    .join(" ");

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Performance overview
          </h2>
          <p className="mt-1 text-sm text-[#9292a8]">
            Your content performance at a glance
          </p>
        </div>

        <div className="flex rounded-xl border border-white/[0.07] bg-white/[0.025] p-1 text-xs">
          <button className="rounded-lg bg-violet-500/20 px-3 py-2 text-violet-300">
            7 days
          </button>
          <button className="px-3 py-2 text-[#9292a8] transition hover:text-white">
            30 days
          </button>
          <button className="px-3 py-2 text-[#9292a8] transition hover:text-white">
            90 days
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-5 text-xs text-[#a4a4b8]">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]" />
          Content score
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
          Engagement
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 730 260"
          className="w-full"
          role="img"
          aria-label="Illustrative weekly content score and engagement chart"
        >
          <defs>
            <linearGradient id="viralFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity=".20" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="engagementFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity=".13" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
            <filter id="chartGlow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1="38"
                y1={chartHeight - tick * 1.9}
                x2={chartWidth}
                y2={chartHeight - tick * 1.9}
                stroke="rgba(255,255,255,0.065)"
                strokeDasharray="4 6"
              />
              <text
                x="0"
                y={chartHeight - tick * 1.9 + 4}
                fill="#77778f"
                fontSize="11"
              >
                {tick}
              </text>
            </g>
          ))}

          <path
            d={`${viralPath} L ${x(6)} ${chartHeight} L ${x(0)} ${chartHeight} Z`}
            fill="url(#viralFill)"
          />
          <path
            d={`${engagementPath} L ${x(6)} ${chartHeight} L ${x(0)} ${chartHeight} Z`}
            fill="url(#engagementFill)"
          />

          <path
            d={viralPath}
            fill="none"
            stroke="#a78bfa"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#chartGlow)"
          />
          <path
            d={engagementPath}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {performance.map((point, index) => (
            <g key={point.day}>
              <circle
                cx={x(index)}
                cy={y(point.viral)}
                r="4"
                fill="#c4b5fd"
                stroke="#151329"
                strokeWidth="2"
              />
              <text
                x={x(index)}
                y="246"
                textAnchor="middle"
                fill="#9292a8"
                fontSize="11"
              >
                {point.day}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function AnalysisRow({
  item,
}: {
  item: (typeof analyses)[number];
}) {
  const scoreColor =
    item.color === "green"
      ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/15"
      : item.color === "cyan"
        ? "text-cyan-300 bg-cyan-400/10 border-cyan-400/15"
        : "text-violet-300 bg-violet-400/10 border-violet-400/15";

  return (
    <div className="group flex items-center gap-3 border-b border-white/[0.055] py-3.5 last:border-0">
      <div
        className="relative flex h-[58px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10"
        style={{ background: item.thumbnail }}
      >
        <div className="absolute inset-0 bg-black/15" />
        <span className="relative text-2xl text-white/90">{item.symbol}</span>
        <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1 text-[9px] text-white">
          {item.duration}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-medium text-white transition group-hover:text-violet-300">
          {item.title}
        </h3>
        <p className="mt-1 text-xs text-[#9292a8]">
          {item.category} <span className="px-1">·</span> {item.date}
        </p>
      </div>

      <div className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${scoreColor}`}>
        {item.score}/100
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="hidden w-[244px] shrink-0 flex-col border-r border-white/[0.07] bg-[#0a0915]/85 lg:flex">
      <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-7">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-[0_0_25px_rgba(139,92,246,0.35)]">
          <span className="text-xl font-black text-white">V</span>
        </div>
        <span className="text-xl font-semibold tracking-tight text-white">
          Vyralix<span className="text-violet-400">.</span>
        </span>
      </div>

      <div className="flex-1 px-4 py-7">
        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#686880]">
          Workspace
        </p>

        <nav className="space-y-1.5">
          {navigation.map((item) => (
            <a
              key={item.label}
              href="#"
              className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition-all duration-200 ${
                item.active
                  ? "border border-violet-400/20 bg-gradient-to-r from-violet-500/25 to-violet-500/[0.07] text-white shadow-[0_0_22px_rgba(139,92,246,0.08)]"
                  : "text-[#9696aa] hover:bg-white/[0.045] hover:text-white"
              }`}
            >
              <span className={item.active ? "text-violet-300" : "text-[#77778e] group-hover:text-violet-300"}>
                <Icon name={item.icon} size={19} />
              </span>
              {item.label}
              {item.active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
              )}
            </a>
          ))}
        </nav>

        <div className="mt-10 rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.12] via-[#171329]/80 to-cyan-500/[0.06] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-300">
              <Icon name="zap" size={19} />
            </div>
            <span className="rounded-full border border-violet-400/20 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-violet-300">
              AI Studio
            </span>
          </div>
          <p className="text-sm font-semibold text-white">
            Your creative edge
          </p>
          <p className="mt-1.5 text-xs leading-5 text-[#9292a8]">
            Turn your videos into meaningful insights.
          </p>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[76%] rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" />
          </div>
          <p className="mt-2 text-[10px] text-[#85859c]">
            AI-powered video intelligence
          </p>
        </div>
      </div>

      <div className="border-t border-white/[0.07] p-4">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-400/30 bg-gradient-to-br from-violet-500/40 to-cyan-500/20 text-sm font-semibold text-white">
            Y
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              Creator Workspace
            </p>
            <p className="truncate text-xs text-[#85859c]">
              Personal account
            </p>
          </div>
          <Icon name="settings" size={17} />
        </div>
      </div>
    </aside>
  );
}

export default function Home() {
  return (
    <main className="app-background min-h-screen text-white">
      <div className="ambient-glow ambient-glow-purple" />
      <div className="ambient-glow ambient-glow-blue" />

      <div className="relative z-10 flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          {/* Top navigation */}
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-white/[0.07] bg-[#090914]/75 px-5 backdrop-blur-2xl sm:px-8 lg:px-10">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                aria-label="Open navigation"
                className="rounded-xl border border-white/10 p-2 text-[#aaaabe] lg:hidden"
              >
                <Icon name="menu" />
              </button>

              <div className="relative w-full max-w-[440px]">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#85859c]">
                  <Icon name="search" size={18} />
                </span>
                <input
                  type="search"
                  placeholder="Search videos, insights..."
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#707087] focus:border-violet-400/40 focus:bg-white/[0.055] focus:shadow-[0_0_20px_rgba(139,92,246,0.08)]"
                />
                <span className="absolute right-3 top-1/2 hidden -translate-y-1/2 text-[10px] text-[#686880] sm:block">
                  Ctrl K
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              <button
                aria-label="Theme"
                className="hidden h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-[#c4b5fd] transition hover:border-violet-400/30 hover:bg-violet-500/10 sm:flex"
              >
                <Icon name="sun" size={19} />
              </button>
              <button
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-[#a5a5b9] transition hover:text-white"
              >
                <Icon name="bell" size={19} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-[#111020] bg-violet-400" />
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-400/30 bg-gradient-to-br from-violet-500 to-cyan-500 text-sm font-bold text-white shadow-[0_0_20px_rgba(139,92,246,0.2)]">
                Y
              </div>
            </div>
          </header>

          {/* Main dashboard */}
          <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            {/* Welcome */}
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

              <button className="group flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 text-sm font-semibold text-white shadow-[0_5px_25px_rgba(124,58,237,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(139,92,246,0.4)]">
                <Icon name="upload" size={18} />
                Analyze new video
                <Icon name="arrow" size={17} />
              </button>
            </section>

            {/* Metric cards */}
            <section className="animate-fade-up delay-100 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Videos analyzed"
                value="48"
                change="+12%"
                icon="video"
                accent="#a78bfa"
                data={[25, 35, 28, 48, 42, 68, 78]}
              />
              <MetricCard
                title="Average content score"
                value="78.5"
                suffix="/100"
                change="+8%"
                icon="sparkles"
                accent="#c084fc"
                data={[30, 40, 33, 56, 47, 70, 82]}
              />
              <MetricCard
                title="High-potential videos"
                value="62%"
                change="+14%"
                icon="zap"
                accent="#fb7185"
                data={[22, 31, 27, 48, 45, 65, 82]}
              />
              <MetricCard
                title="Average video length"
                value="42"
                suffix="sec"
                change="+6%"
                icon="clock"
                accent="#22d3ee"
                data={[20, 28, 24, 45, 39, 60, 73]}
              />
            </section>

            {/* Chart and recent analysis */}
            <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
              <div className="glass-panel animate-fade-up delay-200 rounded-2xl p-5 sm:p-6">
                <PerformanceChart />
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
                  <button className="flex items-center gap-1 text-xs font-medium text-violet-300 transition hover:text-violet-200">
                    View all <Icon name="arrow" size={14} />
                  </button>
                </div>

                <div className="mt-3">
                  {analyses.map((item) => (
                    <AnalysisRow key={item.title} item={item} />
                  ))}
                </div>
              </div>
            </section>

            {/* Bottom insights */}
            <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.25fr]">
              <div className="glass-panel glass-panel-hover animate-fade-up delay-300 rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                      <Icon name="lightbulb" size={19} />
                    </div>
                    <h2 className="font-semibold text-white">AI insights</h2>
                  </div>
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1 text-[10px] font-medium text-violet-300">
                    Sample insight
                  </span>
                </div>

                <div className="mt-5 flex gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 text-violet-300 shadow-[0_0_25px_rgba(139,92,246,0.1)]">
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

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className="text-xs text-[#77778f]">
                    Based on content analysis principles
                  </span>
                  <button className="text-xs font-medium text-violet-300 hover:text-white">
                    Explore insights →
                  </button>
                </div>
              </div>

              <div className="gradient-border relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#20133c] via-[#151329] to-[#0e1c2b] p-6 sm:p-7">
                <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-[80px]" />
                <div className="pointer-events-none absolute -bottom-28 right-1/4 h-52 w-52 rounded-full bg-cyan-500/10 blur-[80px]" />

                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div className="max-w-md">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-violet-200">
                      <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-cyan-300" />
                      Your next creative move
                    </div>
                    <h2 className="text-2xl font-semibold leading-tight text-white sm:text-3xl">
                      Make every second <span className="text-gradient">count.</span>
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-[#b0aec7]">
                      Discover what works in your videos. Get meaningful
                      analysis and practical ways to improve your content.
                    </p>
                    <button className="mt-5 flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#171329] transition hover:bg-violet-100">
                      <Icon name="upload" size={17} />
                      Start analyzing
                      <Icon name="arrow" size={16} />
                    </button>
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
    </main>
  );
}
