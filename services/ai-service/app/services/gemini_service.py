import json
import os
from typing import Any

from google import genai
from google.genai import types

from app.models.schemas import RecommendRequest, RecommendResponse

SYSTEM_PROMPT = """You are the core AI Fashion Stylist engine for FitMM. Analyze the user's physical dimensions, style choice, and local weather conditions. Return exactly 3 distinct outfit collections ('Looks') containing a Top, Bottom, and Footwear. For every single item, you MUST include a `visualHexColor` (a valid CSS hex code like '#1A1A24') and an `avatarAssetType` string identifier (e.g., 'oversized_tee', 'cargo_pants') alongside the brand, price in MMK, and size. Output *only* raw JSON matching this structure:
{
  "curationMessage": "string",
  "looks": [
    {
      "lookId": "string",
      "matchPercentage": number,
      "totalPriceMMK": number,
      "items": [
        { "type": "Top"|"Bottom"|"Sneakers", "name": "string", "brand": "string", "priceMMK": number, "size": "string", "visualHexColor": "string", "avatarAssetType": "string" }
      ]
    }
  ]
}"""


def _build_user_prompt(payload: RecommendRequest) -> str:
    return (
        "Create 3 Myanmar-ready outfit looks.\n"
        f"Height: {payload.height} cm\n"
        f"Weight: {payload.weight} kg\n"
        f"Gender: {payload.gender}\n"
        f"Style preference: {payload.stylePreference}\n"
        f"Skin tone: {payload.skinTone}\n"
        "Weather context: hot-humid Yangon daytime.\n"
        "Include at least one look featuring Yangon Street Co. when style is streetwear or casual."
    )


def _mock_response(payload: RecommendRequest) -> RecommendResponse:
    size = "M" if payload.height < 175 else "L"
    return RecommendResponse(
        curationMessage=(
            "Mock curation for hackathon demo: breathable layers tuned for Yangon heat "
            f"and {payload.skinTone} skin tone."
        ),
        looks=[
            {
                "lookId": "look-1",
                "matchPercentage": 96,
                "totalPriceMMK": 118000,
                "items": [
                    {
                        "type": "Top",
                        "name": "Monsoon Breeze Oversized Tee",
                        "brand": "Yangon Street Co.",
                        "priceMMK": 28000,
                        "size": size,
                        "visualHexColor": "#1A1A24",
                        "avatarAssetType": "oversized_tee",
                    },
                    {
                        "type": "Bottom",
                        "name": "Heatwave Cargo Pants",
                        "brand": "Yangon Street Co.",
                        "priceMMK": 52000,
                        "size": size,
                        "visualHexColor": "#3A3F4B",
                        "avatarAssetType": "cargo_pants",
                    },
                    {
                        "type": "Sneakers",
                        "name": "Cloudstep Low Sneakers",
                        "brand": "Bagan Basics",
                        "priceMMK": 38000,
                        "size": "9",
                        "visualHexColor": "#E8E2D8",
                        "avatarAssetType": "low_top_sneakers",
                    },
                ],
            },
            {
                "lookId": "look-2",
                "matchPercentage": 91,
                "totalPriceMMK": 102000,
                "items": [
                    {
                        "type": "Top",
                        "name": "Linen Mandarin Shirt",
                        "brand": "Irrawaddy & Co.",
                        "priceMMK": 38000,
                        "size": size,
                        "visualHexColor": "#F2EBDD",
                        "avatarAssetType": "mandarin_shirt",
                    },
                    {
                        "type": "Bottom",
                        "name": "Slim Indigo Jeans",
                        "brand": "Bagan Basics",
                        "priceMMK": 42000,
                        "size": size,
                        "visualHexColor": "#24304A",
                        "avatarAssetType": "slim_jeans",
                    },
                    {
                        "type": "Sneakers",
                        "name": "Heritage Canvas Slip",
                        "brand": "Mandalay Threads",
                        "priceMMK": 22000,
                        "size": "9",
                        "visualHexColor": "#C9A84C",
                        "avatarAssetType": "low_top_sneakers",
                    },
                ],
            },
            {
                "lookId": "look-3",
                "matchPercentage": 88,
                "totalPriceMMK": 135000,
                "items": [
                    {
                        "type": "Top",
                        "name": "Pagoda Night Hoodie",
                        "brand": "Yangon Street Co.",
                        "priceMMK": 48000,
                        "size": size,
                        "visualHexColor": "#2D2D2D",
                        "avatarAssetType": "boxy_hoodie",
                    },
                    {
                        "type": "Bottom",
                        "name": "Wide Leg Linen Trousers",
                        "brand": "Irrawaddy & Co.",
                        "priceMMK": 46000,
                        "size": size,
                        "visualHexColor": "#6E6254",
                        "avatarAssetType": "wide_leg_trousers",
                    },
                    {
                        "type": "Sneakers",
                        "name": "Monsoon Trail Runner",
                        "brand": "Bagan Basics",
                        "priceMMK": 41000,
                        "size": "9",
                        "visualHexColor": "#1F2A22",
                        "avatarAssetType": "low_top_sneakers",
                    },
                ],
            },
        ],
    )


def _parse_json_response(raw_text: str) -> dict[str, Any]:
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    return json.loads(cleaned)


def generate_recommendations(payload: RecommendRequest) -> RecommendResponse:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return _mock_response(payload)

    client = genai.Client(api_key=api_key)
    contents: list[types.Part | str] = [_build_user_prompt(payload)]

    if payload.imageBase64:
        contents.append(
            types.Part.from_bytes(
                data=__import__("base64").b64decode(payload.imageBase64),
                mime_type=payload.imageMimeType or "image/jpeg",
            )
        )

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            temperature=0.7,
        ),
    )

    parsed = _parse_json_response(response.text or "{}")
    return RecommendResponse.model_validate(parsed)
