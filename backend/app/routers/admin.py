from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.utils.auth import hash_password, require_role

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/users")
async def get_users(
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User))
    users = result.scalars().all()
    return {
        "code": 0,
        "message": "success",
        "data": [
            {
                "id": u.id,
                "username": u.username,
                "role": u.role,
                "email": u.email,
                "phone": u.phone,
                "is_active": u.is_active,
                "created_at": str(u.created_at),
            }
            for u in users
        ],
    }


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        return {"code": 1, "message": "用户不存在", "data": None}
    if user.role == "super_admin":
        return {"code": 1, "message": "无法禁用超级管理员", "data": None}
    user.is_active = False
    await db.commit()
    return {"code": 0, "message": "用户已禁用", "data": None}


@router.post("/sub-admins")
async def create_sub_admin(
    data: dict,
    current_user: User = Depends(require_role("super_admin")),
    db: AsyncSession = Depends(get_db),
):
    username = data.get("username")
    password = data.get("password")
    if not username or not password:
        return {"code": 1, "message": "用户名和密码不能为空", "data": None}
    existing = await db.execute(select(User).where(User.username == username))
    if existing.scalar_one_or_none():
        return {"code": 1, "message": "用户名已存在", "data": None}
    user = User(
        username=username,
        password_hash=hash_password(password),
        role="sub_admin",
        created_by=current_user.id,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {
        "code": 0,
        "message": "子管理员创建成功",
        "data": {"id": user.id, "username": user.username, "role": user.role},
    }


@router.delete("/sub-admins/{user_id}")
async def delete_sub_admin(
    user_id: int,
    current_user: User = Depends(require_role("super_admin")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        return {"code": 1, "message": "用户不存在", "data": None}
    if user.role != "sub_admin":
        return {"code": 1, "message": "该用户不是子管理员", "data": None}

    deleted_username = user.username
    # 硬删除：从数据库中彻底删除
    await db.delete(user)
    await db.commit()

    # 验证删除成功（确保用户名已释放）
    verify = await db.execute(select(User).where(User.username == deleted_username))
    if verify.scalar_one_or_none():
        return {"code": 1, "message": "删除失败，用户名仍被占用", "data": None}

    return {"code": 0, "message": f"子管理员 {deleted_username} 已永久删除，用户名已释放", "data": None}


@router.get("/sub-admins")
async def get_sub_admins(
    current_user: User = Depends(require_role("super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """获取子管理员列表（仅主管理员）"""
    result = await db.execute(select(User).where(User.role == "sub_admin"))
    sub_admins = result.scalars().all()
    return {
        "code": 0,
        "message": "success",
        "data": [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "phone": u.phone,
                "is_active": u.is_active,
                "created_at": str(u.created_at),
            }
            for u in sub_admins
        ],
    }


@router.put("/sub-admins/{user_id}")
async def update_sub_admin(
    user_id: int,
    data: dict,
    current_user: User = Depends(require_role("super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """修改子管理员信息（仅主管理员）"""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        return {"code": 1, "message": "用户不存在", "data": None}
    if user.role != "sub_admin":
        return {"code": 1, "message": "该用户不是子管理员", "data": None}

    # 更新字段
    if "password" in data and data["password"]:
        user.password_hash = hash_password(data["password"])
    if "email" in data:
        user.email = data["email"]
    if "phone" in data:
        user.phone = data["phone"]
    if "is_active" in data:
        user.is_active = data["is_active"]

    await db.commit()
    await db.refresh(user)
    return {
        "code": 0,
        "message": "子管理员信息已更新",
        "data": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "phone": user.phone,
            "is_active": user.is_active,
        },
    }
