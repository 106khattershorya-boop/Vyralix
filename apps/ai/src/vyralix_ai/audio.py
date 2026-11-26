from faster_whisper import WhisperModel


def transcribe_audio(audio_path: str) -> dict:
    """Transcribe audio and return timestamped speech segments."""

    model = WhisperModel(
        "small.en",
        device="cpu",
        compute_type="int8",
    )

    segments, info = model.transcribe(
        audio_path,
        language="en",
        beam_size=5,
        vad_filter=True,
    )

    results = []

    for segment in segments:
        results.append({
            "start": round(segment.start, 2),
            "end": round(segment.end, 2),
            "text": segment.text.strip(),
        })

    return {
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "segments": results,
        "full_text": " ".join(
            segment["text"] for segment in results
        ),
    }
