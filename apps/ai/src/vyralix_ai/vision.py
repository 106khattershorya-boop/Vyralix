
import os
import json
import base64
from pathlib import Path

from google import genai


client = genai.Client(
    api_key=os.environ["GEMINI_API_KEY"]
)


def analyze_scene(scene: dict) -> dict:
    """Analyze one representative scene using Gemini 3.8 Flash."""

    image_path = Path(scene["frame_path"])

    if not image_path.exists():
        raise FileNotFoundError(
            f"Scene image not found: {image_path}"
        )

    image_data = base64.b64encode(
        image_path.read_bytes()
    ).decode("utf-8")

    prompt = f"""
    You are analyzing a video scene for Vyralix,
    a video intelligence platform.

    Scene number: {scene['scene']}
    Start time: {scene['start']} seconds
    End time: {scene['end']} seconds
    Duration: {scene['duration']} seconds

    Analyze the image carefully.

    Return ONLY valid JSON using this structure:

    {{
        "scene": {scene['scene']},
        "start": {scene['start']},
        "end": {scene['end']},
        "visual_description": "Detailed visual description",
        "objects": ["visible objects"],
        "on_screen_text": ["readable text"],
        "actions": ["visible actions"],
        "visual_quality": "Assessment of clarity and composition",
        "purpose": "What this scene communicates"
    }}

    Rules:
    - Only describe what is visibly supported.
    - Do not invent objects or actions.
    - Include readable on-screen text.
    - Return valid JSON without Markdown fences.
    """

    interaction = client.interactions.create(
        model="gemini-3.5-flash-lite",
        input=[
            {
                "type": "text",
                "text": prompt,
            },
            {
                "type": "image",
                "data": image_data,
                "mime_type": "image/jpeg",
            },
        ],
    )

    return json.loads(interaction.output_text)
