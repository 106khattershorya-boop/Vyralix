
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from vyralix_ai.video import probe_video, extract_frames
from vyralix_ai.audio import transcribe_audio
from vyralix_ai.scenes import detect_scenes
from vyralix_ai.vision import analyze_scene
from vyralix_ai.report import generate_report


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
    Complete Vyralix video intelligence pipeline.

    1. Extract metadata.
    2. Extract frames.
    3. Detect scenes.
    4. Analyze scenes using Gemini.
    5. Extract and transcribe audio.
    6. Generate final intelligence report.
    7. Clean up temporary files.
    """

    video = Path(video_path)

    if not video.exists():
        raise FileNotFoundError(
            f"Video not found: {video_path}"
        )

    metadata = probe_video(str(video))

    with TemporaryDirectory(prefix="vyralix_") as temp_dir:
        temp = Path(temp_dir)

        frames_dir = temp / "frames"
        scenes_dir = temp / "scenes"
        audio_path = temp / "audio.wav"

        # Step 1: Extract regular frames
        frames = extract_frames(
            str(video),
            str(frames_dir),
            interval=5,
            width=640,
        )

        # Step 2: Detect scenes
        scenes = detect_scenes(
            str(video),
            str(scenes_dir),
        )

        # Step 3: Analyze scenes independently
        visual_analysis = []
        visual_analysis_errors = []

        for scene in scenes:
            try:
                result = analyze_scene(scene)
                visual_analysis.append(result)

            except Exception as error:
                visual_analysis_errors.append({
                    "scene": scene["scene"],
                    "start": scene["start"],
                    "end": scene["end"],
                    "error": str(error),
                })

        # Step 4: Extract audio
        extract_audio(
            str(video),
            str(audio_path),
        )

        # Step 5: Transcribe audio
        transcription = transcribe_audio(
            str(audio_path)
        )

        # Step 6: Generate intelligence report
        report = generate_report(
            transcription,
            visual_analysis,
        )

        # Step 7: Remove temporary frame paths
        scene_summaries = [
            {
                "scene": scene["scene"],
                "start": scene["start"],
                "end": scene["end"],
                "duration": scene["duration"],
            }
            for scene in scenes
        ]

        return {
            "metadata": metadata,
            "frame_count": len(frames),
            "scene_count": len(scenes),
            "scenes": scene_summaries,
            "visual_analysis": visual_analysis,
            "visual_analysis_errors": visual_analysis_errors,
            "transcription": transcription,
            "report": report,
        }
