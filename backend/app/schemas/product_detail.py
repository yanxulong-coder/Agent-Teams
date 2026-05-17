from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ProductImageItem(BaseModel):
    id: int
    product_id: int
    image_url: str
    is_primary: bool
    sort_order: int

    class Config:
        from_attributes = True


class ProductSpecItem(BaseModel):
    id: int
    product_id: int
    spec_name: str
    spec_value: str
    sort_order: int

    class Config:
        from_attributes = True


class ReviewItem(BaseModel):
    id: int
    product_id: int
    user_id: int
    username: str = ""
    rating: int
    content: str
    images: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ReviewCreateRequest(BaseModel):
    rating: int
    content: str
    images: Optional[str] = None


class ProductImageListResponse(BaseModel):
    code: int = 0
    message: str = "success"
    data: List[ProductImageItem]


class ProductSpecListResponse(BaseModel):
    code: int = 0
    message: str = "success"
    data: List[ProductSpecItem]


class ReviewListData(BaseModel):
    items: List[ReviewItem]
    total: int
    page: int
    size: int


class ReviewListResponse(BaseModel):
    code: int = 0
    message: str = "success"
    data: ReviewListData


class ReviewCreateResponse(BaseModel):
    code: int = 0
    message: str = "success"
    data: ReviewItem
