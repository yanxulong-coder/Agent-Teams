# backend/app/routers/admin_products.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.product import Product
from app.models.product_image import ProductImage
from app.models.product_spec import ProductSpec
from app.models.user import User
from app.utils.auth import require_role

router = APIRouter(prefix="/api/admin/products", tags=["admin-products"])


@router.get("")
async def get_products(
    q: str = Query(None),
    category: str = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """获取商品列表（管理用，带分页搜索）"""
    query = select(Product)
    count_query = select(func.count(Product.id))

    if q:
        query = query.where(Product.name.contains(q))
        count_query = count_query.where(Product.name.contains(q))
    if category:
        query = query.where(Product.category == category)
        count_query = count_query.where(Product.category == category)

    # 获取总数
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # 获取分页数据
    query = query.offset((page - 1) * size).limit(size)
    result = await db.execute(query)
    products = result.scalars().all()

    return {
        "code": 0,
        "message": "success",
        "data": {
            "items": [
                {
                    "id": p.id,
                    "name": p.name,
                    "category": p.category,
                    "price": p.price,
                    "stock": p.stock,
                    "created_at": str(p.created_at),
                }
                for p in products
            ],
            "total": total,
            "page": page,
            "size": size,
        },
    }


@router.post("")
async def create_product(
    data: dict,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """创建商品"""
    product = Product(
        name=data["name"],
        category=data["category"],
        price=data["price"],
        description=data.get("description", ""),
        stock=data.get("stock", 100),
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return {
        "code": 0,
        "message": "商品创建成功",
        "data": {
            "id": product.id,
            "name": product.name,
            "category": product.category,
            "price": product.price,
            "stock": product.stock,
        },
    }


@router.put("/{product_id}")
async def update_product(
    product_id: int,
    data: dict,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """修改商品信息"""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        return {"code": 1, "message": "商品不存在", "data": None}

    if "name" in data:
        product.name = data["name"]
    if "category" in data:
        product.category = data["category"]
    if "price" in data:
        product.price = data["price"]
    if "description" in data:
        product.description = data["description"]
    if "stock" in data:
        product.stock = data["stock"]

    await db.commit()
    await db.refresh(product)
    return {
        "code": 0,
        "message": "商品更新成功",
        "data": {
            "id": product.id,
            "name": product.name,
            "category": product.category,
            "price": product.price,
            "stock": product.stock,
        },
    }


@router.delete("/{product_id}")
async def delete_product(
    product_id: int,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """删除商品"""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        return {"code": 1, "message": "商品不存在", "data": None}

    await db.delete(product)
    await db.commit()
    return {"code": 0, "message": "商品删除成功", "data": None}


@router.post("/{product_id}/images")
async def add_product_image(
    product_id: int,
    data: dict,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """添加商品图片"""
    # 检查商品是否存在
    result = await db.execute(select(Product).where(Product.id == product_id))
    if not result.scalar_one_or_none():
        return {"code": 1, "message": "商品不存在", "data": None}

    # 获取当前最大排序号
    max_sort = await db.execute(
        select(func.max(ProductImage.sort_order)).where(ProductImage.product_id == product_id)
    )
    next_sort = (max_sort.scalar() or 0) + 1

    image = ProductImage(
        product_id=product_id,
        image_url=data["image_url"],
        is_primary=data.get("is_primary", False),
        sort_order=next_sort,
    )
    db.add(image)
    await db.commit()
    await db.refresh(image)
    return {
        "code": 0,
        "message": "图片添加成功",
        "data": {
            "id": image.id,
            "product_id": image.product_id,
            "image_url": image.image_url,
            "is_primary": image.is_primary,
            "sort_order": image.sort_order,
        },
    }


@router.delete("/{product_id}/images/{image_id}")
async def delete_product_image(
    product_id: int,
    image_id: int,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """删除商品图片"""
    result = await db.execute(
        select(ProductImage).where(
            ProductImage.id == image_id,
            ProductImage.product_id == product_id,
        )
    )
    image = result.scalar_one_or_none()
    if not image:
        return {"code": 1, "message": "图片不存在", "data": None}

    await db.delete(image)
    await db.commit()
    return {"code": 0, "message": "图片删除成功", "data": None}


@router.post("/{product_id}/specs")
async def add_product_spec(
    product_id: int,
    data: dict,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """添加商品参数"""
    # 检查商品是否存在
    result = await db.execute(select(Product).where(Product.id == product_id))
    if not result.scalar_one_or_none():
        return {"code": 1, "message": "商品不存在", "data": None}

    # 获取当前最大排序号
    max_sort = await db.execute(
        select(func.max(ProductSpec.sort_order)).where(ProductSpec.product_id == product_id)
    )
    next_sort = (max_sort.scalar() or 0) + 1

    spec = ProductSpec(
        product_id=product_id,
        spec_name=data["spec_name"],
        spec_value=data["spec_value"],
        sort_order=next_sort,
    )
    db.add(spec)
    await db.commit()
    await db.refresh(spec)
    return {
        "code": 0,
        "message": "参数添加成功",
        "data": {
            "id": spec.id,
            "product_id": spec.product_id,
            "spec_name": spec.spec_name,
            "spec_value": spec.spec_value,
            "sort_order": spec.sort_order,
        },
    }


@router.put("/{product_id}/specs/{spec_id}")
async def update_product_spec(
    product_id: int,
    spec_id: int,
    data: dict,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """修改商品参数"""
    result = await db.execute(
        select(ProductSpec).where(
            ProductSpec.id == spec_id,
            ProductSpec.product_id == product_id,
        )
    )
    spec = result.scalar_one_or_none()
    if not spec:
        return {"code": 1, "message": "参数不存在", "data": None}

    if "spec_name" in data:
        spec.spec_name = data["spec_name"]
    if "spec_value" in data:
        spec.spec_value = data["spec_value"]

    await db.commit()
    await db.refresh(spec)
    return {
        "code": 0,
        "message": "参数更新成功",
        "data": {
            "id": spec.id,
            "product_id": spec.product_id,
            "spec_name": spec.spec_name,
            "spec_value": spec.spec_value,
            "sort_order": spec.sort_order,
        },
    }


@router.delete("/{product_id}/specs/{spec_id}")
async def delete_product_spec(
    product_id: int,
    spec_id: int,
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """删除商品参数"""
    result = await db.execute(
        select(ProductSpec).where(
            ProductSpec.id == spec_id,
            ProductSpec.product_id == product_id,
        )
    )
    spec = result.scalar_one_or_none()
    if not spec:
        return {"code": 1, "message": "参数不存在", "data": None}

    await db.delete(spec)
    await db.commit()
    return {"code": 0, "message": "参数删除成功", "data": None}
