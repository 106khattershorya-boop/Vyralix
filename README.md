
# Vyralix

**AI-powered intelligence for short-form video content.**

Vyralix is a multimodal video intelligence platform designed to help creators understand what makes their content engaging. By combining computer vision, audio analysis, and machine learning, Vyralix aims to transform videos into actionable insights that help creators make better content.

## Vision

Analyze short-form videos and deliver intelligent insights into:

- **Hook Strength** — Evaluate the effectiveness of the opening seconds.
- **Visual Intelligence** — Understand scenes, objects, and visual composition.
- **Audio Intelligence** — Analyze speech, sound, and audio context.
- **Content Understanding** — Assess clarity, context, and audience relevance.
- **Engagement Insights** — Identify pacing and retention opportunities.
- **AI Recommendations** — Generate actionable suggestions for improving content.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS |
| Backend | Go, Chi |
| Database | PostgreSQL, pgvector |
| Database Queries | sqlc, pgx |
| Messaging | NATS |
| Workflow Orchestration | Temporal |
| AI & Computer Vision | Python, PyTorch, OpenCV, FFmpeg |
| Speech Processing | Whisper |
| ML Experimentation | MLflow |
| Object Storage | Cloudflare R2 |
| Infrastructure | Docker, GitHub Actions |

## Architecture

Vyralix follows a modular monolith architecture with an event-driven approach as the system evolves.

- **Next.js** — User interface and application experience.
- **Go** — Core API, business logic, and orchestration.
- **PostgreSQL** — Persistent data and vector storage.
- **Python** — Specialized AI and video-processing workloads.
- **NATS & Temporal** — Asynchronous messaging and workflow orchestration.

## Project Structure

```text
vyralix/
├── apps/
│   ├── web/             # Next.js frontend
│   ├── api/             # Go backend
│   └── ai/              # Python AI services
├── packages/
│   └── contracts/
├── infrastructure/
├── .github/
├── compose.yaml
├── .env.example
└── README.md
```

## Development Status

Vyralix is currently in its foundation phase.

- [x] Monorepo structure
- [x] Next.js application setup
- [x] Go API with Chi
- [x] PostgreSQL integration
- [x] Database connection pooling
- [x] Health endpoints and tests
- [x] Environment configuration
- [ ] SQL schema and sqlc integration
- [ ] Event-driven backend
- [ ] Video processing pipeline
- [ ] Multimodal AI engine
- [ ] Viral intelligence and scoring
- [ ] Analytics dashboard

## Roadmap

1. **Foundation** — Application architecture, database, API, and infrastructure.
2. **Backend Infrastructure** — Messaging, event contracts, and durable workflows.
3. **Video Intelligence** — Video ingestion, metadata extraction, and processing.
4. **Multimodal AI** — Visual, audio, and speech understanding.
5. **Viral Intelligence** — Feature engineering, scoring, and predictive insights.
6. **Product Experience** — Analytics, reports, and AI-powered recommendations.

## Getting Started

```bash
git clone https://github.com/106khattershorya-boop/Vyralix.git
cd Vyralix
```

Configure your environment:

```bash
cp .env.example .env
```

Start the database:

```bash
docker compose up -d postgres
```

Run the Go API:

```bash
cd apps/api
go mod download
go test ./...
go run ./cmd/api
```

## License

All rights reserved. No open-source license has been applied yet.
