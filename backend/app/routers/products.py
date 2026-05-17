from fastapi import APIRouter, HTTPException

from app.schemas.product import SearchResponse, ProductDetailResponse
from app.services import product_service

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("/search", response_model=SearchResponse)
async def search_products(
    q: str | None = None,
    category: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    page: int = 1,
    size: int = 20,
):
    data = await product_service.search(
        q=q,
        category=category,
        min_price=min_price,
        max_price=max_price,
        page=page,
        size=size,
    )
    return SearchResponse(data=data)


@router.get("/{product_id}", response_model=ProductDetailResponse)
async def get_product(product_id: int):
    data = await product_service.get_by_id(product_id)
    if not data:
        raise HTTPException(status_code=404, detail="商品不存在")
    return ProductDetailResponse(data=data)
