import json
import subprocess
from pathlib import Path


def probe_video(video_path: str) -> dict:
    """Extract video metadata using FFprobe."""
    result = subprocess.run(
        [
            "ffprobe",
            "-v", "error",
            "-show_entries",
            "format=duration,size,format_name:"
            "stream=codec_type,codec_name,width,height,r_frame_rate",
            "-of", "json",
            video_path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )

    data = json.loads(result.stdout)
    video_stream = next(
        (s for s in data["streams"] if s["codec_type"] == "video"),
        None,
    )

    if video_stream is None:
        raise ValueError("No video stream found")

    return {
        "duration": float(data["format"]["duration"]),
        "size_bytes": int(data["format"]["size"]),
        "format": data["format"]["format_name"],
        "width": video_stream["width"],
        "height": video_stream["height"],
        "video_codec": video_stream["codec_name"],
        "fps": video_stream["r_frame_rate"],
    }


def extract_frames(
    video_path: str,
    output_dir: str,
    interval: int = 5,
    width: int = 640,
) -> list[str]:
    """Extract one resized frame every few seconds."""
    output = Path(output_dir)
    output.mkdir(parents=True, exist_ok=True)

    pattern = str(output / "frame_%03d.jpg")

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i", video_path,
            "-vf", f"fps=1/{interval},scale={width}:-1",
            "-q:v", "4",
            pattern,
        ],
        capture_output=True,
        text=True,
        check=True,
    )

    return sorted(str(path) for path in output.glob("frame_*.jpg"))
