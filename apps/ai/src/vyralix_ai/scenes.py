
import subprocess
from pathlib import Path

from scenedetect import ContentDetector, detect


def detect_scenes(video_path: str, output_dir: str) -> list[dict]:
    """Detect scenes and extract one representative frame per scene."""

    video = Path(video_path)
    output = Path(output_dir)
    output.mkdir(parents=True, exist_ok=True)

    scene_list = detect(
        str(video),
        ContentDetector(threshold=10.0),
    )

    results = []

    for index, (start, end) in enumerate(scene_list, start=1):
        start_seconds = start.get_seconds()
        end_seconds = end.get_seconds()
        midpoint = (start_seconds + end_seconds) / 2

        frame_path = output / f"scene_{index:03d}.jpg"

        subprocess.run(
            [
                "ffmpeg", "-y",
                "-ss", str(midpoint),
                "-i", str(video),
                "-frames:v", "1",
                "-vf", "scale=640:-1",
                str(frame_path),
            ],
            capture_output=True,
            check=True,
        )

        results.append({
            "scene": index,
            "start": round(start_seconds, 2),
            "end": round(end_seconds, 2),
            "duration": round(end_seconds - start_seconds, 2),
            "frame_path": str(frame_path),
        })

    return results
