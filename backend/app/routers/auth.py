from fastapi import APIRouter, Depends, Header
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.utils.auth import hash_password, verify_password, create_access_token, get_current_user
from app.services.cart_service import merge_cart_on_login

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register")
async def register(data: dict, db: AsyncSession = Depends(get_db)):
    username = data.get("username")
    password = data.get("password")
    if not username or not password:
        return {"code": 1, "message": "用户名和密码不能为空", "data": None}
    if len(password) < 6:
        return {"code": 1, "message": "密码长度不能少于6位", "data": None}
    existing = await db.execute(select(User).where(User.username == username))
    if existing.scalar_one_or_none():
        return {"code": 1, "message": "用户名已存在", "data": None}
    user = User(
        username=username,
        password_hash=hash_password(password),
        role="user",
        email=data.get("email"),
        phone=data.get("phone"),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {"code": 0, "message": "注册成功", "data": {"id": user.id, "username": user.username}}


@router.post("/login")
async def login(data: dict, x_session_id: str = Header(None), db: AsyncSession = Depends(get_db)):
    username = data.get("username")
    password = data.get("password")
    if not username or not password:
        return {"code": 1, "message": "用户名和密码不能为空", "data": None}
    result = await db.execute(select(User).where(User.username == username))
    user = result.scalar_one_or_none()
    if not user or not verify_password(password, user.password_hash):
        return {"code": 1, "message": "用户名或密码错误", "data": None}
    if not user.is_active:
        return {"code": 1, "message": "账号已被禁用", "data": None}
    token = create_access_token({"user_id": user.id, "username": user.username, "role": user.role})
    # 登录成功后合并购物车
    if x_session_id:
        await merge_cart_on_login(user.id, x_session_id)
    return {
        "code": 0,
        "message": "登录成功",
        "data": {
            "token": token,
            "user": {"id": user.id, "username": user.username, "role": user.role},
        },
    }


@router.post("/logout")
async def logout():
    return {"code": 0, "message": "已退出登录", "data": None}


@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return {
        "code": 0,
        "message": "success",
        "data": {
            "id": current_user.id,
            "username": current_user.username,
            "role": current_user.role,
            "email": current_user.email,
            "phone": current_user.phone,
            "avatar_url": current_user.avatar_url,
            "is_active": current_user.is_active,
        },
    }
