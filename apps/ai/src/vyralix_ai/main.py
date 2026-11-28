
import logging
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile

from vyralix_ai.pipeline import process_video


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("vyralix-ai")

app = FastAPI(
    title="Vyralix AI Service",
    description="Multimodal video intelligence processing service",
    version="1.0.0",
)

MAX_FILE_SIZE = 100 * 1024 * 1024

ALLOWED_EXTENSIONS = {
    ".mp4",
    ".mov",
    ".mkv",
    ".webm",
    ".avi",
}


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "vyralix-ai",
    }


@app.post("/api/v1/analyze")
def analyze_video(file: UploadFile = File(...)):
    """
    Receive a video, run the AI pipeline,
    and return the intelligence report.

    Uploaded video is deleted after processing.
    """

    filename = Path(file.filename or "video.mp4").name
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported video format.",
        )

    temp_path = None

    try:
        total_size = 0

        with tempfile.NamedTemporaryFile(
            suffix=extension,
            prefix="vyralix_upload_",
            delete=False,
        ) as temp_file:

            temp_path = Path(temp_file.name)

            while True:
                chunk = file.file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="Video exceeds the 100 MB limit.",
                    )

                temp_file.write(chunk)

        if total_size == 0:
            raise HTTPException(
                status_code=400,
                detail="Uploaded video is empty.",
            )

        logger.info(
            "Starting video analysis: %s (%s bytes)",
            filename,
            total_size,
        )

        result = process_video(str(temp_path))

        logger.info(
            "Video analysis completed: %s",
            filename,
        )

        return {
            "status": "completed",
            "filename": filename,
            "file_size_bytes": total_size,
            "analysis": result,
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Video analysis failed")

        raise HTTPException(
            status_code=500,
            detail="Video analysis failed. Please try again.",
        )

    finally:
        if temp_path and temp_path.exists():
            temp_path.unlink()

        file.file.close()
