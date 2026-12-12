
import os
import json
from io import BytesIO

from dotenv import load_dotenv
from google import genai
from google.genai import types
from PIL import Image

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = "gemini-3.1-flash-lite"

if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing from backend/.env")

client = genai.Client(api_key=API_KEY)

CATEGORIES = [
    "Bricks",
    "Wood / Timber",
    "Tiles",
    "Glass",
    "Metal / Steel",
    "Concrete",
    "Doors and Windows",
    "Other construction materials",
]


def classify(image: Image.Image):
    """
    Classify a construction-material image using Gemini.

    The returned confidence is a model-reported estimate,
    NOT a calibrated probability or CLIP similarity score.
    """

    # Convert image to RGB and resize its longest edge to 1024 px.
    image = image.convert("RGB")
    image.thumbnail((1024, 1024))

    # Convert image to JPEG bytes.
    buffer = BytesIO()
    image.save(buffer, format="JPEG")
    image_bytes = buffer.getvalue()

    prompt = f"""
    You are a construction material image classifier.

    Examine the supplied image and identify the main construction
    material visible.

    Choose ONLY from these eight categories:
    {json.dumps(CATEGORIES)}

    Return valid JSON with:
    - category: the best matching category
    - confidence: your estimated confidence as a decimal from 0 to 1
    - top3: the three most likely categories, ranked from best to worst.
      Each item must contain category and score (decimal from 0 to 1).

    Do not invent materials that are not visible.
    If the image is unclear, choose Other construction materials
    and use a low confidence estimate.
    """

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=[
            prompt,
            types.Part.from_bytes(
                data=image_bytes,
                mime_type="image/jpeg"
            ),
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0,
        ),
    )

    result = json.loads(response.text)

    category = result.get("category")
    if category not in CATEGORIES:
        raise ValueError("Gemini returned an invalid material category")

    confidence = float(result.get("confidence", 0))
    confidence = max(0.0, min(1.0, confidence))

    top3 = []
    for item in result.get("top3", []):
        name = item.get("category")
        if name in CATEGORIES:
            score = float(item.get("score", 0))
            top3.append({
                "category": name,
                "score": max(0.0, min(1.0, score))
            })

    # Ensure the predicted category appears in the top three.
    if not any(item["category"] == category for item in top3):
        top3.insert(0, {
            "category": category,
            "score": confidence
        })

    top3 = top3[:3]

    return {
        "category": category,
        "score": confidence,
        "low_confidence": confidence < 0.40,
        "top3": top3,
    }
