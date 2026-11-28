
import os
import json

from google import genai


client = genai.Client(
    api_key=os.environ["GEMINI_API_KEY"]
)


def generate_report(
    transcription: dict,
    visual_analysis: list[dict],
) -> dict:
    """Generate an evidence-based video intelligence report."""

    input_data = {
        "transcription": transcription,
        "visual_analysis": visual_analysis,
    }

    prompt = f"""
You are Vyralix, an AI-powered video intelligence platform.

Analyze the following video data:

{json.dumps(input_data, ensure_ascii=False)}

Evaluate:

1. Hook effectiveness
2. Content clarity
3. Visual storytelling
4. Audio and speech
5. Engagement potential

IMPORTANT SCORING RULES:

- Give each dimension a score from 0 to 10.
- Calculate overall_score from 0 to 100.
- Weight all five dimensions equally.
- Explain the reason behind every score.
- Support findings with scene numbers or timestamps.

AUDIO EVALUATION RULES:

- The transcript comes from automatic speech recognition.
- Transcription mistakes do NOT prove poor pronunciation.
- Do not infer actual audio quality, volume, background noise,
  pronunciation or speaking pace from transcript text alone.
- Evaluate narration structure and wording only where evidence
  supports it.
- Mention that acoustic evaluation requires audio analysis.

VISUAL EVALUATION RULES:

- Evaluate only what is visible in the scene analysis.
- Do not invent camera movements or transitions.
- Distinguish visual observations from interpretations.

RECOMMENDATIONS:

- Make suggestions practical and actionable.
- Include timestamps wherever possible.
- Set priority to high, medium or low.
- Do not invent problems to fill the recommendations list.

Return ONLY valid JSON using this structure:

{{
    "overall_score": 0,
    "summary": "Overall video assessment",

    "scores": {{
        "hook_effectiveness": {{
            "score": 0,
            "reason": "Explanation"
        }},
        "content_clarity": {{
            "score": 0,
            "reason": "Explanation"
        }},
        "visual_storytelling": {{
            "score": 0,
            "reason": "Explanation"
        }},
        "audio_and_speech": {{
            "score": 0,
            "reason": "Explanation"
        }},
        "engagement_potential": {{
            "score": 0,
            "reason": "Explanation"
        }}
    }},

    "strengths": [],
    "weaknesses": [],

    "recommendations": [
        {{
            "timestamp": 0,
            "issue": "Identified issue",
            "suggestion": "Suggested improvement",
            "priority": "high"
        }}
    ],

    "limitations": [
        "Mention limitations in the available analysis"
    ],

    "final_verdict": "Overall conclusion"
}}

Ensure the overall score equals the average of the five
dimension scores multiplied by 10, rounded to an integer.

Return valid JSON without Markdown code fences.
"""

    response = client.interactions.create(
        model="gemini-3.5-flash-lite",
        input=prompt,
    )

    return json.loads(response.output_text)
