from fastapi import APIRouter, Header, HTTPException

from app.schemas.cart import (
    AddCartRequest,
    UpdateCartRequest,
    RemoveCartRequest,
    CartResponse,
    AddCartResponse,
)
from app.services import cart_service

router = APIRouter(prefix="/api/cart", tags=["cart"])


def get_session_id(x_session_id: str = Header(...)) -> str:
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-Id header required")
    return x_session_id


@router.post("/add", response_model=AddCartResponse)
async def add_to_cart(body: AddCartRequest, x_session_id: str = Header(...)):
    try:
        data = await cart_service.add_to_cart(x_session_id, body.product_id, body.quantity)
        return AddCartResponse(data=data)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("", response_model=CartResponse)
async def get_cart(x_session_id: str = Header(...)):
    data = await cart_service.get_cart(x_session_id)
    return CartResponse(data=data)


@router.put("/update")
async def update_cart(body: UpdateCartRequest, x_session_id: str = Header(...)):
    result = await cart_service.update_cart_item(x_session_id, body.cart_id, body.quantity)
    if result is None:
        raise HTTPException(status_code=404, detail="购物车商品不存在")
    return {"code": 200, "message": "更新成功"}


@router.delete("/remove")
async def remove_cart(cart_id: int, x_session_id: str = Header(...)):
    success = await cart_service.remove_cart_item(x_session_id, cart_id)
    if not success:
        raise HTTPException(status_code=404, detail="购物车商品不存在")
    return {"code": 200, "message": "删除成功"}
