# Vyralix

**Multimodal AI-powered intelligence for short-form video content.**

Vyralix is an AI-powered video intelligence platform that transforms short-form videos into actionable insights. By combining computer vision, speech recognition, audio processing, and large language models, Vyralix helps content creators understand their videos, evaluate content quality, and identify opportunities for improvement.

Upload a video and receive an in-depth analysis of its visual storytelling, opening hook, speech, content clarity, and engagement potential — along with practical, timestamp-based recommendations.

---

## Overview

Short-form video performance depends on multiple interconnected elements: the opening hook, visual composition, scene transitions, speech, pacing, and overall content clarity.

Vyralix analyzes these elements through a multimodal AI pipeline, combining information extracted from video frames and audio to generate a structured evaluation.

### Key Features

- **Video Intelligence** — Extract video metadata, detect scenes, and identify representative frames.
- **Hook Analysis** — Evaluate the effectiveness of a video's opening and its ability to capture attention.
- **Visual Understanding** — Analyze scenes, objects, on-screen text, actions, and visual composition.
- **Speech Transcription** — Convert spoken content into text using automatic speech recognition.
- **Content Analysis** — Evaluate clarity, storytelling, structure, and communication effectiveness.
- **Engagement Scoring** — Generate an explainable score based on multiple content-quality dimensions.
- **AI Recommendations** — Provide actionable suggestions with timestamps to improve specific parts of a video.
- **Analysis History** — Persist video metadata, transcripts, analysis reports, and results for later access.

---

## How It Works

Vyralix follows a multimodal video-analysis workflow.

1. **Video Upload** — The user uploads a supported video through the API.
2. **Metadata Extraction** — FFmpeg and FFprobe extract technical information such as duration, resolution, frame rate, and codec.
3. **Scene Detection** — PySceneDetect identifies scene boundaries and selects representative frames.
4. **Visual Analysis** — A vision-capable LLM analyzes extracted frames to understand visual content.
5. **Audio Transcription** — Faster-Whisper extracts spoken content and generates a transcript.
6. **Multimodal Evaluation** — The visual analysis and transcript are combined to evaluate content quality.
7. **Report Generation** — The system generates scores, strengths, weaknesses, insights, and timestamp-based recommendations.
8. **Persistence** — Structured analysis results and video metadata are stored in PostgreSQL.

---

## Analysis Dimensions

| Dimension | Description |
|---|---|
| Hook Effectiveness | Evaluates the opening seconds and attention-grabbing potential. |
| Visual Storytelling | Examines scene composition, visual communication, and storytelling. |
| Audio & Speech | Evaluates spoken content and audio-related insights. |
| Content Clarity | Assesses how clearly the video communicates its message. |
| Engagement Potential | Evaluates content characteristics that may influence viewer engagement. |

The overall engagement score is calculated from the evaluation dimensions. It is an AI-generated content assessment, not a prediction or guarantee of actual platform performance.

---

## System Architecture

Vyralix uses a modular architecture with separate services for application logic and AI-intensive workloads.

```text
                   ┌──────────────────────┐
                   │      Next.js Web     │
                   │   TypeScript + UI    │
                   └──────────┬───────────┘
                              │
                              ▼
                   ┌──────────────────────┐
                   │       Go API         │
                   │     Chi Router      │
                   │ Upload & Persistence│
                   └──────────┬───────────┘
                              │
                 ┌────────────┴────────────┐
                 │                         │
                 ▼                         ▼
      ┌────────────────────┐    ┌────────────────────┐
      │   Python AI Service│    │     PostgreSQL     │
      │                    │    │                    │
      │ Video Processing   │    │ Video Metadata     │
      │ Scene Detection    │    │ Analysis History   │
      │ Visual Analysis    │    │ Transcripts         │
      │ Speech Recognition │    │ Structured Reports │
      │ Report Generation  │    │                    │
      └────────────────────┘    └────────────────────┘
```

### Core Components

