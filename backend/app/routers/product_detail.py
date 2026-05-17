from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.product import Product
from app.models.product_image import ProductImage
from app.models.product_spec import ProductSpec
from app.models.review import Review
from app.models.user import User
from app.utils.auth import get_current_user, require_role

router = APIRouter(tags=["product-detail"])


@router.get("/api/products/{product_id}/images")
async def get_product_images(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ProductImage).where(ProductImage.product_id == product_id).order_by(ProductImage.sort_order)
    )
    images = result.scalars().all()
    return {
        "code": 0,
        "message": "success",
        "data": [
            {
                "id": i.id,
                "product_id": i.product_id,
                "image_url": i.image_url,
                "is_primary": i.is_primary,
                "sort_order": i.sort_order,
            }
            for i in images
        ],
    }


@router.get("/api/products/{product_id}/specs")
async def get_product_specs(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ProductSpec).where(ProductSpec.product_id == product_id).order_by(ProductSpec.sort_order)
    )
    specs = result.scalars().all()
    return {
        "code": 0,
        "message": "success",
        "data": [
            {
                "id": s.id,
                "product_id": s.product_id,
                "spec_name": s.spec_name,
                "spec_value": s.spec_value,
                "sort_order": s.sort_order,
            }
            for s in specs
        ],
    }


@router.get("/api/products/{product_id}/reviews")
async def get_product_reviews(
    product_id: int,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * size
    count_result = await db.execute(
        select(func.count()).select_from(Review).where(Review.product_id == product_id)
    )
    total = count_result.scalar() or 0

    result = await db.execute(
        select(Review, User.username)
        .join(User, Review.user_id == User.id)
        .where(Review.product_id == product_id)
        .order_by(Review.created_at.desc())
        .offset(offset)
        .limit(size)
    )
    rows = result.all()
    items = []
    for review, username in rows:
        items.append(
            {
                "id": review.id,
                "product_id": review.product_id,
                "user_id": review.user_id,
                "username": username,
                "rating": review.rating,
                "content": review.content,
                "images": review.images,
                "created_at": str(review.created_at),
            }
        )
    return {
        "code": 0,
        "message": "success",
        "data": {"items": items, "total": total, "page": page, "size": size},
    }


@router.post("/api/products/{product_id}/reviews")
async def create_review(
    product_id: int,
    data: dict,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    rating = data.get("rating", 5)
    content = data.get("content", "")
    if not content:
        return {"code": 1, "message": "评论内容不能为空", "data": None}
    if rating < 1 or rating > 5:
        return {"code": 1, "message": "评分必须在1-5之间", "data": None}

    prod = await db.execute(select(Product).where(Product.id == product_id))
    if not prod.scalar_one_or_none():
        return {"code": 1, "message": "商品不存在", "data": None}

    review = Review(
        product_id=product_id,
        user_id=current_user.id,
        rating=rating,
        content=content,
        images=data.get("images"),
    )
    db.add(review)
    await db.commit()
    await db.refresh(review)
    return {
        "code": 0,
        "message": "评论发表成功",
        "data": {
            "id": review.id,
            "product_id": review.product_id,
            "user_id": review.user_id,
            "username": current_user.username,
            "rating": review.rating,
            "content": review.content,
            "images": review.images,
            "created_at": str(review.created_at),
        },
    }


@router.post("/api/admin/products/{product_id}/images")
async def add_product_image(
    product_id: int,
    data: dict,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    image = ProductImage(
        product_id=product_id,
        image_url=data.get("image_url", ""),
        is_primary=data.get("is_primary", False),
        sort_order=data.get("sort_order", 0),
    )
    db.add(image)
    await db.commit()
    return {"code": 0, "message": "图片添加成功", "data": {"id": image.id}}


@router.post("/api/admin/products/{product_id}/specs")
async def add_product_spec(
    product_id: int,
    data: dict,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    spec = ProductSpec(
        product_id=product_id,
        spec_name=data.get("spec_name", ""),
        spec_value=data.get("spec_value", ""),
        sort_order=data.get("sort_order", 0),
    )
    db.add(spec)
    await db.commit()
    return {"code": 0, "message": "参数添加成功", "data": {"id": spec.id}}
