from pydantic import BaseModel


class AddCartRequest(BaseModel):
    product_id: int
    quantity: int = 1


class UpdateCartRequest(BaseModel):
    cart_id: int
    quantity: int


class RemoveCartRequest(BaseModel):
    cart_id: int


class CartItemData(BaseModel):
    cart_id: int
    product_id: int
    product_name: str
    price: float
    quantity: int
    subtotal: float
    image_url: str | None = None


class CartData(BaseModel):
    items: list[CartItemData]
    total_price: float
    total_quantity: int


class CartResponse(BaseModel):
    code: int = 200
    message: str = "success"
    data: CartData


class AddCartResponse(BaseModel):
    code: int = 200
    message: str = "添加成功"
    data: CartItemData