- **Web Application:** Next.js and TypeScript provide the application interface.
- **API Service:** Go and Chi handle HTTP requests, video uploads, application logic, and communication with the AI service.
- **AI Service:** Python handles video processing, scene detection, speech recognition, visual understanding, and report generation.
- **Database:** PostgreSQL stores video metadata and persistent analysis results.
- **Query Layer:** sqlc generates type-safe database access code, with pgx providing PostgreSQL connectivity.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Go, Chi |
| Database | PostgreSQL |
| Database Access | sqlc, pgx |
| AI Service | Python, FastAPI, Pydantic |
| Video Processing | FFmpeg, FFprobe, OpenCV |
| Scene Detection | PySceneDetect |
| Speech Recognition | Faster-Whisper |
| Visual Intelligence | Google Gemini |
| Infrastructure | Docker, Docker Compose |
| Version Control | Git, GitHub |

---

## Privacy & Temporary Processing

Vyralix is designed to avoid permanently retaining original video files.

- Uploaded videos are temporarily stored for processing.
- Extracted frames and audio are stored in temporary processing directories.
- Temporary media files are cleaned up after analysis.
- Stale temporary uploads are removed during service startup.
- Video metadata, transcripts, structured reports, and analysis history are persisted in PostgreSQL.

This separation allows analysis results to remain accessible without requiring permanent storage of the original media.

---

## Project Structure

```text
vyralix/
├── apps/
│   ├── web/                     # Next.js application
│   │   └── src/app/
│   │
│   ├── api/                     # Go API service
│   │   ├── cmd/api/
│   │   ├── internal/
│   │   │   ├── ai/
│   │   │   ├── config/
│   │   │   ├── database/
│   │   │   ├── handlers/
│   │   │   ├── health/
│   │   │   ├── repository/
│   │   │   ├── server/
│   │   │   └── storage/
│   │   ├── db/generated/
│   │   └── sql/
│   │
│   └── ai/                      # Python AI service
│       └── src/vyralix_ai/
│           ├── video.py
│           ├── audio.py
│           ├── scenes.py
│           ├── vision.py
│           ├── pipeline.py
│           ├── report.py
│           └── main.py
│
├── packages/
│   └── contracts/
│
├── infrastructure/
│   ├── docker/
│   └── postgres/
│
├── scripts/
├── compose.yaml
├── .env.example
└── README.md
```

---

## API Reference

The Go API exposes REST endpoints for video ingestion and analysis history.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/videos` | Upload a video and initiate analysis. |
| `GET` | `/api/v1/videos` | Retrieve video metadata and upload history. |
| `GET` | `/api/v1/analyses/{id}` | Retrieve a specific analysis and its report. |
| `GET` | `/api/v1/videos/{id}/analyses` | Retrieve analyses associated with a video. |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Check the AI service health. |
| `GET` | API health endpoint | Check API service availability. |

---

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Go
- Python
- Node.js and npm
- Docker and Docker Compose
- FFmpeg and FFprobe
- PostgreSQL (or the provided Docker Compose setup)

### 1. Clone the Repository

```bash
git clone https://github.com/106khattershorya-boop/Vyralix.git
cd Vyralix
```

### 2. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

Configure the required database connection, service URLs, and AI provider credentials in `.env`.

Never commit your `.env` file or expose API credentials.

### 3. Start PostgreSQL

```bash
docker compose up -d postgres
```

### 4. Run the Go API

```bash
cd apps/api
go mod download
go test ./...
go run ./cmd/api
```

### 5. Run the Python AI Service

In a separate terminal:

```bash
cd apps/ai

python -m venv .venv
source .venv/bin/activate

pip install -e .

uvicorn vyralix_ai.main:app --app-dir src --host 0.0.0.0 --port 8001
```

### 6. Run the Web Application

In another terminal:

```bash
cd apps/web
npm install
npm run dev
```

Open the local development URL printed by Next.js in your browser.

---

## Engineering Principles

- **Modular Architecture:** Keep application logic and AI processing responsibilities separated.
- **Type Safety:** Use Go's static typing and sqlc-generated database access.
- **Temporary Media Handling:** Avoid unnecessary permanent storage of uploaded media.
- **Failure Recovery:** Handle failed and interrupted analyses explicitly.
- **Separation of Concerns:** Keep video processing, AI inference, persistence, and API handling independently organized.
- **Explainable Insights:** Present scores with supporting observations and actionable recommendations.

---

## License

All rights reserved. No open-source license has been applied to this repository.