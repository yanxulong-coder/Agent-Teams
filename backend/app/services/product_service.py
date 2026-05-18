import math
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session
from app.models.product import Product
from app.services import elasticsearch_service as es_service


async def get_by_id(product_id: int) -> dict | None:
    async with async_session() as session:
        product = await session.get(Product, product_id)
        if not product:
            return None
        return {
            "id": product.id,
            "name": product.name,
            "category": product.category,
            "price": product.price,
            "image_url": product.image_url,
            "description": product.description,
            "stock": product.stock,
            "created_at": product.created_at.isoformat() if product.created_at else None,
        }


async def search(
    q: str | None = None,
    category: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    page: int = 1,
    size: int = 20,
) -> dict:
    # 优先使用 Elasticsearch
    try:
        return await es_service.search_products(
            q=q,
            category=category,
            min_price=min_price,
            max_price=max_price,
            page=page,
            size=size,
        )
    except Exception:
        pass

    # Fallback 到数据库 LIKE 查询
    async with async_session() as session:
        query = select(Product)
        count_query = select(func.count(Product.id))

        if q:
            query = query.where(Product.name.contains(q))
            count_query = count_query.where(Product.name.contains(q))

        if category:
            query = query.where(Product.category == category)
            count_query = count_query.where(Product.category == category)

        if min_price is not None:
            query = query.where(Product.price >= min_price)
            count_query = count_query.where(Product.price >= min_price)

        if max_price is not None:
            query = query.where(Product.price <= max_price)
            count_query = count_query.where(Product.price <= max_price)

        # Get total count
        total_result = await session.execute(count_query)
        total = total_result.scalar() or 0

        # Apply pagination
        offset = (page - 1) * size
        query = query.offset(offset).limit(size).order_by(Product.id)

        result = await session.execute(query)
        rows = result.scalars().all()

        items = [
            {
                "id": row.id,
                "name": row.name,
                "category": row.category,
                "price": row.price,
                "image_url": row.image_url,
                "description": row.description,
            }
            for row in rows
        ]

        total_pages = math.ceil(total / size) if total > 0 else 0

        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "total_pages": total_pages,
        }
