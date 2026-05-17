# backend/app/routers/cart.py
from fastapi import APIRouter, Header, HTTPException, Depends
from typing import Optional

from app.schemas.cart import (
    AddCartRequest,
    UpdateCartRequest,
    RemoveCartRequest,
    CartResponse,
    AddCartResponse,
)
from app.services import cart_service
from app.utils.auth import get_current_user_optional
from app.models.user import User

router = APIRouter(prefix="/api/cart", tags=["cart"])


def get_identifier(
    x_session_id: Optional[str] = Header(None),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """获取用户标识（优先使用user_id，其次使用session_id）"""
    if current_user:
        return current_user.id, "user"
    if x_session_id:
        return x_session_id, "session"
    raise HTTPException(status_code=400, detail="需要登录或提供X-Session-Id")


@router.post("/add", response_model=AddCartResponse)
async def add_to_cart(
    body: AddCartRequest,
    identifier_info: tuple = Depends(get_identifier),
):
    identifier, identifier_type = identifier_info
    try:
        data = await cart_service.add_to_cart(identifier, identifier_type, body.product_id, body.quantity)
        return AddCartResponse(data=data)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("", response_model=CartResponse)
async def get_cart(identifier_info: tuple = Depends(get_identifier)):
    identifier, identifier_type = identifier_info
    data = await cart_service.get_cart(identifier, identifier_type)
    return CartResponse(data=data)


@router.put("/update")
async def update_cart(
    body: UpdateCartRequest,
    identifier_info: tuple = Depends(get_identifier),
):
    identifier, identifier_type = identifier_info
    result = await cart_service.update_cart_item(identifier, identifier_type, body.cart_id, body.quantity)
    if result is None:
        raise HTTPException(status_code=404, detail="购物车商品不存在")
    return {"code": 200, "message": "更新成功"}


@router.delete("/remove")
async def remove_cart(
    cart_id: int,
    identifier_info: tuple = Depends(get_identifier),
):
    identifier, identifier_type = identifier_info
    success = await cart_service.remove_cart_item(identifier, identifier_type, cart_id)
    if not success:
        raise HTTPException(status_code=404, detail="购物车商品不存在")
    return {"code": 200, "message": "删除成功"}
