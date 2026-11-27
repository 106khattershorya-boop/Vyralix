
import subprocess
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from vyralix_ai.video import probe_video, extract_frames
from vyralix_ai.audio import transcribe_audio
from vyralix_ai.scenes import detect_scenes
from vyralix_ai.vision import analyze_scene


def extract_audio(video_path: str, output_path: str) -> str:
    """Extract mono 16kHz WAV audio for Whisper."""

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i", video_path,
            "-vn",
            "-ac", "1",
            "-ar", "16000",
            "-c:a", "pcm_s16le",
            output_path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )

    return output_path


def process_video(video_path: str) -> dict:
    """
    Process a video:
    1. Extract video metadata.
    2. Extract frames at regular intervals.
    3. Detect scenes and extract representative frames.
    4. Analyze scenes using Gemini.
    5. Extract audio.
    6. Transcribe speech.
    7. Automatically delete temporary files.
    """

    video = Path(video_path)

    if not video.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")

    metadata = probe_video(str(video))

    with TemporaryDirectory(prefix="vyralix_") as temp_dir:
        temp = Path(temp_dir)

        frames_dir = temp / "frames"
        scenes_dir = temp / "scenes"
        audio_path = temp / "audio.wav"

        # Extract frames at 5-second intervals
        frames = extract_frames(
            str(video),
            str(frames_dir),
            interval=5,
            width=640,
        )

        # Detect scenes and extract representative frames
        scenes = detect_scenes(
            str(video),
            str(scenes_dir),
        )

        # Analyze every scene using Gemini
        visual_analysis = [
            analyze_scene(scene)
            for scene in scenes
        ]

        # Extract audio
        extract_audio(str(video), str(audio_path))

        # Transcribe speech
        transcription = transcribe_audio(str(audio_path))

        return {
            "metadata": metadata,
            "frame_count": len(frames),
            "scene_count": len(scenes),
            "scenes": scenes,
            "visual_analysis": visual_analysis,
            "transcription": transcription,
        }
