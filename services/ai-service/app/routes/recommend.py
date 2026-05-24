from fastapi import APIRouter, HTTPException

from app.models.schemas import RecommendRequest, RecommendResponse
from app.services.gemini_service import generate_recommendations

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/recommend", response_model=RecommendResponse)
async def recommend_outfits(payload: RecommendRequest) -> RecommendResponse:
    try:
        return generate_recommendations(payload)
    except Exception as exc:  # noqa: BLE001 - surface upstream AI failures
        raise HTTPException(status_code=502, detail=str(exc)) from exc
