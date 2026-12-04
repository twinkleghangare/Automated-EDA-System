import json
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()


def interpret_with_llm(profile: dict) -> str:
    """Generate AI-powered insights from statistical profile."""
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY missing. Check your environment variables.")

    client = genai.Client(api_key=api_key)

    prompt = f"""
You are a professional Senior Data Scientist.

Analyze the following statistical profile of a dataset.

Generate a structured analytical report containing:
1. Executive Overview
2. Important Data Patterns
3. Missing Value Analysis
4. Outlier and Anomaly Analysis
5. Correlation Insights
6. Data Cleaning Recommendations
7. Feature Engineering Recommendations
8. Machine Learning Recommendations

Important instructions:
- Use actual values from the statistical profile.
- Do not invent dataset information.
- Explain insights in simple professional language.
- Distinguish correlation from causation.
- Mention when insufficient information is available.

Dataset Statistical Profile:
{json.dumps(profile, indent=2)}
"""

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return response.text
