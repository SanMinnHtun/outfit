from typing import Literal

from pydantic import BaseModel, Field


class RecommendRequest(BaseModel):
    height: float = Field(..., gt=0)
    weight: float = Field(..., gt=0)
    gender: str
    stylePreference: str
    skinTone: str
    imageBase64: str | None = None
    imageMimeType: str | None = "image/jpeg"


class OutfitItem(BaseModel):
    type: Literal["Top", "Bottom", "Sneakers"]
    name: str
    brand: str
    priceMMK: int
    size: str
    visualHexColor: str
    avatarAssetType: str


class OutfitLook(BaseModel):
    lookId: str
    matchPercentage: int
    totalPriceMMK: int
    items: list[OutfitItem]


class RecommendResponse(BaseModel):
    curationMessage: str
    looks: list[OutfitLook]
