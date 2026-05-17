from pydantic import BaseModel


class ProductItem(BaseModel):
    id: int
    name: str
    category: str
    price: float
    image_url: str | None = None
    description: str

    class Config:
        from_attributes = True


class ProductDetail(BaseModel):
    id: int
    name: str
    category: str
    price: float
    image_url: str | None = None
    description: str
    stock: int
    created_at: str | None = None

    class Config:
        from_attributes = True


class ProductDetailResponse(BaseModel):
    code: int = 200
    message: str = "success"
    data: ProductDetail


class ProductListData(BaseModel):
    items: list[ProductItem]
    total: int
    page: int
    size: int
    total_pages: int


class SearchResponse(BaseModel):
    code: int = 200
    message: str = "success"
    data: ProductListData
